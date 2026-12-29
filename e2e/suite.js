'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { default: AxeBuilder } = require('@axe-core/playwright');
const { chromium } = require('playwright-core');
const { STUB_ANSWER } = require('./groq-stub');

const WIDTHS = [320, 360, 768, 1024, 1280, 1920];
const SCREENSHOT_WIDTHS = [360, 768, 1280, 1920];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const expect = (condition, message) => {
  if (!condition) throw new Error(message);
};

async function runSuite({ web, api, user, realModel, screenshots, fixtures, restartWithGroqStub }) {
  let passed = 0;
  let failed = 0;
  let current = '';
  let allowedFailures = [];
  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const cspViolations = [];

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.exposeFunction('reportCspViolation', (violation) => cspViolations.push(`[${current}] ${violation}`));
    await context.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) =>
        window.reportCspViolation(`${event.effectiveDirective} ${event.blockedURI} on ${window.location.pathname}`),
      );
    });
    const page = await context.newPage();
    page.setDefaultTimeout(30_000);
    page.on('pageerror', (error) => pageErrors.push(`[${current}] ${error.message}`));
    page.on('console', (message) => {
      const text = message.text();
      if (message.type() === 'warning') consoleWarnings.push(`[${current}] ${text.slice(0, 200)}`);
      if (message.type() !== 'error') return;
      const status = Number(/^Failed to load resource: the server responded with a status of (\d{3}) /.exec(text)?.[1]);
      const { url } = message.location();
      if (allowedFailures.some(([code, target]) => code === status && target === url)) return;
      consoleErrors.push(`[${current}] ${text.slice(0, 300)} ${url}`);
    });

    // `allow` lists the only [status, url] resource failures this step expects.
    async function step(name, fn, allow = []) {
      current = name;
      allowedFailures = allow;
      try {
        await fn();
        passed++;
        console.log(`PASS ${name}`);
      } catch (error) {
        failed++;
        console.log(`FAIL ${name}: ${error.message.split('\nCall log')[0]}`);
        await page.screenshot({ path: path.join(screenshots, `failure-${failed}.png`), fullPage: true }).catch(() => {});
      }
    }

    const visible = (text) => page.getByText(text).filter({ visible: true }).first().waitFor();
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

    async function settle() {
      await page.waitForLoadState('networkidle');
      await page.waitForFunction(() => !document.querySelector('[role="status"][aria-label]'));
      // Entrance animations would otherwise be measured half faded.
      await page
        .waitForFunction(
          () =>
            [...document.querySelectorAll('[style*="opacity"]')].every((el) => ['', '1'].includes(el.style.opacity)) &&
            document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getComputedTiming().endTime === Infinity),
          undefined,
          { timeout: 5000 },
        )
        .catch(() => {});
      await page.waitForTimeout(500);
    }

    async function axeProblems(label) {
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      return violations
        .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
        .map((violation) => {
          const nodes = violation.nodes.map((node) => {
            const data = node.any[0]?.data;
            const colors = data?.contrastRatio ? ` [${data.fgColor} on ${data.bgColor} = ${data.contrastRatio}]` : '';
            return `${node.target.join(' ')}${colors}`;
          });
          return `${label}: axe ${violation.id} (${violation.impact}) x${nodes.length}\n      ${nodes.slice(0, 6).join('\n      ')}`;
        });
    }

    async function audit(name, url, prepare) {
      const problems = [];
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(url);
        await settle();
        if (prepare) {
          await prepare();
          await settle();
        }
        const label = `${name}@${width}`;
        const extra = await overflow();
        if (extra > 0) problems.push(`${label}: horizontal overflow of ${extra}px`);
        const headings = await page.locator('h1').count();
        if (headings !== 1) problems.push(`${label}: ${headings} h1 elements`);
        if (SCREENSHOT_WIDTHS.includes(width)) {
          await page.screenshot({ path: path.join(screenshots, `${name}-${width}.png`), fullPage: true });
          problems.push(...(await axeProblems(label)));
        }
      }
      await page.setViewportSize({ width: 1280, height: 900 });
      expect(!problems.length, `\n    ${problems.join('\n    ')}`);
    }

    const signedOut = [[401, `${api}/api/auth/me`]];
    const documentNames = ['retrieval-notes.txt', 'leave-policy.txt', 'office-notes.txt'];
    const firstResult = () => page.locator('main li a h2').first();
    const question = 'How large is a chunk?';
    let documentUrl;
    let workspaceUrl;

    await step(
      'signed-out visit redirects to login',
      async () => {
        await page.goto(web);
        await page.waitForURL(`${web}/login`);
      },
      signedOut,
    );

    await step('CSP blocks an injected inline handler', async () => {
      const probeContext = await browser.newContext();
      try {
        const probe = await probeContext.newPage();
        await probe.goto(`${web}/login`);
        const result = await probe.evaluate(
          () =>
            new Promise((resolve) => {
              document.addEventListener('securitypolicyviolation', () => resolve({ ran: window.injected === true }), { once: true });
              document.body.insertAdjacentHTML('beforeend', '<img src="data:," alt="" onerror="window.injected = true">');
              setTimeout(() => resolve(null), 5000);
            }),
        );
        expect(result && !result.ran, `the policy did not block it: ${JSON.stringify(result)}`);
      } finally {
        await probeContext.close();
      }
    });

    await step('layout and accessibility: login', () => audit('login', `${web}/login`));

    await step(
      'wrong password shows the server message',
      async () => {
        await page.goto(`${web}/login`);
        await settle();
        await page.fill('#email', user.email);
        await page.fill('#password', `wrong-${user.password}`);
        await page.click('button[type=submit]');
        await visible('Email or password is incorrect');
        const problems = await axeProblems('login error');
        expect(!problems.length, problems.join('\n    '));
      },
      [[401, `${api}/api/auth/login`]],
    );

    await step('sign in', async () => {
      await page.fill('#password', user.password);
      await page.click('button[type=submit]');
      await page.waitForURL(`${web}/`);
      await page.getByRole('heading', { level: 1, name: 'Dashboard' }).waitFor();
    });

    await step('session cookie is HttpOnly and SameSite=Lax', async () => {
      const cookie = (await context.cookies()).find((c) => c.name === 'dm_session');
      expect(cookie?.httpOnly && cookie.sameSite === 'Lax', `cookie flags: ${cookie?.httpOnly} ${cookie?.sameSite}`);
    });

    await step('create workspace', async () => {
      await page.goto(`${web}/workspaces`);
      await page.fill('#workspace-name', 'E2E research');
      await page.locator('form:has(#workspace-name) button[type=submit]').click();
      await visible('E2E research');
    });

    await step('upload text files', async () => {
      await page.goto(`${web}/documents/upload`);
      await page.locator('label:has-text("Workspace") select').selectOption({ label: 'E2E research' });
      await page.setInputFiles('#file-upload', documentNames.map((name) => path.join(fixtures, name)));
      const button = page.getByRole('button', { name: `Upload ${documentNames.length} files` });
      await button.waitFor();
      await settle();
      const problems = await axeProblems('upload queue');
      await button.click();
      await page.getByRole('img', { name: 'Uploaded' }).nth(documentNames.length - 1).waitFor({ timeout: 120_000 });
      expect(!problems.length, problems.join('\n    '));
    });

    await step('unsupported file type is rejected with a reason', async () => {
      await page.setInputFiles('#file-upload', { name: 'notes.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x') });
      await visible('Unsupported file type. Choose a .pdf, .txt or .md file.');
    });

    await step('document is listed and opens', async () => {
      await page.goto(`${web}/documents`);
      await page.getByRole('link', { name: 'retrieval-notes.txt' }).first().click();
      await page.waitForURL(/\/documents\/[0-9a-f-]{36}/);
      documentUrl = page.url();
      await page.getByRole('heading', { level: 1, name: 'retrieval-notes.txt' }).waitFor();
      await visible('E2E research');
      await visible(user.name);
    });

    await step('search returns the document and keeps the query in the URL', async () => {
      await page.goto(`${web}/search?q=chunks+overlap`);
      await firstResult().filter({ hasText: 'retrieval-notes.txt' }).waitFor();
      await page.reload();
      await firstResult().filter({ hasText: 'retrieval-notes.txt' }).waitFor();
      expect(new URL(page.url()).searchParams.get('q') === 'chunks overlap', `query lost: ${page.url()}`);
    });

    if (realModel) {
      await step('semantic search finds a passage by meaning, with no shared words', async () => {
        const query = 'How much vacation time do staff get?';
        const words = (text) => text.toLowerCase().match(/\p{L}+/gu);
        const passage = new Set(words(fs.readFileSync(path.join(fixtures, 'leave-policy.txt'), 'utf8')));
        const shared = words(query).filter((word) => passage.has(word));
        expect(!shared.length, `the query shares words with the passage: ${shared.join(', ')}`);
        await page.goto(`${web}/search?q=${encodeURIComponent(query)}`);
        await firstResult().waitFor();
        const top = await firstResult().textContent();
        expect(top === 'leave-policy.txt', `top result was ${top}`);
      });
    } else {
      console.log('SKIP semantic search by meaning (stand-in embedder in use)');
    }

    await step(
      'Q&A explains the missing Groq key and keeps the question',
      async () => {
        await page.goto(`${web}/qa`);
        await page.fill('#qa-question', question);
        await page.locator('form:has(#qa-question) button[type=submit]').click();
        await visible('Answer generation is not configured');
        expect((await page.inputValue('#qa-question')) === question, 'question was cleared');
        await settle();
        const problems = await axeProblems('Q&A error');
        expect(!problems.length, problems.join('\n    '));
      },
      [[503, `${api}/api/qa`]],
    );

    const citationLink = () => page.locator(`main a[href="${new URL(documentUrl).pathname}"]`);
    const openSavedAnswer = () => page.getByRole('button', { name: question }).click();

    await step('Q&A answers with a citation link (Groq API stubbed)', async () => {
      expect(documentUrl, 'no document to cite');
      await page.goto('about:blank');
      const stub = await restartWithGroqStub();
      await page.goto(`${web}/qa`);
      await page.fill('#qa-question', question);
      await page.locator('form:has(#qa-question) button[type=submit]').click();
      await visible(STUB_ANSWER);
      await citationLink().filter({ hasText: 'retrieval-notes.txt' }).waitFor();
      expect(stub.prompts.length === 1, `the stub received ${stub.prompts.length} requests`);
      expect(stub.prompts[0].includes(question), 'the question was not sent to the model');
      expect(stub.prompts[0].includes('one hundred characters of overlap'), 'the retrieved passage was not sent to the model');
    });

    await step('Q&A history persists and the citation opens the document', async () => {
      await page.goto(`${web}/qa`);
      await openSavedAnswer();
      await visible(STUB_ANSWER);
      await citationLink().click();
      await page.waitForURL(documentUrl);
      await page.getByRole('heading', { level: 1, name: 'retrieval-notes.txt' }).waitFor();
    });

    await step('workspace detail shows real members and tabs', async () => {
      await page.goto(`${web}/workspaces`);
      await page.getByRole('link', { name: /E2E research/ }).first().click();
      await page.waitForURL(/\/workspaces\/[0-9a-f-]{36}/);
      workspaceUrl = page.url().split('?')[0];
      await page.goto(`${workspaceUrl}?tab=members`);
      await visible(user.email);
    });

    await step(
      'unknown document shows not found',
      async () => {
        await page.goto(`${web}/documents/does-not-exist`);
        await visible('Document not found');
      },
      [[404, `${api}/api/documents/does-not-exist`]],
    );

    const routes = [
      ['dashboard', () => `${web}/`],
      ['documents', () => `${web}/documents`],
      ['documents-filtered', () => `${web}/documents?type=txt`],
      ['upload', () => `${web}/documents/upload`],
      ['search', () => `${web}/search?q=chunks`],
      ['qa', () => `${web}/qa`, openSavedAnswer],
      ['workspaces', () => `${web}/workspaces`],
      ['settings', () => `${web}/settings`],
      ['reports', () => `${web}/reports`],
      ['admin', () => `${web}/admin`],
      ['compare', () => `${web}/compare`],
      ['knowledge-graph', () => `${web}/knowledge-graph`],
      ['observability', () => `${web}/observability`],
      ['not-found', () => `${web}/nope`],
      ['document-detail', () => documentUrl],
      ['workspace-detail', () => workspaceUrl],
      ['workspace-members', () => workspaceUrl && `${workspaceUrl}?tab=members`],
    ];
    for (const [name, url, prepare] of routes) {
      await step(
        `layout and accessibility: ${name}`,
        async () => {
          expect(url(), 'an earlier step did not reach this route');
          await audit(name, url(), prepare);
        },
        name === 'not-found' ? [[404, `${web}/nope`]] : [],
      );
    }

    await step('mobile menu opens and Escape closes it', async () => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(web);
      await settle();
      const button = page.getByRole('button', { name: 'Open navigation menu' });
      await button.click();
      await page.getByRole('link', { name: 'Documents' }).first().waitFor();
      await settle();
      await page.screenshot({ path: path.join(screenshots, 'menu-360.png') });
      const problems = await axeProblems('menu@360');
      await page.keyboard.press('Escape');
      await page.locator('#primary-sidebar').waitFor({ state: 'hidden' });
      expect((await button.getAttribute('aria-expanded')) !== 'true', 'menu stayed open');
      expect(!problems.length, problems.join('\n    '));
    });
    await page.setViewportSize({ width: 1280, height: 900 });

    await step('delete document with confirmation', async () => {
      expect(documentUrl, 'no document to delete');
      await page.goto(documentUrl);
      await page.getByRole('button', { name: 'Delete' }).first().click();
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      await settle();
      const problems = await axeProblems('delete dialog');
      await dialog.getByRole('button', { name: /delete/i }).click();
      await page.waitForURL(`${web}/documents`);
      await page.getByRole('link', { name: 'leave-policy.txt' }).first().waitFor();
      const left = await page.getByRole('link', { name: 'retrieval-notes.txt' }).count();
      expect(left === 0, 'document still listed');
      expect(!problems.length, problems.join('\n    '));
    });

    await step(
      'sign out ends the session',
      async () => {
        await page.goto(`${web}/settings`);
        await page.getByRole('button', { name: /log ?out|sign out/i }).filter({ visible: true }).first().click();
        await page.waitForURL(`${web}/login`);
        const status = (await context.request.get(`${api}/api/documents`)).status();
        expect(status === 401, `API returned ${status}`);
      },
      signedOut,
    );

    await step('login page fits 320px', async () => {
      await page.setViewportSize({ width: 320, height: 700 });
      await settle();
      const extra = await overflow();
      expect(extra <= 0, `overflow ${extra}px`);
    });

    const none = (list) => () => expect(!list.length, `\n    ${[...new Set(list)].join('\n    ')}`);
    await step('no unexpected console errors', none(consoleErrors));
    await step('no page errors', none(pageErrors));
    await step('no CSP violations', none(cspViolations));

    if (consoleWarnings.length) console.log(`\nConsole warnings (not failures):\n  ${[...new Set(consoleWarnings)].join('\n  ')}`);
  } finally {
    await browser.close();
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  return failed === 0;
}

module.exports = { runSuite };

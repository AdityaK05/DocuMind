import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const env = z.object({
  DOCUMIND_USER_EMAIL: z.string().trim().toLowerCase().email().max(254),
  // bcrypt ignores everything past 72 bytes.
  DOCUMIND_USER_PASSWORD: z.string().min(12).refine((p) => Buffer.byteLength(p) <= 72, 'must be at most 72 bytes'),
  DOCUMIND_USER_NAME: z.string().trim().min(1).max(100),
  DOCUMIND_USER_ROLE: z.enum(['admin', 'user', 'viewer']).optional(),
});

async function main() {
  const parsed = env.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`Set these environment variables and try again.\n${problems.join('\n')}`);
  }
  const { DOCUMIND_USER_EMAIL: email, DOCUMIND_USER_PASSWORD: password, DOCUMIND_USER_NAME: name, DOCUMIND_USER_ROLE: role } = parsed.data;

  const prisma = new PrismaClient();
  try {
    const data = { name, role, passwordHash: await bcrypt.hash(password, 12) };
    const user = await prisma.user.upsert({ where: { email }, update: data, create: { email, ...data } });
    const workspaces = await prisma.workspace.count({
      where: { OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }] },
    });
    if (!workspaces) await prisma.workspace.create({ data: { name: 'My workspace', ownerId: user.id } });
    console.log(`User ${email} is ready.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

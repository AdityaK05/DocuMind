// The .env.example placeholders count as unset.
export function setting(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && !/^your_.*_here$/.test(value) ? value : undefined;
}

export const frontendOrigin = () => new URL(setting('FRONTEND_URL') ?? 'http://localhost:3000').origin;

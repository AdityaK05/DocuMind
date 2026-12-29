import { PrismaClient, type Prisma } from '@prisma/client';

export const prisma = new PrismaClient();

export const accessibleBy = (userId: string): Prisma.WorkspaceWhereInput => ({
  OR: [{ ownerId: userId }, { members: { some: { userId } } }],
});

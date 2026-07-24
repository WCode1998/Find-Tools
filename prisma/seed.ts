import { runSeed } from '../lib/seed-data';

runSeed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    const { prisma } = await import('../lib/db');
    await prisma.$disconnect();
  });

const { PrismaClient } = require('@syst/database');

const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.$executeRawUnsafe('ALTER TABLE "bot_configs" DROP COLUMN IF EXISTS "existe"');
    console.log('Column "existe" dropped (if it was present).');
  } catch (error) {
    console.error('Failed to drop column:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

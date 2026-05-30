const { PrismaClient } = require('@syst/database');

const prisma = new PrismaClient({
  log: ['query', 'error'],
});

async function main() {
  const businessId = 'test-business';
  try {
    const result = await prisma.botConfig.upsert({
      where: { businessId },
      update: { whatsappWebStatus: 'TEST' },
      create: { businessId, whatsappWebStatus: 'TEST' },
    });
    console.log('Upsert success:', result);
  } catch (error) {
    console.error('Upsert failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();

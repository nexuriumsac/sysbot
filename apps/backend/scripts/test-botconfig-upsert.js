const { PrismaClient } = require('@syst/database');

const prisma = new PrismaClient({
  log: ['query', 'error'],
});

async function main() {
  const businessId =
    process.env.SMOKE_BUSINESS_ID || process.argv[2] || 'smoke-test-business';
  const payload = {
    whatsappWebStatus: 'TEST',
    whatsappWebSession: 'TEST',
  };

  try {
    const result = await prisma.botConfig.upsert({
      where: { businessId },
      update: payload,
      create: { businessId, ...payload },
    });
    console.log('Upsert success:', {
      id: result.id,
      businessId: result.businessId,
      whatsappWebStatus: result.whatsappWebStatus,
    });
    console.log('Smoke test completed ✅');
  } catch (error) {
    console.error('Upsert failed:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();

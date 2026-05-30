const { PrismaClient } = require('@syst/database');

const prisma = new PrismaClient();

async function main() {
  try {
    const businesses = await prisma.business.findMany({
      select: { id: true, name: true, ownerId: true },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    if (!businesses.length) {
      console.log('No hay negocios registrados.');
      return;
    }

    console.table(
      businesses.map((b) => ({
        id: b.id,
        name: b.name || '(sin nombre)',
        ownerId: b.ownerId,
      }))
    );
  } catch (error) {
    console.error('No se pudo listar los negocios:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();

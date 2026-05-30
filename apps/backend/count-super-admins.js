process.env.DATABASE_URL = 'postgresql://syst_user:syst_password_2024@localhost:5432/syst_db';

const { PrismaClient } = require('@syst/database');

async function countSuperAdmins() {
  const prisma = new PrismaClient();

  try {
    const count = await prisma.user.count({
      where: {
        role: 'SUPER_ADMIN'
      }
    });

    console.log('Número de Super Admin users:', count);

    // También vamos a listar todos los usuarios y sus roles
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    console.log('\nLista de todos los usuarios:');
    users.forEach(user => {
      console.log(`- ${user.email}: ${user.role} (ID: ${user.id})`);
    });

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

countSuperAdmins();

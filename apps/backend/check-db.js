const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDB() {
  try {
    await prisma.$connect();
    console.log('✅ Base de datos conectada exitosamente');
    
    // Verificar tablas principales
    const users = await prisma.user.count();
    const businesses = await prisma.business.count();
    const files = await prisma.file.count();
    
    console.log(`📊 Estadísticas:`);
    console.log(`   - Usuarios: ${users}`);
    console.log(`   - Negocios: ${businesses}`);
    console.log(`   - Archivos: ${files}`);
    
  } catch (error) {
    console.error('❌ Error al conectar a la BD:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDB();

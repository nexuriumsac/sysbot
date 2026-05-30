const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserBusinesses() {
  try {
    const userId = 'ce134558-f987-416c-b831-eb4e64b618ad';
    
    console.log('🔍 Verificando negocios para userId:', userId);
    
    // Obtener usuario
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      console.log('❌ Usuario no encontrado');
      return;
    }

    console.log('✅ Usuario encontrado:', user.email);

    // Obtener negocios del usuario
    const businesses = await prisma.business.findMany({
      where: { ownerId: userId },
      select: { id: true, name: true, industryType: true }
    });

    console.log(`📊 Negocios encontrados: ${businesses.length}`);
    
    businesses.forEach((business, index) => {
      console.log(`   ${index + 1}. ${business.name} (${business.id})`);
    });

    // Verificar si hay negocios con otros ownerIds
    const allBusinesses = await prisma.business.findMany({
      select: { id: true, name: true, ownerId: true }
    });

    console.log(`\n🌍 Todos los negocios en la BD (${allBusinesses.length}):`);
    allBusinesses.forEach((business, index) => {
      console.log(`   ${index + 1}. ${business.name} - Owner: ${business.ownerId}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserBusinesses();

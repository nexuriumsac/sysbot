const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkBusinessOwner() {
  try {
    console.log('🔍 Verificando estado del Business Owner...');
    
    // Obtener el usuario
    const user = await prisma.user.findFirst({
      where: { email: 'bmrxoner@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuario no encontrado');
      return;
    }

    console.log('✅ Usuario:', user.email);
    console.log('   Role:', user.role);
    console.log('   Active:', user.isActive);

    // Obtener sus negocios
    const businesses = await prisma.business.findMany({
      where: { ownerId: user.id },
      include: {
        _count: {
          select: {
            files: true,
            contacts: true,
            orders: true
          }
        }
      }
    });

    console.log(`\n📊 Tiene ${businesses.length} negocios:`);
    
    businesses.forEach((business, index) => {
      console.log(`\n   ${index + 1}. ${business.name}`);
      console.log(`      ID: ${business.id}`);
      console.log(`      Activo: ${business.isActive ? '✅' : '❌'}`);
      console.log(`      Industria: ${business.industryType}`);
      console.log(`      Archivos: ${business._count.files}`);
      console.log(`      Contactos: ${business._count.contacts}`);
      console.log(`      Órdenes: ${business._count.orders}`);
      
      // Verificar si tiene configuración de bot
      console.log(`      Configuración: ${business.id ? '✅' : '❌'}`);
    });

    // Verificar si hay alguna configuración de bot
    const botConfigs = await prisma.botConfig.findMany({
      where: {
        businessId: {
          in: businesses.map(b => b.id)
        }
      }
    });

    console.log(`\n🤖 Configuraciones de bot: ${botConfigs.length}`);
    botConfigs.forEach((config, index) => {
      console.log(`   ${index + 1}. Business ID: ${config.businessId}`);
      console.log(`      Welcome: ${config.welcomeMessage ? '✅' : '❌'}`);
      console.log(`      RAG: ${config.enableRAG ? '✅' : '❌'}`);
      console.log(`      WhatsApp: ${config.enableWhatsApp ? '✅' : '❌'}`);
    });

    console.log('\n🎯 URLs de acceso para el Business Owner:');
    console.log('   - Login: http://localhost:3000/login');
    console.log('   - Después del login debería redirigir al dashboard del negocio');
    console.log('   - Si no redirige, intenta: http://localhost:3000/dashboard');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkBusinessOwner();

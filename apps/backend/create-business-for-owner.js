const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createBusinessForOwner() {
  try {
    console.log('🔍 Buscando usuario Business Owner...');
    
    // Obtener el usuario Business Owner
    const user = await prisma.user.findFirst({
      where: { email: 'bmrxoner@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuario Business Owner no encontrado');
      return;
    }

    console.log('✅ Usuario encontrado:', user.email);

    // Verificar si ya tiene negocios
    const existingBusinesses = await prisma.business.findMany({
      where: { ownerId: user.id }
    });

    if (existingBusinesses.length > 0) {
      console.log('✅ El usuario ya tiene negocios:');
      existingBusinesses.forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name} (${business.id})`);
      });
      return;
    }

    // Crear un negocio para el Business Owner con la estructura actualizada
    console.log('📝 Creando negocio para Business Owner...');

    const business = await prisma.business.create({
      data: {
        name: 'Clínica Demo',
        description: 'Negocio de prueba para validar RAG por canales',
        industryType: 'CLINIC',
        categories: ['Citas médicas', 'Soporte general'],
        phone: '+1234567890',
        email: 'contacto@clinica-demo.com',
        address: 'Av. Siempre Viva 123, Lima',
        allowedFeatures: ['CRM', 'WHATSAPP', 'MESSENGER', 'INSTAGRAM', 'AI_RAG'],
        allowedSocials: ['WHATSAPP', 'MESSENGER', 'INSTAGRAM'],
        isActive: true,
        planExpiresAt: new Date('2026-12-31T23:59:59.000Z'),
        ownerId: user.id,
        botConfig: {
          create: {
            welcomeMessage: '¡Hola! 👋 Bienvenido a Clínica Demo. ¿En qué podemos ayudarte?',
            fallbackMessage: 'Gracias por escribirnos. Te responderemos a la brevedad.',
            autoReply: true,
            audioEnabled: false,
            customPrompt: 'Actúa como asistente médico de Clínica Demo. Responde con tono profesional y empático.',
            ragChannelTargets: ['WHATSAPP_API', 'WHATSAPP_WEB'],
            whatsappWebEnabled: true,
            whatsappApiEnabled: true,
          },
        },
      },
      include: {
        botConfig: true,
      },
    });

    console.log('✅ Negocio creado exitosamente:');
    console.log(`   Nombre: ${business.name}`);
    console.log(`   ID: ${business.id}`);
    console.log(`   Owner: ${user.email}`);
    console.log(`   Activo: ${business.isActive}`);
    console.log('✅ BotConfig creado con ragChannelTargets:', business.botConfig?.ragChannelTargets || []);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createBusinessForOwner();

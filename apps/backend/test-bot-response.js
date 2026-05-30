require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testBotResponse() {
  console.log('🤖 Probando respuesta del bot con configuración actual...\n');
  
  try {
    // Obtener un negocio para probar
    const business = await prisma.business.findFirst({
      include: { botConfig: true }
    });
    
    if (!business) {
      console.log('❌ No se encontró ningún negocio para probar');
      return;
    }
    
    console.log(`📋 Probando con negocio: ${business.name}`);
    console.log(`   ID: ${business.id}`);
    console.log(`   Bot configurado: ${business.botConfig ? 'Sí' : 'No'}\n`);
    
    // Importar el servicio de IA
    const { AiService } = require('./dist/apps/backend/src/modules/ai/ai.service');
    const { PrismaService } = require('./dist/apps/backend/src/modules/database/prisma.service');
    
    const prismaService = new PrismaService();
    const aiService = new AiService(prismaService);
    
    // Inicializar el servicio
    await aiService.onModuleInit();
    
    console.log('🧪 Enviando mensaje de prueba al bot...');
    
    // Probar una consulta simple
    const testMessage = "Hola, ¿qué servicios ofrecen?";
    const response = await aiService.generateResponse(
      business.id,
      testMessage,
      'test-phone', // teléfono de prueba
      {
        platform: 'WHATSAPP_API',
        senderId: 'test-sender'
      }
    );
    
    console.log('✅ Respuesta del bot recibida:');
    console.log(`   Mensaje: ${response.message}`);
    console.log(`   Confianza: ${response.confidence}`);
    console.log(`   Tiempo: ${response.processingTime}ms`);
    console.log(`   Provider: ${response.provider || 'Desconocido'}`);
    console.log(`   Chunks usados: ${response.chunksUsed || 0}`);
    
    if (response.message && response.message.length > 0) {
      console.log('\n✅ El bot está respondiendo correctamente');
    } else {
      console.log('\n❌ El bot no devolvió respuesta');
    }
    
    // Verificar logs recientes
    console.log('\n📋 Verificando logs recientes...');
    const recentLogs = await prisma.message.findMany({
      where: {
        businessId: business.id,
        createdAt: {
          gte: new Date(Date.now() - 5 * 60 * 1000) // últimos 5 minutos
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    
    if (recentLogs.length > 0) {
      console.log(`✅ Encontrados ${recentLogs.length} mensajes recientes:`);
      recentLogs.forEach((msg, index) => {
        console.log(`   ${index + 1}. ${msg.direction} - ${msg.content?.substring(0, 50)}... (${msg.createdAt.toLocaleTimeString()})`);
      });
    } else {
      console.log('ℹ️ No hay mensajes recientes en los últimos 5 minutos');
    }
    
  } catch (error) {
    console.error('❌ Error probando el bot:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testBotResponse();

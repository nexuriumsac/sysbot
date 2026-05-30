const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

async function testBotPerformance() {
  const prisma = new PrismaClient();

  try {
    console.log('🧪 PRUEBAS DE RENDIMIENTO DEL BOT\n');
    console.log('=' .repeat(50));

    const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

    // 1. Verificar estado de archivos RAG
    console.log('1️⃣ VERIFICANDO ESTADO RAG...');
    const files = await prisma.file.findMany({
      where: { businessId },
      include: {
        _count: {
          select: { knowledgeChunks: true }
        }
      }
    });

    const totalChunks = files.reduce((sum, file) => sum + file._count.knowledgeChunks, 0);
    console.log(`   📁 Archivos: ${files.length}`);
    console.log(`   📚 Chunks totales: ${totalChunks}`);

    if (totalChunks === 0) {
      console.log('   ⚠️  ADVERTENCIA: No hay chunks de conocimiento. El bot no podrá usar información de archivos.');
    } else {
      console.log('   ✅ RAG funcionando correctamente');
    }

    // 2. Verificar configuración de AI
    console.log('\n2️⃣ VERIFICANDO CONFIGURACIÓN AI...');
    const aiConfig = await prisma.botConfig.findUnique({
      where: { businessId }
    });

    console.log(`   🤖 Proveedor: ${aiConfig?.aiProvider || 'No configurado'}`);
    console.log(`   🔑 API Key: ${aiConfig?.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
    console.log(`   📝 Modelo: ${aiConfig?.aiModel || 'gpt-4o-mini'}`);
    console.log(`   🤖 Auto-reply: ${aiConfig?.autoReply ? '✅ Habilitado' : '❌ Deshabilitado'}`);

    // 3. Verificar citas existentes
    console.log('\n3️⃣ VERIFICANDO SISTEMA DE CITAS...');
    const appointments = await prisma.appointment.findMany({
      where: { businessId }
    });

    console.log(`   📅 Citas totales: ${appointments.length}`);
    const pendingAppointments = appointments.filter(a => a.status === 'PENDING');
    console.log(`   ⏳ Citas pendientes: ${pendingAppointments.length}`);

    // 4. Probar respuesta del bot (si el backend está corriendo)
    console.log('\n4️⃣ PROBANDO RESPUESTA DEL BOT...');

    try {
      const testMessage = "Hola, quiero agendar una cita para medicina general mañana a las 2pm";
      const startTime = Date.now();

      const response = await axios.post('http://localhost:3000/api/v1/ai/generate', {
        businessId,
        message: testMessage,
        phone: "999999999"
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 segundos timeout
      });

      const responseTime = Date.now() - startTime;

      console.log(`   ⏱️  Tiempo de respuesta: ${responseTime}ms`);
      console.log(`   💬 Respuesta: "${response.data.message?.substring(0, 100)}..."`);

      // Verificar si generó comando de cita
      const hasAppointmentCommand = response.data.message?.includes('[CREATE_APPOINTMENT]');
      console.log(`   📅 Comando de cita generado: ${hasAppointmentCommand ? '✅ SÍ' : '❌ NO'}`);

      // Evaluar rendimiento
      if (responseTime < 3000) {
        console.log('   ✅ Rendimiento EXCELENTE (< 3s)');
      } else if (responseTime < 8000) {
        console.log('   ⚠️  Rendimiento BUENO (3-8s)');
      } else {
        console.log('   ❌ Rendimiento LENTO (> 8s)');
      }

    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        console.log('   ❌ Backend no está corriendo en localhost:3000');
      } else {
        console.log(`   ❌ Error en prueba: ${error.message}`);
      }
    }

    // 5. Verificar mensajes recientes
    console.log('\n5️⃣ VERIFICANDO MENSAJES RECIENTES...');
    const recentMessages = await prisma.message.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    console.log(`   📨 Últimos ${recentMessages.length} mensajes:`);
    recentMessages.forEach((msg, index) => {
      const time = new Date(msg.createdAt).toLocaleTimeString();
      console.log(`      ${index + 1}. [${time}] ${msg.direction}: "${msg.content?.substring(0, 50)}..."`);
    });

    // 6. Recomendaciones
    console.log('\n6️⃣ RECOMENDACIONES DE OPTIMIZACIÓN:');

    const recommendations = [];

    if (totalChunks === 0) {
      recommendations.push('🚨 URGENTE: Ejecutar reprocesamiento de archivos RAG');
      recommendations.push('   Comando: node fix-rag-files.js');
    }

    if (!aiConfig?.autoReply) {
      recommendations.push('⚠️  Habilitar auto-reply en configuración del bot');
    }

    if (pendingAppointments.length > 5) {
      recommendations.push('⚠️  Revisar citas pendientes - pueden estar bloqueando nuevas citas');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ El sistema parece estar bien configurado');
    }

    recommendations.forEach(rec => console.log(`   ${rec}`));

  } catch (error) {
    console.error('Error en pruebas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar pruebas
testBotPerformance();








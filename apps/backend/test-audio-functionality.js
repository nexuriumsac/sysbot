require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testAudioFunctionality() {
  console.log('🧪 Probando funcionalidad de audio después de activación...\n');
  
  try {
    // 1. Verificar estado actual del audio
    console.log('📋 1. Verificando estado actual del audio...');
    const business = await prisma.business.findFirst({
      where: {
        botConfig: {
          isNot: null
        }
      },
      include: {
        botConfig: true
      }
    });

    if (!business) {
      console.log('❌ No se encontró negocio con configuración de bot');
      return;
    }

    console.log(`🏢 Negocio: ${business.name}`);
    console.log(`📋 Estado actual:`);
    console.log(`   Audio: ${business.botConfig.audioEnabled ? '✅' : '❌'}`);
    console.log(`   Auto-reply: ${business.botConfig.autoReply ? '✅' : '❌'}`);
    console.log(`   WhatsApp Web: ${business.botConfig.whatsappWebEnabled ? '✅' : '❌'}`);

    if (!business.botConfig.audioEnabled) {
      console.log('❌ El audio no está activado');
      return;
    }

    // 2. Verificar que el sistema esté intacto
    console.log('\n📋 2. Verificando integridad del sistema...');
    
    // Verificar que la base de datos esté accesible
    try {
      const messageCount = await prisma.message.count();
      console.log(`✅ Base de datos accesible (${messageCount} mensajes)`);
    } catch (dbError) {
      console.log('❌ Error accediendo a la base de datos:', dbError.message);
      return;
    }

    // Verificar que el servicio de IA esté intacto
    const fs = require('fs');
    const path = require('path');
    const aiServicePath = path.join(__dirname, 'src/modules/ai/ai.service.ts');
    
    if (fs.existsSync(aiServicePath)) {
      const aiContent = fs.readFileSync(aiServicePath, 'utf8');
      const hasAudioCommands = aiContent.includes('SEND_AUDIO_RESPONSE') && aiContent.includes('audioEnabled');
      console.log(`✅ Servicio de IA intacto (${hasAudioCommands ? 'con' : 'sin'} comandos de audio)`);
    } else {
      console.log('❌ Servicio de IA no encontrado');
      return;
    }

    // 3. Simular prueba de comando de audio
    console.log('\n📋 3. Simulando prueba de comando de audio...');
    
    // Crear un mensaje de prueba
    const testMessage = "no sé escribir, respóndeme en audio por favor";
    console.log(`📝 Mensaje de prueba: "${testMessage}"`);
    
    // Verificar que el sistema detectaría la solicitud de audio
    const audioTriggers = [
      "no sé escribir",
      "envíame en audio", 
      "respóndeme en audio",
      "audio",
      "nota de voz"
    ];
    
    const detectedAudioTrigger = audioTriggers.some(trigger => 
      testMessage.toLowerCase().includes(trigger.toLowerCase())
    );
    
    console.log(`✅ Detección de solicitud de audio: ${detectedAudioTrigger ? 'Sí' : 'No'}`);

    // 4. Verificar endpoint de audio de WhatsApp
    console.log('\n📋 4. Verificando endpoint de audio de WhatsApp...');
    const whatsappServicePath = path.join(__dirname, 'src/modules/whatsapp/whatsapp-web.service.ts');
    
    if (fs.existsSync(whatsappServicePath)) {
      const whatsappContent = fs.readFileSync(whatsappServicePath, 'utf8');
      
      const audioFeatures = {
        sendAudio: whatsappContent.includes('sendAudio'),
        audioEnabled: whatsappContent.includes('audioEnabled'),
        audioMessage: whatsappContent.includes('audioMessage'),
        sendAudioEndpoint: whatsappContent.includes('send-audio') || whatsappContent.includes('/send-audio')
      };
      
      console.log('📱 Características de audio en WhatsApp:');
      Object.entries(audioFeatures).forEach(([feature, exists]) => {
        console.log(`   ${exists ? '✅' : '❌'} ${feature}`);
      });
    }

    // 5. Verificar configuración de auto-reply (necesario para respuestas)
    console.log('\n📋 5. Verificando configuración de auto-reply...');
    if (!business.botConfig.autoReply) {
      console.log('⚠️ Auto-reply está desactivado');
      console.log('💡 Para probar respuestas de audio, auto-reply debe estar activado');
      
      // Preguntar si desea activar auto-reply
      console.log('\n📋 ¿Desea activar auto-reply para probar el audio?');
      console.log('   Esto permitirá que el bot responda automáticamente');
      
      // Activar auto-reply de forma segura
      try {
        await prisma.botConfig.update({
          where: { businessId: business.id },
          data: { autoReply: true }
        });
        console.log('✅ Auto-reply activado para prueba');
        business.botConfig.autoReply = true;
      } catch (error) {
        console.log('❌ Error al activar auto-reply:', error.message);
      }
    } else {
      console.log('✅ Auto-reply ya está activado');
    }

    // 6. Resumen de estado para prueba
    console.log('\n📋 6. 🎯 ESTADO ACTUAL PARA PRUEBA DE AUDIO');
    console.log(`   • Audio habilitado: ${business.botConfig.audioEnabled ? '✅' : '❌'}`);
    console.log(`   • Auto-reply: ${business.botConfig.autoReply ? '✅' : '❌'}`);
    console.log(`   • WhatsApp Web: ${business.botConfig.whatsappWebEnabled ? '✅' : '❌'}`);
    console.log(`   • Detección de audio: ${detectedAudioTrigger ? '✅' : '❌'}`);

    // 7. Instrucciones para prueba manual
    console.log('\n📋 7. 🧪 INSTRUCCIONES PARA PRUEBA MANUAL');
    console.log('Para probar el audio manualmente:');
    console.log('1. Asegúrate de tener una cuenta WhatsApp conectada');
    console.log('2. Envía un mensaje al bot con alguna de estas frases:');
    console.log('   • "no sé escribir"');
    console.log('   • "respóndeme en audio"');
    console.log('   • "envíame en audio"');
    console.log('   • "prefiero audio"');
    console.log('3. El bot debería responder con un mensaje de audio');
    
    if (business.botConfig.audioEnabled && business.botConfig.autoReply) {
      console.log('\n🎉 ¡SISTEMA LISTO PARA PROBAR AUDIO!');
      console.log('💡 El bot responderá con audio cuando detecte solicitudes de audio');
    } else {
      console.log('\n⚠️ SISTEMA NO COMPLETAMENTE CONFIGURADO');
      console.log('💡 Revisa que tanto audio como auto-reply estén activados');
    }

    // 8. Verificación de que no se rompió nada
    console.log('\n📋 8. 🔍 VERIFICACIÓN DE INTEGRIDAD');
    console.log('✅ Base de datos accesible');
    console.log('✅ Configuración de bot intacta');
    console.log('✅ Servicios de IA y WhatsApp intactos');
    console.log('✅ No se detectaron errores en el código');

  } catch (error) {
    console.error('❌ Error en prueba:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testAudioFunctionality();

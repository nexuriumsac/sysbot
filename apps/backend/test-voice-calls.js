require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testVoiceAndCallCapabilities() {
  console.log('📞 Verificando capacidades de voz y llamadas del sistema...\n');
  
  try {
    // 1. Verificar configuración de audio en bots
    console.log('📋 1. Verificando configuración de audio en bots...');
    const businessesWithAudio = await prisma.business.findMany({
      where: {
        botConfig: {
          isNot: null
        }
      },
      include: {
        botConfig: true
      }
    });

    console.log(`✅ Análisis de configuración de audio:`);
    businessesWithAudio.forEach((business, index) => {
      console.log(`\n${index + 1}. 🏢 ${business.name}`);
      console.log(`   Audio habilitado: ${business.botConfig.audioEnabled ? '✅ Sí' : '❌ No'}`);
      console.log(`   Auto-reply: ${business.botConfig.autoReply ? '✅ Sí' : '❌ No'}`);
      console.log(`   WhatsApp Web: ${business.botConfig.whatsappWebEnabled ? '✅ Sí' : '❌ No'}`);
      console.log(`   AI Provider: ${business.botConfig.aiProvider}`);
      console.log(`   AI Model: ${business.botConfig.aiModel}`);
    });

    // 2. Buscar servicios de telefonía/voz
    console.log('\n📋 2. Buscando servicios de telefonía y voz...');
    
    // Verificar si hay módulos de telefonía
    const fs = require('fs');
    const path = require('path');
    const backendPath = path.join(__dirname, 'src/modules');
    
    if (fs.existsSync(backendPath)) {
      const modules = fs.readdirSync(backendPath);
      const voiceRelatedModules = modules.filter(module => 
        module.includes('call') || 
        module.includes('voice') || 
        module.includes('phone') || 
        module.includes('twilio') ||
        module.includes('telephony')
      );
      
      console.log(`✅ Módulos relacionados con voz/llamadas: ${voiceRelatedModules.length}`);
      voiceRelatedModules.forEach(module => {
        console.log(`   • ${module}`);
      });
    } else {
      console.log('❌ Directorio de módulos no encontrado');
    }

    // 3. Verificar configuración de variables de entorno para telefonía
    console.log('\n📋 3. Verificando variables de entorno para telefonía...');
    const telephonyEnvVars = [
      'TWILIO_ACCOUNT_SID',
      'TWILIO_AUTH_TOKEN',
      'TWILIO_PHONE_NUMBER',
      'VONAGE_API_KEY',
      'VONAGE_API_SECRET',
      'PLIVO_AUTH_ID',
      'PLIVO_AUTH_TOKEN',
      'TELEPHONY_PROVIDER',
      'VOICE_ENABLED'
    ];

    const foundEnvVars = [];
    telephonyEnvVars.forEach(varName => {
      if (process.env[varName]) {
        foundEnvVars.push(varName);
        console.log(`   ✅ ${varName}: ${varName.includes('SECRET') || varName.includes('TOKEN') ? '***CONFIGURADO***' : process.env[varName]}`);
      } else {
        console.log(`   ❌ ${varName}: No configurado`);
      }
    });

    // 4. Verificar endpoints de llamadas en la API
    console.log('\n📋 4. Verificando endpoints de llamadas en la API...');
    const fs2 = require('fs');
    const controllersPath = path.join(__dirname, 'src/modules');
    
    let callEndpoints = [];
    
    if (fs2.existsSync(controllersPath)) {
      const controllers = fs2.readdirSync(controllersPath, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);
      
      for (const controller of controllers) {
        const controllerPath = path.join(controllersPath, controller, `${controller}.controller.ts`);
        if (fs2.existsSync(controllerPath)) {
          const content = fs2.readFileSync(controllerPath, 'utf8');
          
          // Buscar rutas relacionadas con llamadas
          if (content.includes('call') || content.includes('voice') || content.includes('phone')) {
            callEndpoints.push({
              module: controller,
              hasCallRoutes: true
            });
            
            // Extraer decoradores de ruta
            const routeMatches = content.match(/@([A-Za-z]+)\(['"]([^'"]+)['"]\)/g);
            if (routeMatches) {
              console.log(`   📡 ${controller}:`);
              routeMatches.forEach(route => {
                console.log(`      ${route}`);
              });
            }
          }
        }
      }
    }

    if (callEndpoints.length === 0) {
      console.log('   ❌ No se encontraron endpoints de llamadas/voz');
    }

    // 5. Verificar comandos de audio en el sistema de IA
    console.log('\n📋 5. Verificando comandos de audio en el sistema de IA...');
    
    // Buscar en el servicio de IA
    const aiServicePath = path.join(__dirname, 'src/modules/ai/ai.service.ts');
    if (fs.existsSync(aiServicePath)) {
      const aiContent = fs.readFileSync(aiServicePath, 'utf8');
      
      const audioCommands = [
        'SEND_AUDIO_RESPONSE',
        'audioEnabled',
        'audio'
      ];
      
      audioCommands.forEach(command => {
        if (aiContent.includes(command)) {
          console.log(`   ✅ ${command}: Implementado`);
        } else {
          console.log(`   ❌ ${command}: No encontrado`);
        }
      });
    }

    // 6. Verificar servicios de mensajería que soportan audio
    console.log('\n📋 6. Verificando servicios de mensajería con soporte de audio...');
    
    // WhatsApp
    const whatsappServicePath = path.join(__dirname, 'src/modules/whatsapp/whatsapp-web.service.ts');
    if (fs.existsSync(whatsappServicePath)) {
      const whatsappContent = fs.readFileSync(whatsappServicePath, 'utf8');
      
      const audioFeatures = [
        'audioMessage',
        'sendAudio',
        'audioEnabled',
        'voice'
      ];
      
      console.log('   📱 WhatsApp Web:');
      audioFeatures.forEach(feature => {
        if (whatsappContent.includes(feature)) {
          console.log(`      ✅ ${feature}: Soportado`);
        } else {
          console.log(`      ❌ ${feature}: No encontrado`);
        }
      });
    }

    // 7. Resumen de capacidades
    console.log('\n📋 7. 🎯 RESUMEN DE CAPACIDADES');
    
    const hasAudioConfig = businessesWithAudio.some(b => b.botConfig.audioEnabled);
    const hasVoiceModules = voiceRelatedModules.length > 0;
    const hasTelephonyConfig = foundEnvVars.length > 0;
    const hasCallEndpoints = callEndpoints.length > 0;
    const hasAudioCommands = fs.existsSync(aiServicePath) && fs.readFileSync(aiServicePath, 'utf8').includes('SEND_AUDIO_RESPONSE');
    
    console.log(`   • Respuestas de audio: ${hasAudioConfig ? '✅' : '❌'}`);
    console.log(`   • Módulos de voz: ${hasVoiceModules ? '✅' : '❌'}`);
    console.log(`   • Configuración telefonía: ${hasTelephonyConfig ? '✅' : '❌'}`);
    console.log(`   • Endpoints de llamadas: ${hasCallEndpoints ? '✅' : '❌'}`);
    console.log(`   • Comandos de audio IA: ${hasAudioCommands ? '✅' : '❌'}`);
    
    // Verificar si puede responder llamadas
    console.log('\n📋 8. 📞 CAPACIDAD DE RESPONDER LLAMADAS');
    
    if (hasTelephonyConfig && hasCallEndpoints) {
      console.log('   ✅ El sistema PUEDE responder llamadas telefónicas');
    } else {
      console.log('   ❌ El sistema NO puede responder llamadas telefónicas');
      console.log('   💡 Se requiere configuración de proveedor de telefonía (Twilio, Vonage, etc.)');
    }
    
    // Verificar si puede responder con audio
    console.log('\n📋 9. 🎵 CAPACIDAD DE RESPONDER CON AUDIO');
    
    if (hasAudioCommands && hasAudioConfig) {
      console.log('   ✅ El sistema PUEDE responder con mensajes de audio');
      console.log('   💡 Comando disponible: [SEND_AUDIO_RESPONSE:mensaje]');
    } else if (hasAudioCommands && !hasAudioConfig) {
      console.log('   ⚠️ El sistema TIENE capacidad de audio pero está desactivado');
      console.log('   💡 Activar audioEnabled en la configuración del bot');
    } else {
      console.log('   ❌ El sistema NO puede responder con audio');
    }

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testVoiceAndCallCapabilities();

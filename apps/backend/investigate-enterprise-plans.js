require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function investigateEnterprisePlans() {
  console.log('🔍 Investigando planes empresariales y características de llamadas con audio...\n');
  
  try {
    const investigation = {
      currentPlans: {},
      callFeatures: {},
      audioFeatures: {},
      enterpriseOptions: {},
      recommendations: []
    };

    // 1. Analizar planes actuales y sus características
    console.log('📋 1. Analizando planes actuales y características...');
    
    try {
      const businesses = await prisma.business.findMany({
        select: {
          id: true,
          name: true,
          industryType: true,
          allowedFeatures: true,
          botConfig: {
            select: {
              audioEnabled: true,
              autoReply: true,
              whatsappWebEnabled: true,
              aiProvider: true,
              aiModel: true
            }
          }
        },
        take: 10
      });

      const planAnalysis = {
        totalBusinesses: businesses.length,
        withAudio: businesses.filter(b => b.botConfig?.audioEnabled).length,
        withAutoReply: businesses.filter(b => b.botConfig?.autoReply).length,
        withWhatsApp: businesses.filter(b => b.botConfig?.whatsappWebEnabled).length,
        withAI: businesses.filter(b => b.botConfig?.aiProvider).length,
        featureDistribution: {},
        currentPlanTypes: {}
      };

      // Analizar distribución de características
      businesses.forEach(business => {
        const features = business.allowedFeatures || [];
        features.forEach(feature => {
          planAnalysis.featureDistribution[feature] = (planAnalysis.featureDistribution[feature] || 0) + 1;
        });

        // Determinar tipo de plan actual basado en características
        if (features.includes('AI_RAG') && features.length > 5) {
          planAnalysis.currentPlanTypes['PREMIUM'] = (planAnalysis.currentPlanTypes['PREMIUM'] || 0) + 1;
        } else if (features.length > 2) {
          planAnalysis.currentPlanTypes['STANDARD'] = (planAnalysis.currentPlanTypes['STANDARD'] || 0) + 1;
        } else {
          planAnalysis.currentPlanTypes['BASIC'] = (planAnalysis.currentPlanTypes['BASIC'] || 0) + 1;
        }
      });

      investigation.currentPlans = planAnalysis;

      console.log('✅ Análisis de planes actual:');
      console.log(`   📊 Total negocios: ${planAnalysis.totalBusinesses}`);
      console.log(`   🎵 Con audio: ${planAnalysis.withAudio}`);
      console.log(`   🔄 Con auto-reply: ${planAnalysis.withAutoReply}`);
      console.log(`   📱 Con WhatsApp: ${planAnalysis.withWhatsApp}`);
      console.log(`   🤖 Con IA: ${planAnalysis.withAI}`);

      console.log('\n📊 Distribución de planes actuales:');
      Object.entries(planAnalysis.currentPlanTypes).forEach(([plan, count]) => {
        console.log(`   📋 ${plan}: ${count} negocios`);
      });

      console.log('\n🔧 Características más comunes:');
      Object.entries(planAnalysis.featureDistribution).forEach(([feature, count]) => {
        console.log(`   ${feature}: ${count} negocios`);
      });

    } catch (error) {
      console.log('❌ Error analizando planes actuales:', error.message);
    }

    // 2. Investigar capacidades de llamadas telefónicas
    console.log('\n📋 2. Investigando capacidades de llamadas telefónicas...');
    
    const fs = require('fs');
    const path = require('path');
    
    // Buscar servicios de telefonía
    const telephonyServices = [
      'twilio.service.ts',
      'vonage.service.ts', 
      'call.service.ts',
      'phone.service.ts',
      'telephony.service.ts',
      'voice.service.ts'
    ];

    let foundCallServices = [];
    
    telephonyServices.forEach(service => {
      const servicePath = path.join(__dirname, 'src/modules', service);
      if (fs.existsSync(servicePath)) {
        foundCallServices.push(service);
        console.log(`   ✅ Encontrado: ${service}`);
      }
    });

    // Buscar configuraciones de llamadas en el código
    const backendPath = path.join(__dirname, 'src/modules');
    const callConfigFiles = [];
    
    function searchForCallConfig(dir, files = []) {
      const items = fs.readdirSync(dir);
      for (const item of items) {
        const fullPath = path.join(dir, item);
        if (fs.statSync(fullPath).isDirectory()) {
          searchForCallConfig(fullPath, files);
        } else if (item.includes('.ts') || item.includes('.js')) {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (content.includes('call') || content.includes('Call') || content.includes('phone') || content.includes('Phone')) {
            callConfigFiles.push(fullPath);
          }
        }
      }
      return files;
    }

    const callFiles = searchForCallConfig(backendPath);
    
    investigation.callFeatures = {
      servicesFound: foundCallServices,
      configFilesFound: callFiles.length,
      hasTwilio: foundCallServices.some(s => s.includes('twilio')),
      hasVonage: foundCallServices.some(s => s.includes('vonage')),
      hasCustomCallService: foundCallServices.length > 0
    };

    console.log('📊 Capacidades de llamadas:');
    console.log(`   📞 Servicios de telefonía: ${foundCallServices.length}`);
    console.log(`   📁 Archivos de configuración: ${callFiles.length}`);
    console.log(`   📡 Twilio: ${investigation.callFeatures.hasTwilio ? '✅' : '❌'}`);
    console.log(`   📡 Vonage: ${investigation.callFeatures.hasVonage ? '✅' : '❌'}`);

    // 3. Analizar capacidades de audio avanzadas
    console.log('\n📋 3. Analizando capacidades de audio avanzadas...');
    
    try {
      // Verificar si hay soporte para audio en llamadas
      const audioCapabilities = {
        textToSpeech: false,
        speechToText: false,
        callRecording: false,
        audioStreaming: false,
        voiceSynthesis: false
      };

      // Buscar servicios de audio
      const audioServices = [
        'audio.service.ts',
        'voice.service.ts',
        'tts.service.ts',
        'stt.service.ts',
        'speech.service.ts'
      ];

      audioServices.forEach(service => {
        const servicePath = path.join(__dirname, 'src/modules', service);
        if (fs.existsSync(servicePath)) {
          const content = fs.readFileSync(servicePath, 'utf8');
          if (content.includes('textToSpeech') || content.includes('TTS')) {
            audioCapabilities.textToSpeech = true;
          }
          if (content.includes('speechToText') || content.includes('STT')) {
            audioCapabilities.speechToText = true;
          }
          if (content.includes('recording') || content.includes('record')) {
            audioCapabilities.callRecording = true;
          }
          if (content.includes('streaming') || content.includes('stream')) {
            audioCapabilities.audioStreaming = true;
          }
          if (content.includes('synthesis') || content.includes('voice')) {
            audioCapabilities.voiceSynthesis = true;
          }
        }
      });

      investigation.audioFeatures = audioCapabilities;

      console.log('🎵 Capacidades de audio:');
      console.log(`   🗣️ Text-to-Speech: ${audioCapabilities.textToSpeech ? '✅' : '❌'}`);
      console.log(`   🎤 Speech-to-Text: ${audioCapabilities.speechToText ? '✅' : '❌'}`);
      console.log(`   📹 Grabación de llamadas: ${audioCapabilities.callRecording ? '✅' : '❌'}`);
      console.log(`   📡 Streaming de audio: ${audioCapabilities.audioStreaming ? '✅' : '❌'}`);
      console.log(`   🔊 Síntesis de voz: ${audioCapabilities.voiceSynthesis ? '✅' : '❌'}`);

    } catch (error) {
      console.log('❌ Error analizando capacidades de audio:', error.message);
    }

    // 4. Definir planes empresariales mejorados
    console.log('\n📋 4. Definiendo planes empresariales mejorados...');
    
    const enterprisePlans = {
      basic: {
        name: 'BÁSICO',
        price: 'GRATIS',
        target: 'Pequeños negocios',
        features: [
          '1 negocio',
          'WhatsApp Web',
          'Auto-reply básico',
          '100 mensajes/mes',
          'Soporte comunidad'
        ],
        limitations: [
          'Sin IA generativa',
          'Sin llamadas',
          'Sin audio avanzado',
          '1 solo negocio'
        ],
        callFeatures: [],
        audioFeatures: []
      },
      
      standard: {
        name: 'ESTÁNDAR',
        price: '$29/mes',
        target: 'Negocios en crecimiento',
        features: [
          '3 negocios',
          'WhatsApp Web + API',
          'IA OpenAI (limitada)',
          'Audio básico',
          '500 mensajes/mes',
          'Soporte email'
        ],
        limitations: [
          'IA limitada (500 tokens/mes)',
          'Sin llamadas telefónicas',
          'Audio solo mensajes',
          '3 negocios máximo'
        ],
        callFeatures: [],
        audioFeatures: ['Audio en mensajes']
      },
      
      premium: {
        name: 'PREMIUM',
        price: '$99/mes',
        target: 'Negocios establecidos',
        features: [
          '10 negocios',
          'WhatsApp Web + API',
          'IA OpenAI ilimitada',
          'Audio avanzado',
          'Llamadas telefónicas básicas',
          '1000 mensajes/mes',
          'Soporte prioritario'
        ],
        limitations: [
          'Llamadas básicas (sin IA)',
          'Audio limitado a mensajes',
          '10 negocios máximo'
        ],
        callFeatures: ['Recepción de llamadas', 'Desvío a bot'],
        audioFeatures: ['Audio en mensajes', 'Text-to-Speech básico']
      },
      
      enterprise: {
        name: 'EMPRESARIAL',
        price: '$299/mes',
        target: 'Grandes empresas',
        features: [
          'Negocios ilimitados',
          'WhatsApp Web + API',
          'IA OpenAI ilimitada',
          'Audio avanzado completo',
          'Llamadas telefónicas con IA',
          'Mensajes ilimitados',
          'Integraciones personalizadas',
          'API completa',
          'Soporte 24/7 dedicado',
          'SLA garantizado',
          'Training personalizado'
        ],
        limitations: [
          'Sin limitaciones técnicas'
        ],
        callFeatures: [
          'Recepción de llamadas',
          'Contestación automática con IA',
          'Desvío inteligente',
          'Grabación de llamadas',
          'Transcripción en tiempo real',
          'Análisis de sentimiento',
          'Integración con CRM',
          'Reportes avanzados'
        ],
        audioFeatures: [
          'Audio en mensajes',
          'Text-to-Speech avanzado',
          'Speech-to-Text',
          'Síntesis de voz personalizada',
          'Streaming de audio',
          'Audio en llamadas',
          'Voces múltiples',
          'Idiomas soportados'
        ]
      },
      
      ultimate: {
        name: 'ULTIMATE',
        price: '$999/mes',
        target: 'Corporaciones y multinacionales',
        features: [
          'Todo lo EMPRESARIAL +',
          'Centro de contacto completo',
          'Multi-idioma avanzado',
          'IA personalizada',
          'On-premise option',
          'White label',
          'Consultoría dedicada',
          'Desarrollo a medida',
          'Migración asistida',
          'Certificación de seguridad'
        ],
        limitations: [
          'Sin limitaciones'
        ],
        callFeatures: [
          'Todo EMPRESARIAL +',
          'Centro de contacto completo',
          'IVR inteligente',
          'Predictive dialer',
          'Análisis predictivo',
          'Integración con sistemas ERP',
          'Compliance y regulaciones',
          'Disponibilidad 99.99%'
        ],
        audioFeatures: [
          'Todo EMPRESARIAL +',
          'Clonación de voz',
          'Detección de emociones',
          'Traducción en tiempo real',
          'Audio HD',
          'Codecs múltiples'
        ]
      }
    };

    investigation.enterpriseOptions = enterprisePlans;

    console.log('📊 Planes empresariales disponibles:');
    Object.entries(enterprisePlans).forEach(([key, plan]) => {
      console.log(`\n   📋 ${plan.name} (${plan.price}):`);
      console.log(`      🎯 Público: ${plan.target}`);
      console.log(`      🔧 Características: ${plan.features.length}`);
      console.log(`      📞 Llamadas: ${plan.callFeatures.length} características`);
      console.log(`      🎵 Audio: ${plan.audioFeatures.length} características`);
    });

    // 5. Verificar si el bot puede contestar llamadas con audio
    console.log('\n📋 5. Verificando si el bot puede contestar llamadas con audio...');
    
    const callAudioCapability = {
      canReceiveCalls: investigation.callFeatures.hasCustomCallService || investigation.callFeatures.hasTwilio,
      canProcessAudio: investigation.audioFeatures.textToSpeech || investigation.audioFeatures.voiceSynthesis,
      canRespondWithAudio: investigation.audioFeatures.textToSpeech && investigation.audioFeatures.voiceSynthesis,
      currentImplementation: 'BÁSICO',
      requiredForEnterprise: true,
      implementationNeeded: []
    };

    // Determinar qué se necesita implementar
    if (!callAudioCapability.canReceiveCalls) {
      callAudioCapability.implementationNeeded.push('Servicio de telefonía (Twilio/Vonage)');
    }
    
    if (!callAudioCapability.canProcessAudio) {
      callAudioCapability.implementationNeeded.push('Servicio de Text-to-Speech');
    }
    
    if (!callAudioCapability.canRespondWithAudio) {
      callAudioCapability.implementationNeeded.push('Integración de audio en llamadas');
    }

    console.log('🎯 Capacidades de llamadas con audio:');
    console.log(`   📞 Puede recibir llamadas: ${callAudioCapability.canReceiveCalls ? '✅' : '❌'}`);
    console.log(`   🎵 Puede procesar audio: ${callAudioCapability.canProcessAudio ? '✅' : '❌'}`);
    console.log(`   🔊 Puede responder con audio: ${callAudioCapability.canRespondWithAudio ? '✅' : '❌'}`);
    
    if (callAudioCapability.implementationNeeded.length > 0) {
      console.log('\n🔧 Implementación necesaria:');
      callAudioCapability.implementationNeeded.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item}`);
      });
    }

    // 6. Generar recomendaciones
    console.log('\n📋 6. Generando recomendaciones...');
    
    const recommendations = [
      {
        title: 'Implementar Plan EMPRESARIAL con Llamadas IA',
        description: 'El plan EMPRESARIAL debe incluir contestación automática de llamadas con IA',
        implementation: [
          'Integrar Twilio para recepción de llamadas',
          'Implementar Text-to-Speech para respuestas de audio',
          'Crear flujo de IA para procesamiento de llamadas',
          'Agregar transcripción en tiempo real',
          'Implementar desvío inteligente'
        ],
        priority: 'ALTA',
        estimatedCost: '$50-100/mes en APIs externas',
        timeline: '2-3 semanas'
      },
      
      {
        title: 'Crear Plan ULTIMATE para Corporaciones',
        description: 'Plan premium con capacidades de centro de contacto completo',
        implementation: [
          'IVR inteligente con IA',
          'Predictive dialer',
          'Análisis de sentimiento en tiempo real',
          'Integración con sistemas ERP',
          'Compliance y regulaciones'
        ],
        priority: 'MEDIA',
        estimatedCost: '$200-300/mes en APIs externas',
        timeline: '4-6 semanas'
      },
      
      {
        title: 'Actualizar Plan PREMIUM con Llamadas Básicas',
        description: 'El plan PREMIUM debe incluir llamadas básicas sin IA',
        implementation: [
          'Recepción de llamadas básica',
          'Desvío a bot simple',
          'Grabación de llamadas',
          'Transcripción básica'
        ],
        priority: 'ALTA',
        estimatedCost: '$20-30/mes en APIs externas',
        timeline: '1-2 semanas'
      }
    ];

    investigation.recommendations = recommendations;

    console.log('✅ Recomendaciones generadas:');
    recommendations.forEach((rec, index) => {
      console.log(`\n${index + 1}. 📋 ${rec.title}:`);
      console.log(`   🎯 Prioridad: ${rec.priority}`);
      console.log(`   💰 Costo estimado: ${rec.estimatedCost}`);
      console.log(`   ⏱️ Timeline: ${rec.timeline}`);
      console.log(`   🔧 Implementación: ${rec.implementation.length} pasos`);
    });

    // 7. Resumen final
    console.log('\n🎯 RESUMEN FINAL - PLANES EMPRESARIALES');
    
    console.log('\n✅ PLANES ACTUALES ENCONTRADOS:');
    Object.entries(investigation.currentPlanTypes).forEach(([plan, count]) => {
      console.log(`   📋 ${plan}: ${count} negocios`);
    });
    
    console.log('\n📞 CAPACIDADES DE LLAMADAS:');
    console.log(`   📡 Servicios de telefonía: ${investigation.callFeatures.servicesFound.length}`);
    console.log(`   🎵 Audio en llamadas: ${callAudioCapability.canRespondWithAudio ? '✅' : '❌'}`);
    console.log(`   🔧 Implementación necesaria: ${callAudioCapability.implementationNeeded.length} componentes`);
    
    console.log('\n🎵 CAPACIDADES DE AUDIO:');
    console.log(`   🗣️ Text-to-Speech: ${investigation.audioFeatures.textToSpeech ? '✅' : '❌'}`);
    console.log(`   🎤 Speech-to-Text: ${investigation.audioFeatures.speechToText ? '✅' : '❌'}`);
    console.log(`   📹 Grabación: ${investigation.audioFeatures.callRecording ? '✅' : '❌'}`);
    
    console.log('\n💡 PLANES EMPRESARIALES RECOMENDADOS:');
    console.log('   📋 BÁSICO: $0 - Para empezar');
    console.log('   📋 ESTÁNDAR: $29/mes - Para crecimiento');
    console.log('   📋 PREMIUM: $99/mes - Para establecidos');
    console.log('   📋 EMPRESARIAL: $299/mes - Para grandes empresas');
    console.log('   📋 ULTIMATE: $999/mes - Para corporaciones');
    
    console.log('\n🎯 VEREDICTO FINAL:');
    
    if (callAudioCapability.canRespondWithAudio) {
      console.log('✅ SISTEMA LISTO PARA LLAMADAS CON AUDIO');
      console.log('🎉 El bot ya puede contestar llamadas y responder con audio');
      console.log('💡 Se puede activar en planes EMPRESARIAL y ULTIMATE');
    } else {
      console.log('⚠️ SISTEMA NECESITA IMPLEMENTACIÓN PARA LLAMADAS CON AUDIO');
      console.log('🔧 Se requiere implementar:');
      callAudioCapability.implementationNeeded.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item}`);
      });
      console.log('💡 Una vez implementado, se puede ofrecer en planes EMPRESARIAL+');
    }

    return investigation;

  } catch (error) {
    console.error('❌ Error en investigación de planes empresariales:', error.message);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

investigateEnterprisePlans();

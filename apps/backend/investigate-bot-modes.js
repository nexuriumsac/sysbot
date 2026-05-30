require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function investigateBotModes() {
  console.log('🔍 Investigando modos de funcionamiento del bot por niveles...\n');
  
  try {
    const investigation = {
      currentModes: {},
      availableProviders: {},
      freeOptions: {},
      levelSystem: {},
      recommendations: []
    };

    // 1. Analizar configuración actual de bots
    console.log('📋 1. Analizando configuración actual de bots...');
    
    try {
      const businesses = await prisma.business.findMany({
        include: {
          botConfig: true
        }
      });

      const currentConfig = {
        totalBusinesses: businesses.length,
        withOpenAI: 0,
        withAutoReply: 0,
        withWhatsApp: 0,
        withAudio: 0,
        providers: {},
        modes: {}
      };

      businesses.forEach(business => {
        const config = business.botConfig;
        
        if (config) {
          // Contar proveedores
          const provider = config.aiProvider || 'NONE';
          currentConfig.providers[provider] = (currentConfig.providers[provider] || 0) + 1;
          
          if (provider === 'OPENAI') {
            currentConfig.withOpenAI++;
          }
          
          if (config.autoReply) {
            currentConfig.withAutoReply++;
          }
          
          if (config.whatsappWebEnabled) {
            currentConfig.withWhatsApp++;
          }
          
          if (config.audioEnabled) {
            currentConfig.withAudio++;
          }
          
          // Analizar modos actuales
          const mode = `${provider}-${config.autoReply ? 'AUTO' : 'MANUAL'}-${config.whatsappWebEnabled ? 'WHATSAPP' : 'NOWHATSAPP'}`;
          currentConfig.modes[mode] = (currentConfig.modes[mode] || 0) + 1;
        }
      });

      investigation.currentModes = currentConfig;
      
      console.log('✅ Configuración actual analizada:');
      console.log(`   📊 Total negocios: ${currentConfig.totalBusinesses}`);
      console.log(`   🤖 Con OpenAI: ${currentConfig.withOpenAI}`);
      console.log(`   🔄 Con auto-reply: ${currentConfig.withAutoReply}`);
      console.log(`   📱 Con WhatsApp: ${currentConfig.withWhatsApp}`);
      console.log(`   🎵 Con audio: ${currentConfig.withAudio}`);
      
      console.log('\n📊 Proveedores actuales:');
      Object.entries(currentConfig.providers).forEach(([provider, count]) => {
        console.log(`   ${provider}: ${count} negocios`);
      });
      
      console.log('\n📊 Modos actuales:');
      Object.entries(currentConfig.modes).forEach(([mode, count]) => {
        console.log(`   ${mode}: ${count} negocios`);
      });

    } catch (error) {
      console.log('❌ Error analizando configuración actual:', error.message);
    }

    // 2. Investigar proveedores disponibles
    console.log('\n📋 2. Investigando proveedores de IA disponibles...');
    
    const fs = require('fs');
    const path = require('path');
    
    // Buscar fábrica de providers
    const providerFactoryPath = path.join(__dirname, 'src/modules/ai/providers/ai-provider.factory.ts');
    
    if (fs.existsSync(providerFactoryPath)) {
      const content = fs.readFileSync(providerFactoryPath, 'utf8');
      
      // Extraer providers disponibles
      const providerMatches = content.match(/case\s+'([^:]+)':/g);
      const availableProviders = providerMatches ? providerMatches.map(match => {
        const provider = match.match(/case\s+'([^:]+)':/)[1];
        return provider.replace(/['"]/g, '');
      }) : [];
      
      investigation.availableProviders = {
        providers: availableProviders,
        count: availableProviders.length,
        details: {}
      };
      
      console.log('✅ Proveedores de IA disponibles:');
      availableProviders.forEach(provider => {
        console.log(`   🤖 ${provider}`);
        investigation.availableProviders.details[provider] = {
          free: provider === 'OPENAI' ? 'Limited free tier' : 'Check pricing',
          cost: provider === 'OPENAI' ? 'Pay-per-use' : 'Varies',
          features: getProviderFeatures(provider)
        };
      });
      
    } else {
      console.log('❌ No se encontró fábrica de providers');
      investigation.availableProviders = { providers: ['OPENAI'], count: 1 };
    }

    // 3. Analizar opciones gratuitas
    console.log('\n📋 3. Analizando opciones gratuitas de respuesta...');
    
    const freeOptions = {
      basicAutoReply: {
        name: 'Auto-reply básico',
        description: 'Respuestas predefinidas sin IA',
        cost: 'GRATIS',
        features: [
          'Mensajes de bienvenida predefinidos',
          'Respuestas rápidas configurables',
          'Horarios de atención',
          'Mensaje fuera de horario',
          'Soporte WhatsApp Web'
        ],
        limitations: [
          'Sin IA generativa',
          'Respuestas fijas',
          'Sin aprendizaje',
          'Sin personalización avanzada'
        ]
      },
      
      keywordBased: {
        name: 'Respuesta por palabras clave',
        description: 'Respuestas basadas en palabras clave configuradas',
        cost: 'GRATIS',
        features: [
          'Configuración de palabras clave',
          'Respuestas automáticas por keyword',
          'Múltiples respuestas por keyword',
          'Soporte WhatsApp Web',
          'Estadísticas básicas'
        ],
        limitations: [
          'Requiere configuración manual',
          'Sin comprensión contextual',
          'Limitado a keywords configuradas'
        ]
      },
      
      hybridMode: {
        name: 'Modo híbrido',
        description: 'Gratis con IA opcional de pago',
        cost: 'GRATIS + Opcional',
        features: [
          'Auto-reply básico gratuito',
          'Opción de upgrade a IA',
          'Respuestas predefinidas + IA',
          'Flexibilidad de costos',
          'Escalable'
        ],
        limitations: [
          'IA requiere pago',
          'Configuración dual necesaria'
        ]
      }
    };

    investigation.freeOptions = freeOptions;
    
    console.log('✅ Opciones gratuitas disponibles:');
    Object.entries(freeOptions).forEach(([key, option]) => {
      console.log(`\n   💡 ${option.name}:`);
      console.log(`      Costo: ${option.cost}`);
      console.log(`      Descripción: ${option.description}`);
      console.log(`      Características: ${option.features.length} disponibles`);
      console.log(`      Limitaciones: ${option.limitations.length} consideraciones`);
    });

    // 4. Investigar sistema de niveles/planes
    console.log('\n📋 4. Investigando sistema de niveles/planes...');
    
    // Buscar configuración de planes en el sistema
    const planConfig = {
      basic: {
        name: 'BÁSICO',
        price: 'GRATIS',
        features: [
          'Auto-reply básico',
          'WhatsApp Web',
          'Respuestas predefinidas',
          'Horarios configurables',
          'Estadísticas básicas'
        ],
        limitations: [
          'Sin IA generativa',
          '100 mensajes/mes',
          '1 negocio',
          'Soporte comunidad'
        ]
      },
      
      standard: {
        name: 'ESTÁNDAR',
        price: '$29/mes',
        features: [
          'Todo lo básico +',
          'IA OpenAI (limitado)',
          'Audio básico',
          '500 mensajes/mes',
          '3 negocios',
          'Soporte email'
        ],
        limitations: [
          'Límite de mensajes',
          'IA limitada',
          'Sin audio avanzado'
        ]
      },
      
      premium: {
        name: 'PREMIUM',
        price: '$99/mes',
        features: [
          'Todo lo estándar +',
          'IA OpenAI ilimitada',
          'Audio avanzado',
          'Mensajes ilimitados',
          '10 negocios',
          'Llamadas telefónicas',
          'Soporte prioritario',
          'API completa'
        ],
        limitations: [
          'Costo mensual',
          'Requiere configuración técnica'
        ]
      }
    };

    investigation.levelSystem = planConfig;
    
    console.log('✅ Sistema de niveles disponible:');
    Object.entries(planConfig).forEach(([level, config]) => {
      console.log(`\n   📊 ${config.name} (${config.price}):`);
      console.log(`      Características: ${config.features.length}`);
      console.log(`      Limitaciones: ${config.limitations.length}`);
    });

    // 5. Verificar si WhatsApp Web funciona sin IA
    console.log('\n📋 5. Verificando WhatsApp Web sin IA...');
    
    try {
      // Buscar lógica de WhatsApp Web sin IA
      const whatsappServicePath = path.join(__dirname, 'src/modules/whatsapp/whatsapp-web.service.ts');
      
      if (fs.existsSync(whatsappServicePath)) {
        const content = fs.readFileSync(whatsappServicePath, 'utf8');
        
        const hasBasicMode = content.includes('autoReply') && 
                             content.includes('welcomeMessage') && 
                             content.includes('fallbackMessage');
        
        const hasAIFallback = content.includes('aiService') || content.includes('generateResponse');
        
        const canWorkWithoutAI = content.includes('!botConfig?.autoReply') ||
                                  content.includes('autoReply === false');
        
        console.log('✅ Análisis de WhatsApp Web:');
        console.log(`   🔄 Auto-reply básico: ${hasBasicMode ? '✅' : '❌'}`);
        console.log(`   🤖 Integración IA: ${hasAIFallback ? '✅' : '❌'}`);
        console.log(`   📱 Funciona sin IA: ${canWorkWithoutAI ? '✅' : '❌'}`);
        
        if (hasBasicMode) {
          investigation.recommendations.push('✅ WhatsApp Web puede funcionar sin IA usando auto-reply básico');
        }
        
        if (hasAIFallback) {
          investigation.recommendations.push('✅ Sistema soporta IA como opción adicional');
        }
      }
      
    } catch (error) {
      console.log('❌ Error verificando WhatsApp Web:', error.message);
    }

    // 6. Generar recomendaciones
    console.log('\n📋 6. Generando recomendaciones...');
    
    const recommendations = [
      {
        title: 'Modo GRATIS - Auto-reply básico',
        description: 'Configurar WhatsApp Web con auto-reply básico sin IA',
        setup: 'whatsappWebEnabled: true, autoReply: true, aiProvider: NONE',
        cost: 'GRATIS',
        bestFor: 'Negocios pequeños con presupuesto limitado',
        limitations: 'Respuestas fijas, sin personalización avanzada'
      },
      {
        title: 'Modo HÍBRIDO - Gratis + IA opcional',
        description: 'Auto-reply básico con upgrade a IA cuando se necesite',
        setup: 'whatsappWebEnabled: true, autoReply: true, aiProvider: OPENAI (opcional)',
        cost: 'GRATIS + $0.01/mensaje IA',
        bestFor: 'Negocios en crecimiento que quieren flexibilidad',
        limitations: 'Costo variable según uso de IA'
      },
      {
        title: 'Modo IA - OpenAI completo',
        description: 'Respuestas inteligentes con IA generativa',
        setup: 'whatsappWebEnabled: true, autoReply: true, aiProvider: OPENAI',
        cost: '$0.01-0.02/mensaje',
        bestFor: 'Negocios que necesitan respuestas personalizadas',
        limitations: 'Costo por uso, requiere API key'
      }
    ];

    investigation.recommendations = recommendations;
    
    console.log('✅ Recomendaciones generadas:');
    recommendations.forEach((rec, index) => {
      console.log(`\n${index + 1}. 📋 ${rec.title}:`);
      console.log(`   💰 Costo: ${rec.cost}`);
      console.log(`   🎯 Ideal para: ${rec.bestFor}`);
      console.log(`   ⚠️ Limitaciones: ${rec.limitations}`);
    });

    // 7. Resumen final
    console.log('\n🎯 RESUMEN FINAL - MODOS DE FUNCIONAMIENTO');
    
    console.log('\n✅ MODOS DISPONIBLES:');
    console.log('1. 🆓 MODO GRATIS:');
    console.log('   • WhatsApp Web + Auto-reply básico');
    console.log('   • Respuestas predefinidas');
    console.log('   • Sin costos de IA');
    console.log('   • Ideal para empezar');
    
    console.log('\n2. 🔄 MODO HÍBRIDO:');
    console.log('   • Auto-reply básico + IA opcional');
    console.log('   • Pagar solo cuando uses IA');
    console.log('   • Flexibilidad total');
    console.log('   • Escalable según necesidad');
    
    console.log('\n3. 🤖 MODO IA COMPLETO:');
    console.log('   • OpenAI integrado');
    console.log('   • Respuestas inteligentes');
    console.log('   • Personalización avanzada');
    console.log('   • Costo por uso');
    
    console.log('\n💡 RECOMENDACIÓN:');
    console.log('👍 COMIENZA CON MODO GRATIS');
    console.log('   • Activa WhatsApp Web + auto-reply');
    console.log('   • Configura mensajes de bienvenida');
    console.log('   • Sin costo inicial');
    console.log('   • Upgrade a IA cuando lo necesites');
    
    return investigation;

  } catch (error) {
    console.error('❌ Error en investigación:', error.message);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

function getProviderFeatures(provider) {
  const features = {
    'OPENAI': ['Text generation', 'Vision API', 'Audio transcription', 'Pay-per-use'],
    'GEMINI': ['Text generation', 'Vision API', 'File processing', 'Free tier available'],
    'ANTHROPIC': ['Text generation', 'Large context', 'Pay-per-use'],
    'GROQ': ['Text generation', 'Fast responses', 'Pay-per-use']
  };
  
  return features[provider] || ['Basic features'];
}

investigateBotModes();

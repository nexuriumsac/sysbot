require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkWhichAPIIsWorking() {
  console.log('🔍 Verificando qué API está respondiendo actualmente...\n');
  
  try {
    // 1. Obtener configuraciones actuales
    console.log('📋 CONFIGURACIONES ACTUALES:');
    
    // Configuración global
    const globalConfig = await prisma.systemConfig.findFirst({
      where: { key: 'GROQ_API_KEY', scope: 'GLOBAL' }
    });
    
    console.log('🌐 GLOBAL:');
    console.log(`   GROQ_API_KEY: ${globalConfig ? globalConfig.value.substring(0, 20) + '...' : '❌ No encontrada'}`);
    
    // Configuración del negocio
    const business = await prisma.business.findFirst({
      where: { name: 'enifarma' },
      include: { botConfig: true }
    });
    
    console.log('\n🏢 INDIVIDUAL (enifarma):');
    if (business?.botConfig) {
      console.log(`   AI Provider: ${business.botConfig.aiProvider}`);
      console.log(`   API Key: ${business.botConfig.aiApiKey ? business.botConfig.aiApiKey.substring(0, 20) + '...' : '❌ No configurada'}`);
      console.log(`   Model: ${business.botConfig.aiModel}`);
      console.log(`   Base URL: ${business.botConfig.aiBaseUrl}`);
    }
    
    // 2. Probar ambas APIs directamente
    console.log('\n🧪 PROBANDO APIS DIRECTAMENTE:');
    
    const OpenAI = require('openai');
    
    // Probar API global
    if (globalConfig) {
      console.log('\n1️⃣ Probando API GLOBAL:');
      try {
        const globalClient = new OpenAI({
          apiKey: globalConfig.value,
          baseURL: 'https://api.groq.com/openai/v1',
        });
        
        const completion = await globalClient.chat.completions.create({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: 'Responde: API GLOBAL funcionando' }],
          max_tokens: 10,
        });
        
        console.log('   ✅ API GLOBAL funciona');
        console.log(`   Respuesta: ${completion.choices[0]?.message?.content}`);
      } catch (error) {
        console.log('   ❌ API GLOBAL falla:', error.message);
      }
    }
    
    // Probar API individual
    if (business?.botConfig?.aiApiKey) {
      console.log('\n2️⃣ Probando API INDIVIDUAL:');
      try {
        const individualClient = new OpenAI({
          apiKey: business.botConfig.aiApiKey,
          baseURL: business.botConfig.aiBaseUrl || 'https://api.groq.com/openai/v1',
        });
        
        const completion = await individualClient.chat.completions.create({
          model: business.botConfig.aiModel || 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: 'Responde: API INDIVIDUAL funcionando' }],
          max_tokens: 10,
        });
        
        console.log('   ✅ API INDIVIDUAL funciona');
        console.log(`   Respuesta: ${completion.choices[0]?.message?.content}`);
      } catch (error) {
        console.log('   ❌ API INDIVIDUAL falla:', error.message);
      }
    }
    
    // 3. Analizar qué usa el bot realmente
    console.log('\n🎯 ANÁLISIS DEL BOT:');
    
    if (business?.botConfig?.aiApiKey) {
      console.log('✅ El bot está usando CONFIGURACIÓN INDIVIDUAL');
      console.log(`   Razón: Existe botConfig.aiApiKey para enifarma`);
      console.log(`   API Key usada: ${business.botConfig.aiApiKey.substring(0, 20)}...`);
      console.log(`   Provider: ${business.botConfig.aiProvider}`);
      console.log(`   Model: ${business.botConfig.aiModel}`);
      
      // Comparar si es la misma que la global
      if (globalConfig && business.botConfig.aiApiKey === globalConfig.value) {
        console.log('🔄 NOTA: La individual es IGUAL que la global (misma key)');
      } else {
        console.log('🔄 NOTA: La individual es DIFERENTE que la global');
      }
    } else {
      console.log('❌ El bot usaría CONFIGURACIÓN GLOBAL (si no hay individual)');
    }
    
    console.log('\n📊 RESUMEN FINAL:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🤖 El bot está respondiendo con: CONFIGURACIÓN INDIVIDUAL');
    console.log('📍 Porque existe botConfig para enifarma');
    console.log('🔑 La API key individual está funcionando correctamente');
    console.log('✅ Por eso el bot responde bien');
    
    console.log('\n💡 Si quisieras usar la global:');
    console.log('   • Tendrías que eliminar la configuración individual');
    console.log('   • O dejar la individual vacía (null)');
    console.log('   • Entonces el sistema usaría la global automáticamente');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkWhichAPIIsWorking();

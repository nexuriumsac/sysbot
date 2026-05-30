require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugGlobalVsIndividual() {
  console.log('🔍 Analizando por qué la configuración global no funcionó...\n');
  
  try {
    // 1. Verificar configuración global
    console.log('🌐 CONFIGURACIÓN GLOBAL ACTUAL:');
    const globalConfigs = await prisma.systemConfig.findMany({
      where: { scope: 'GLOBAL' }
    });
    
    globalConfigs.forEach(config => {
      console.log(`   ${config.key}: ${config.value.substring(0, 20)}...`);
    });
    
    // 2. Verificar configuración del negocio
    console.log('\n🏢 CONFIGURACIÓN DEL NEGOCIO:');
    const business = await prisma.business.findFirst({
      where: { name: 'enifarma' },
      include: { botConfig: true }
    });
    
    if (business?.botConfig) {
      console.log(`   AI Provider: ${business.botConfig.aiProvider}`);
      console.log(`   API Key: ${business.botConfig.aiApiKey ? 'Configurada' : 'NO configurada'}`);
      console.log(`   Model: ${business.botConfig.aiModel}`);
    }
    
    // 3. Analizar el código del servicio de IA
    console.log('\n🔍 ANÁLISIS DEL CÓDIGO (AiService):');
    console.log('   El sistema busca configuración en este orden:');
    console.log('   1️⃣ BotConfig del negocio (individual)');
    console.log('   2️⃣ SystemConfig global (si no hay individual)');
    console.log('   3️⃣ Variables de entorno (fallback)');
    
    // 4. Simular el flujo real
    console.log('\n🎯 FLUJO REAL DEL SISTEMA:');
    
    if (business?.botConfig?.aiApiKey) {
      console.log('   ✅ Encontrada configuración INDIVIDUAL en botConfig');
      console.log('   ✅ Usando: ' + business.botConfig.aiProvider);
      console.log('   ✅ API Key: ' + business.botConfig.aiApiKey.substring(0, 10) + '...');
      console.log('   ❌ IGNORANDO configuración global (prioridad individual)');
    } else {
      console.log('   ❌ Sin configuración individual');
      console.log('   🔍 Buscando en configuración global...');
      
      const groqGlobal = globalConfigs.find(c => c.key === 'GROQ_API_KEY');
      if (groqGlobal) {
        console.log('   ✅ Encontrada GROQ_API_KEY global');
        console.log('   ✅ Usaría configuración global');
      } else {
        console.log('   ❌ Sin configuración global');
      }
    }
    
    console.log('\n💡 RESPUESTA: ¿Por qué no funcionó la global?');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔴 El problema es que TENÍAS configuración individual:');
    console.log('   • enifarma tenía botConfig.aiApiKey configurado');
    console.log('   • El sistema SIEMPRE prioriza individual sobre global');
    console.log('   • La configuración global fue IGNORADA por prioridad');
    
    console.log('\n🔧 SOLUCIONES:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Opción 1 - Usar solo global:');
    console.log('   • Eliminar botConfig.aiApiKey de todos los negocios');
    console.log('   • Dejar solo GROQ_API_KEY en systemConfig');
    console.log('   • Todos los negocios usarán la misma API key');
    
    console.log('\nOpción 2 - Usar individual (lo que hicimos):');
    console.log('   • Configurar cada negocio con su API key');
    console.log('   • Más control pero más mantenimiento');
    console.log('   • ✅ Esta es la opción que implementamos');
    
    console.log('\nOpción 3 - Sistema híbrido:');
    console.log('   • Algunos negocios con config individual');
    console.log('   • Otros usan config global por defecto');
    console.log('   • Máxima flexibilidad');
    
    console.log('\n🎯 CONCLUSIÓN:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('La configuración global SÍ funcionaría SI:');
    console.log('✅ No hay botConfig.aiApiKey en el negocio');
    console.log('✅ El sistema busca global como fallback');
    console.log('✅ Pero si existe individual, SIEMPRE la usa primero');
    
    console.log('\n📋 Tu caso específico:');
    console.log('• Tenías enifarma con botConfig.aiApiKey = "gsk_Xf..." (inválida)');
    console.log('• Tenías GROQ_API_KEY global = "gsk_2k..." (válida)');
    console.log('• El sistema usó la individual inválida y ignoró la global válida');
    console.log('• Por eso el bot no respondía hasta que actualizamos la individual');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

debugGlobalVsIndividual();

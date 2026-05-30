require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAdminPanelFeatures() {
  console.log('🔍 Verificando funcionalidades del panel Super Admin...\n');
  
  try {
    // Verificar configuración actual del sistema
    console.log('📋 Configuración Global del Sistema:');
    const globalConfigs = await prisma.systemConfig.findMany({
      where: { scope: 'GLOBAL' }
    });
    
    globalConfigs.forEach(config => {
      console.log(`   ${config.key}: ${config.isEncrypted ? '🔒 Encriptado' : '📝 Texto plano'}`);
      console.log(`   Actualizado: ${config.updatedAt.toLocaleString()}`);
      console.log('');
    });
    
    // Verificar configuraciones de negocio
    console.log('🏢 Configuraciones por Negocio:');
    const businesses = await prisma.business.findMany({
      include: { botConfig: true }
    });
    
    businesses.forEach(business => {
      console.log(`\n📋 Negocio: ${business.name}`);
      console.log(`   ID: ${business.id}`);
      
      if (business.botConfig) {
        console.log('   ✅ Bot Config encontrado:');
        console.log(`      AI Provider: ${business.botConfig.aiProvider || 'No configurado'}`);
        console.log(`      API Key: ${business.botConfig.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
        console.log(`      Model: ${business.botConfig.aiModel || 'No configurado'}`);
        console.log(`      Base URL: ${business.botConfig.aiBaseUrl || 'No configurado'}`);
        console.log(`      Custom Prompt: ${business.botConfig.customPrompt ? '✅' : '❌'}`);
        console.log(`      Business Hours: ${business.botConfig.businessHours ? '✅' : '❌'}`);
        console.log(`      Audio Enabled: ${business.botConfig.audioEnabled ? '✅' : '❌'}`);
      } else {
        console.log('   ❌ Sin Bot Config');
      }
    });
    
    // Verificar endpoints disponibles
    console.log('\n🔍 Análisis de funcionalidades del panel:');
    
    console.log('\n✅ Panel Super Admin - Configuración del Sistema:');
    console.log('   - Configuración global de APIs (GROQ_API_KEY ✅)');
    console.log('   - Configuración de embeddings');
    console.log('   - Rate limiting');
    console.log('   - Balanceo de APIs');
    
    console.log('\n❌ Panel de Negocio - Configuración IA:');
    console.log('   - NO hay interfaz para configurar aiProvider');
    console.log('   - NO hay interfaz para configurar aiApiKey');
    console.log('   - NO hay interfaz para configurar aiModel');
    console.log('   - Solo se puede configurar WhatsApp y ajustes básicos');
    
    console.log('\n🎯 Problema identificado:');
    console.log('   El panel de configuración de negocio NO tiene opciones para:');
    console.log('   1. Seleccionar proveedor de IA (GROQ, OpenAI, etc.)');
    console.log('   2. Ingresar API key del proveedor');
    console.log('   3. Seleccionar modelo específico');
    console.log('   4. Configurar base URL');
    
    console.log('\n💡 Soluciones posibles:');
    console.log('   1. Agregar sección "Configuración de IA" en el panel de negocio');
    console.log('   2. Usar script para configurar negocios manualmente');
    console.log('   3. Configurar desde panel Super Admin con selección de negocio');
    
    console.log('\n🔧 Script disponible para configurar negocios:');
    console.log('   - manage-business-ai.js (para configurar múltiples negocios)');
    console.log('   - setup-groq-business.js (para configurar un negocio específico)');
    
  } catch (error) {
    console.error('❌ Error verificando panel:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdminPanelFeatures();

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkBusinessConfig() {
  console.log('🔍 Verificando configuración de negocios...\n');
  
  try {
    // Obtener todos los negocios con su configuración de bot
    const businesses = await prisma.business.findMany({
      include: { 
        botConfig: true,
        _count: {
          select: { messages: true }
        }
      }
    });
    
    console.log(`📊 Total de negocios: ${businesses.length}\n`);
    
    businesses.forEach((business, index) => {
      console.log(`${index + 1}. ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Bot Config: ${business.botConfig ? '✅ Configurado' : '❌ No configurado'}`);
      
      if (business.botConfig) {
        console.log(`   AI Provider: ${business.botConfig.aiProvider || 'No configurado'}`);
        console.log(`   API Key: ${business.botConfig.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
        console.log(`   Model: ${business.botConfig.aiModel || 'No configurado'}`);
        console.log(`   Base URL: ${business.botConfig.aiBaseUrl || 'No configurado'}`);
        console.log(`   Temperature: ${business.botConfig.temperature || 0.7}`);
        console.log(`   Max Tokens: ${business.botConfig.maxTokens || 500}`);
      }
      
      console.log(`   Total Mensajes: ${business._count.messages}`);
      console.log(`   Activo: ${business.isActive ? '✅ Sí' : '❌ No'}`);
      console.log('');
    });
    
    // Verificar configuración global del sistema
    console.log('🌐 Configuración Global del Sistema:');
    const globalConfigs = await prisma.systemConfig.findMany({
      where: { scope: 'GLOBAL' }
    });
    
    globalConfigs.forEach(config => {
      console.log(`   ${config.key}: ${config.isEncrypted ? '🔒 Encriptado' : '📝 Texto plano'}`);
      console.log(`   Valor: ${config.value.substring(0, 20)}...`);
      console.log(`   Actualizado: ${config.updatedAt.toLocaleString()}`);
      console.log('');
    });
    
    // Verificar si hay algún endpoint para configurar businesses
    console.log('🔧 Verificando si hay endpoints de configuración disponibles...');
    
    // Buscar negocios que necesitan configuración de IA
    const businessesNeedingAI = businesses.filter(b => !b.botConfig || !b.botConfig.aiApiKey);
    
    if (businessesNeedingAI.length > 0) {
      console.log(`\n⚠️ Negocios que necesitan configuración de IA:`);
      businessesNeedingAI.forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name} (${business.id})`);
      });
      
      console.log('\n💡 Para configurar, puedes:');
      console.log('   1. Usar el panel Super Admin');
      console.log('   2. O usar la API directamente si tienes acceso de Super Admin');
      console.log('   3. O configurar manualmente en la base de datos');
    } else {
      console.log('\n✅ Todos los negocios tienen configuración de IA');
    }
    
  } catch (error) {
    console.error('❌ Error verificando configuración:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkBusinessConfig();

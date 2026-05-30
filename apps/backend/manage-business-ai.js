require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function manageBusinessAI() {
  console.log('🔧 Gestión de IA para Negocios\n');
  
  try {
    // Obtener todos los negocios
    const businesses = await prisma.business.findMany({
      include: { botConfig: true }
    });
    
    if (businesses.length === 0) {
      console.log('❌ No hay negocios registrados');
      return;
    }
    
    console.log('📋 Negocios disponibles:\n');
    
    businesses.forEach((business, index) => {
      console.log(`${index + 1}. ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Bot Config: ${business.botConfig ? '✅' : '❌'}`);
      
      if (business.botConfig) {
        console.log(`   Provider: ${business.botConfig.aiProvider || 'No configurado'}`);
        console.log(`   API Key: ${business.botConfig.aiApiKey ? '✅' : '❌'}`);
        console.log(`   Model: ${business.botConfig.aiModel || 'No configurado'}`);
      }
      console.log('');
    });
    
    console.log('💡 Opciones disponibles:');
    console.log('1. Configurar negocio específico con Groq');
    console.log('2. Configurar negocio específico con OpenAI');
    console.log('3. Configurar todos los negocios sin API key');
    console.log('4. Desactivar IA de un negocio');
    console.log('5. Ver detalles de configuración');
    console.log('');
    
    // Función para configurar Groq para un negocio
    async function configureGroqForBusiness(businessId, businessName) {
      const groqApiKey = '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';
      const groqModel = 'llama-3.1-8b-instant';
      const groqBaseUrl = 'https://api.groq.com/openai/v1';
      
      console.log(`🎯 Configurando Groq para: ${businessName}`);
      
      if (business.botConfig) {
        await prisma.botConfig.update({
          where: { businessId },
          data: {
            aiProvider: 'GROQ',
            aiApiKey: groqApiKey,
            aiModel: groqModel,
            aiBaseUrl: groqBaseUrl,
            temperature: 0.7,
            maxTokens: 500,
            updatedAt: new Date()
          }
        });
      } else {
        await prisma.botConfig.create({
          data: {
            businessId,
            aiProvider: 'GROQ',
            aiApiKey: groqApiKey,
            aiModel: groqModel,
            aiBaseUrl: groqBaseUrl,
            temperature: 0.7,
            maxTokens: 500,
            isActive: true
          }
        });
      }
      
      console.log('✅ Configuración completada con Groq');
    }
    
    // Función para configurar OpenAI para un negocio
    async function configureOpenAIForBusiness(businessId, businessName) {
      const openaiApiKey = process.env.OPENAI_API_KEY;
      
      if (!openaiApiKey || openaiApiKey.includes('xxxxxxxxxxx')) {
        console.log('❌ API Key de OpenAI no configurada en .env');
        return;
      }
      
      console.log(`🎯 Configurando OpenAI para: ${businessName}`);
      
      if (business.botConfig) {
        await prisma.botConfig.update({
          where: { businessId },
          data: {
            aiProvider: 'OPENAI',
            aiApiKey: openaiApiKey,
            aiModel: 'gpt-4o-mini',
            temperature: 0.7,
            maxTokens: 500,
            updatedAt: new Date()
          }
        });
      } else {
        await prisma.botConfig.create({
          data: {
            businessId,
            aiProvider: 'OPENAI',
            aiApiKey: openaiApiKey,
            aiModel: 'gpt-4o-mini',
            temperature: 0.7,
            maxTokens: 500,
            isActive: true
          }
        });
      }
      
      console.log('✅ Configuración completada con OpenAI');
    }
    
    // Ejemplo: Configurar enifarma con Groq (ya está hecho)
    console.log('✅ enifarma ya está configurado con Groq');
    
    // Si hay más negocios, ofrecer opciones
    const otherBusinesses = businesses.filter(b => b.id !== 'efeb2f26-7ffe-4cd7-90c6-2ca53152a6d2');
    
    if (otherBusinesses.length > 0) {
      console.log('\n📋 Otros negocios disponibles para configurar:');
      otherBusinesses.forEach((business, index) => {
        console.log(`${index + 1}. ${business.name} (${business.id})`);
      });
      
      console.log('\n💡 Para configurar otro negocio, puedes:');
      console.log('1. Usar el panel Super Admin');
      console.log('2. Modificar este script para el negocio específico');
      console.log('3. Crear una nueva configuración manualmente');
    }
    
    // Verificar configuración final
    console.log('\n🔍 Verificando configuración final...');
    const finalConfig = await prisma.business.findMany({
      include: { botConfig: true },
      where: { botConfig: { aiApiKey: { not: null } } }
    });
    
    console.log(`✅ Negocios con IA configurada: ${finalConfig.length}`);
    finalConfig.forEach(business => {
      console.log(`   - ${business.name}: ${business.botConfig.aiProvider}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

manageBusinessAI();

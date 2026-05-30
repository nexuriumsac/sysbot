require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function setupGroqForBusiness() {
  console.log('🔧 Configurando Groq para negocios...\n');
  
  try {
    // Obtener todos los negocios
    const businesses = await prisma.business.findMany({
      include: { botConfig: true }
    });
    
    if (businesses.length === 0) {
      console.log('❌ No hay negocios registrados');
      return;
    }
    
    console.log('📋 Negocios disponibles para configurar con Groq:\n');
    
    businesses.forEach((business, index) => {
      console.log(`${index + 1}. ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Bot Config: ${business.botConfig ? '✅ Ya existe' : '❌ No existe'}`);
      
      if (business.botConfig) {
        console.log(`   Provider actual: ${business.botConfig.aiProvider || 'No configurado'}`);
        console.log(`   API Key: ${business.botConfig.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
      }
      console.log('');
    });
    
    // Opción 1: Configurar un negocio específico
    console.log('💡 Opciones de configuración:');
    console.log('1. Configurar un negocio específico');
    console.log('2. Configurar todos los negocios sin API key');
    console.log('3. Configurar todos los negocios (sobrescribir)');
    console.log('4. Ver configuración actual');
    console.log('');
    
    // Para este script, vamos a configurar enifarma como ejemplo
    const targetBusinessId = 'efeb2f26-7ffe-4cd7-90c6-2ca53152a6d2'; // enifarma
    const groqApiKey = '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';
    const groqModel = 'llama-3.1-8b-instant';
    const groqBaseUrl = 'https://api.groq.com/openai/v1';
    
    const targetBusiness = businesses.find(b => b.id === targetBusinessId);
    
    if (!targetBusiness) {
      console.log('❌ Negocio no encontrado');
      return;
    }
    
    console.log(`🎯 Configurando Groq para: ${targetBusiness.name}`);
    
    // Actualizar o crear configuración del bot
    if (targetBusiness.botConfig) {
      // Actualizar configuración existente
      await prisma.botConfig.update({
        where: { businessId: targetBusinessId },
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
      console.log('✅ Configuración actualizada');
    } else {
      // Crear nueva configuración
      await prisma.botConfig.create({
        data: {
          businessId: targetBusinessId,
          aiProvider: 'GROQ',
          aiApiKey: groqApiKey,
          aiModel: groqModel,
          aiBaseUrl: groqBaseUrl,
          temperature: 0.7,
          maxTokens: 500,
          isActive: true
        }
      });
      console.log('✅ Configuración creada');
    }
    
    console.log('\n📋 Resumen de la configuración:');
    console.log(`   Negocio: ${targetBusiness.name}`);
    console.log(`   Provider: GROQ`);
    console.log(`   Model: ${groqModel}`);
    console.log(`   API Key: ${groqApiKey.substring(0, 10)}...`);
    console.log(`   Base URL: ${groqBaseUrl}`);
    
    // Probar la configuración
    console.log('\n🧪 Probando la configuración...');
    
    const OpenAI = require('openai');
    const client = new OpenAI({
      apiKey: groqApiKey,
      baseURL: groqBaseUrl,
    });
    
    try {
      const completion = await client.chat.completions.create({
        model: groqModel,
        messages: [{ role: 'user', content: 'Hola, ¿funcionas correctamente?' }],
        max_tokens: 20,
      });
      
      const response = completion.choices[0]?.message?.content;
      console.log('✅ Prueba de API exitosa:');
      console.log(`   Respuesta: ${response}`);
      
    } catch (error) {
      console.log('❌ Error en prueba de API:', error.message);
    }
    
    console.log('\n🎯 Configuración completada. El bot ahora debería responder con Groq.');
    console.log('💡 Para configurar otros negocios, repite este proceso o usa el panel Super Admin.');
    
  } catch (error) {
    console.error('❌ Error configurando negocio:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

setupGroqForBusiness();

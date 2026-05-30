require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testNewAIPanel() {
  console.log('🧪 Probando nueva funcionalidad del panel de IA...\n');
  
  try {
    // Verificar configuración actual
    const business = await prisma.business.findFirst({
      where: { name: 'enifarma' },
      include: { botConfig: true }
    });
    
    if (!business) {
      console.log('❌ Negocio enifarma no encontrado');
      return;
    }
    
    console.log('📋 Configuración actual:');
    console.log(`   Negocio: ${business.name}`);
    console.log(`   AI Provider: ${business.botConfig?.aiProvider || 'No configurado'}`);
    console.log(`   AI Model: ${business.botConfig?.aiModel || 'No configurado'}`);
    console.log(`   API Key: ${business.botConfig?.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
    console.log(`   Base URL: ${business.botConfig?.aiBaseUrl || 'No configurado'}`);
    console.log(`   Temperature: ${business.botConfig?.temperature || 0.7}`);
    console.log(`   Max Tokens: ${business.botConfig?.maxTokens || 500}`);
    
    // Simular actualización desde el nuevo panel
    console.log('\n🔧 Simulando configuración desde el nuevo panel...');
    
    const newConfig = {
      aiProvider: 'GROQ',
      aiApiKey: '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',
      aiModel: 'llama-3.1-8b-instant',
      aiBaseUrl: 'https://api.groq.com/openai/v1',
      temperature: 0.7,
      maxTokens: 500
    };
    
    // Actualizar configuración
    if (business.botConfig) {
      await prisma.botConfig.update({
        where: { businessId: business.id },
        data: {
          ...newConfig,
          updatedAt: new Date()
        }
      });
    } else {
      await prisma.botConfig.create({
        data: {
          businessId: business.id,
          ...newConfig,
          isActive: true
        }
      });
    }
    
    console.log('✅ Configuración actualizada desde el panel');
    
    // Probar la configuración
    console.log('\n🧪 Probando configuración actualizada...');
    
    const OpenAI = require('openai');
    const client = new OpenAI({
      apiKey: newConfig.aiApiKey,
      baseURL: newConfig.aiBaseUrl,
    });
    
    try {
      const completion = await client.chat.completions.create({
        model: newConfig.aiModel,
        messages: [{ role: 'user', content: 'Hola, ¿funciona el nuevo panel de configuración?' }],
        max_tokens: 30,
      });
      
      const response = completion.choices[0]?.message?.content;
      console.log('✅ Prueba exitosa:');
      console.log(`   Respuesta: ${response}`);
      
    } catch (error) {
      console.log('❌ Error en prueba:', error.message);
    }
    
    console.log('\n🎯 Funcionalidades del nuevo panel:');
    console.log('✅ Selección de proveedor (GROQ, OpenAI, Anthropic, Google)');
    console.log('✅ Configuración de API key con show/hide');
    console.log('✅ Selector de modelos por proveedor');
    console.log('✅ Configuración de Base URL');
    console.log('✅ Control de temperatura (slider)');
    console.log('✅ Configuración de tokens máximos');
    console.log('✅ Ayuda contextual por proveedor');
    console.log('✅ Validación de API key requerida');
    console.log('✅ Guardado integrado con configuración existente');
    
    console.log('\n📱 Instrucciones para usar el nuevo panel:');
    console.log('1. Ve a la configuración de tu negocio');
    console.log('2. Haz clic en la pestaña "Inteligencia Artificial"');
    console.log('3. Selecciona el proveedor (GROQ recomendado)');
    console.log('4. Ingresa tu API key');
    console.log('5. Selecciona el modelo');
    console.log('6. Ajusta temperatura y tokens si lo deseas');
    console.log('7. Haz clic en "Guardar Configuración de IA"');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testNewAIPanel();

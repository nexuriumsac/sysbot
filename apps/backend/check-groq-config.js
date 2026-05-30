require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkGroqConfig() {
  console.log('🔍 Verificando configuración de Groq en la base de datos...\n');
  
  try {
    // Buscar configuración de GROQ_API_KEY en systemConfig
    const groqConfig = await prisma.systemConfig.findFirst({
      where: { 
        key: 'GROQ_API_KEY',
        scope: 'GLOBAL'
      }
    });
    
    if (groqConfig) {
      console.log('✅ Configuración de GROQ_API_KEY encontrada en BD:');
      console.log(`   Valor: ${groqConfig.value.substring(0, 10)}...`);
      console.log(`   Actualizada: ${groqConfig.updatedAt}`);
      
      // Probar la API key desde la BD
      console.log('\n🧪 Probando API key desde la base de datos...');
      
      const OpenAI = require('openai');
      const client = new OpenAI({
        apiKey: groqConfig.value,
        baseURL: 'https://api.groq.com/openai/v1',
      });
      
      try {
        const completion = await client.chat.completions.create({
          model: 'llama-3.1-8b-instant',
          messages: [{ role: 'user', content: 'Hola, ¿funcionas correctamente?' }],
          max_tokens: 20,
        });
        
        const response = completion.choices[0]?.message?.content;
        console.log('✅ API key de la BD funciona correctamente');
        console.log(`   Respuesta: ${response}`);
        
      } catch (error) {
        console.log('❌ Error probando API key desde BD:', error.message);
      }
      
    } else {
      console.log('❌ No se encontró configuración GROQ_API_KEY en la base de datos');
      console.log('   Asegúrate de haber guardado la configuración en el panel Super Admin');
    }
    
    // Verificar también si hay configuración por negocio
    console.log('\n🔍 Verificando configuración por negocio...');
    const businessConfigs = await prisma.botConfig.findMany({
      where: {
        aiProvider: 'GROQ'
      },
      select: {
        businessId: true,
        aiApiKey: true,
        aiModel: true,
        business: {
          select: {
            name: true
          }
        }
      }
    });
    
    if (businessConfigs.length > 0) {
      console.log(`✅ Encontrados ${businessConfigs.length} negocios con Groq:`);
      businessConfigs.forEach((config, index) => {
        console.log(`   ${index + 1}. ${config.business.name}`);
        console.log(`      API Key: ${config.aiApiKey ? config.aiApiKey.substring(0, 10) + '...' : 'No configurada'}`);
        console.log(`      Modelo: ${config.aiModel || 'No configurado'}`);
      });
    } else {
      console.log('ℹ️ No hay negocios configurados con Groq individualmente');
      console.log('   Usando configuración global del sistema');
    }
    
  } catch (error) {
    console.error('❌ Error verificando configuración:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkGroqConfig();

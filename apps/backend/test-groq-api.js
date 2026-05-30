require('dotenv').config();

async function testGroqAPI() {
  console.log('🧪 Probando API de Groq configurada...');
  
  try {
    // Verificar si la API key está configurada
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey.includes('xxxxxxxxxxx')) {
      console.log('❌ API Key de Groq no configurada en .env');
      return;
    }
    
    console.log('✅ API Key encontrada:', apiKey.substring(0, 10) + '...');
    
    // Importar el servicio de IA para probar
    const { AiService } = require('./src/modules/ai/ai.service');
    const { PrismaService } = require('./src/modules/database/prisma.service');
    
    const prisma = new PrismaService();
    const aiService = new AiService(prisma);
    
    // Inicializar el servicio
    await aiService.onModuleInit();
    
    console.log('🔍 Probando generación de texto con Groq...');
    
    // Probar una consulta simple
    const testQuery = "¿Qué es SYST en una sola frase?";
    const response = await aiService.generateResponse(
      'test-business-id',
      'Test Business',
      'general',
      testQuery,
      []
    );
    
    console.log('✅ Respuesta de Groq:');
    console.log('   Mensaje:', response.message);
    console.log('   Confianza:', response.confidence);
    console.log('   Tiempo:', response.processingTime + 'ms');
    console.log('   Provider:', response.provider || 'Desconocido');
    
    // Probar RAG si hay chunks
    console.log('\n🔍 Probando RAG con Groq...');
    
    const ragResponse = await aiService.testRAGQuery(
      '91fb115b-5169-41c8-987e-f4ba1646ce42', // ID de enifarma
      'enifarma',
      'CLINIC',
      '¿Qué servicios ofrece la clínica?',
      3,
      true
    );
    
    console.log('✅ Respuesta RAG:');
    console.log('   Chunks encontrados:', ragResponse.chunks?.length || 0);
    console.log('   Tiempo:', ragResponse.processingTime + 'ms');
    console.log('   Provider:', ragResponse.provider || 'Desconocido');
    
    if (ragResponse.chunks && ragResponse.chunks.length > 0) {
      console.log('   Primer chunk:', ragResponse.chunks[0].content.substring(0, 100) + '...');
    }
    
  } catch (error) {
    console.error('❌ Error probando Groq:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testGroqAPI();

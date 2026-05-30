// Script para probar la nueva API key de Groq
const OpenAI = require('openai');

const apiKey = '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';
const baseURL = 'https://api.groq.com/openai/v1';
const model = 'llama-3.1-8b-instant';

const client = new OpenAI({
  apiKey,
  baseURL,
});

async function testGroq() {
  console.log('🧪 Probando NUEVA API Key de Groq...\n');
  console.log(`API Key: ${apiKey.substring(0, 10)}...`);
  console.log(`Base URL: ${baseURL}`);
  console.log(`Model: ${model}\n`);

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Hola, responde en español: ¿Qué es un bot?' }],
      max_tokens: 50,
    });

    const response = completion.choices[0]?.message?.content;
    
    if (response) {
      console.log('✅ ¡ÉXITO! La API key funciona correctamente.');
      console.log(`Respuesta: ${response}\n`);
      console.log('✅ Esta API key está lista para usar en el sistema.');
      return true;
    } else {
      console.log('❌ Error: No se recibió respuesta de la API.');
      return false;
    }
  } catch (error) {
    console.error('❌ Error al probar la API:', error.message);
    if (error.response) {
      console.error('Detalles:', JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

testGroq().then(success => {
  process.exit(success ? 0 : 1);
});

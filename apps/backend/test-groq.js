// Script de prueba para verificar que Groq funciona correctamente
const OpenAI = require('openai');

const apiKey = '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';
const baseURL = 'https://api.groq.com/openai/v1';
const model = 'llama-3.1-8b-instant';

const client = new OpenAI({
  apiKey,
  baseURL,
});

async function testGroq() {
  console.log('🧪 Probando conexión con Groq Cloud...\n');
  console.log(`API Key: ${apiKey.substring(0, 10)}...`);
  console.log(`Base URL: ${baseURL}`);
  console.log(`Model: ${model}\n`);

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 10,
    });

    const response = completion.choices[0]?.message?.content;
    
    if (response) {
      console.log('✅ ¡ÉXITO! La API key funciona correctamente.');
      console.log(`Respuesta: ${response}\n`);
      console.log('✅ El proveedor Groq está listo para usar en el sistema.');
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
















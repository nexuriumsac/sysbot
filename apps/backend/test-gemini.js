const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI('AIzaSyBQMraqA1LZzqlTzxAgdnzLmNU4EBfQWEw');

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent('Hola, ¿cómo estás?');
    const response = await result.response;
    const text = response.text();
    console.log('Respuesta de Gemini:', text);
    console.log('La API funciona bien.');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

test();

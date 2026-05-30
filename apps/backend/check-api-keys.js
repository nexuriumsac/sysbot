require('dotenv').config();

console.log('🔍 Verificación de API Keys configuradas:\n');

const apiKeys = {
  'OPENAI_API_KEY': process.env.OPENAI_API_KEY,
  'ANTHROPIC_API_KEY': process.env.ANTHROPIC_API_KEY,
  'GROQ_API_KEY': process.env.GROQ_API_KEY,
  'GOOGLE_AI_API_KEY': process.env.GOOGLE_AI_API_KEY,
  'HUGGINGFACE_API_KEY': process.env.HUGGINGFACE_API_KEY,
  'COHERE_API_KEY': process.env.COHERE_API_KEY
};

let configuredCount = 0;

Object.entries(apiKeys).forEach(([key, value]) => {
  const isConfigured = value && !value.includes('xxxxxxxxxxx');
  const status = isConfigured ? '✅ Configurada' : '❌ Sin configurar';
  const displayValue = isConfigured ? value.substring(0, 10) + '...' : value || 'No definida';
  
  console.log(`${key}:`);
  console.log(`   Estado: ${status}`);
  console.log(`   Valor: ${displayValue}`);
  console.log('');
  
  if (isConfigured) configuredCount++;
});

console.log(`📊 Resumen: ${configuredCount}/${Object.keys(apiKeys).length} APIs configuradas`);

if (configuredCount === 0) {
  console.log('\n⚠️  No hay APIs configuradas. El sistema usará solo respuestas locales.');
} else {
  console.log('\n✅ El sistema RAG funcionará con las APIs configuradas.');
}

console.log('\n🎯 Recomendación mínima:');
console.log('   - Configurar OPENAI_API_KEY para mejor rendimiento');
console.log('   - Configurar HUGGINGFACE_API_KEY como alternativa gratuita');

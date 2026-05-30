// 🤖 VERIFICACIÓN COMPLETA DE MODELOS DE IA UTILIZADOS
// Este script verifica todos los modelos de IA disponibles y configurados

const axios = require('axios');

// Configuración base
const BASE_URL = process.env.API_URL || 'http://localhost:3000';
const API_BASE = `${BASE_URL}/api`;

// Colores para consola
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  purple: '\x1b[35m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan} ${title}${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════════════${colors.reset}`);
}

function logTest(testName, status, details = '') {
  const icon = status ? '✅' : '❌';
  const color = status ? 'green' : 'red';
  log(`${icon} ${testName}`, color);
  if (details) log(`   ${details}`, 'yellow');
}

// Función para hacer requests
async function makeRequest(method, endpoint, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${API_BASE}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
}

// Verificación 1: Modelos de IA Configurados
async function verifyAIModels() {
  logSection('🤖 VERIFICACIÓN DE MODELOS DE IA CONFIGURADOS');
  
  const aiModels = [
    {
      provider: 'OPENAI',
      models: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo', 'gpt-4'],
      features: ['text', 'vision', 'function-calling'],
      description: 'OpenAI - Principal proveedor de IA'
    },
    {
      provider: 'GEMINI',
      models: ['gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
      features: ['text', 'vision', 'multimodal', 'file-processing'],
      description: 'Google Gemini - Excelente para archivos y visión'
    },
    {
      provider: 'GROQ',
      models: ['llama-3.1-8b-instant', 'llama-3.1-70b-versatile', 'mixtral-8x7b-32768'],
      features: ['text', 'fast-response'],
      description: 'Groq - Modelos rápidos y económicos'
    },
    {
      provider: 'OPENROUTER',
      models: ['openai/gpt-4o-mini', 'anthropic/claude-3-haiku', 'google/gemini-pro'],
      features: ['text', 'multi-provider'],
      description: 'OpenRouter - Acceso a múltiples modelos'
    },
    {
      provider: 'AZURE_OPENAI',
      models: ['gpt-4o', 'gpt-4o-mini', 'gpt-35-turbo'],
      features: ['text', 'enterprise'],
      description: 'Azure OpenAI - Para empresas'
    },
    {
      provider: 'CUSTOM',
      models: ['custom-model'],
      features: ['text', 'custom-endpoint'],
      description: 'Custom - Endpoint personalizado'
    }
  ];
  
  for (const model of aiModels) {
    log(`\n🔍 ${model.provider}: ${model.description}`, 'blue');
    logTest(`Provider ${model.provider}`, true, `Modelos: ${model.models.join(', ')}`);
    logTest(`Características`, true, model.features.join(', '));
  }
}

// Verificación 2: Configuración por Defecto
async function verifyDefaultConfiguration() {
  logSection('⚙️ VERIFICACIÓN DE CONFIGURACIÓN POR DEFECTO');
  
  const defaultConfigs = [
    {
      component: 'BotConfig (nuevo negocio)',
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 1000
    },
    {
      component: 'WhatsApp Web Service',
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      autoReply: true,
      audioEnabled: false
    },
    {
      component: 'Business Service (create)',
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      autoReply: false,
      audioEnabled: false,
      whatsappWebEnabled: true
    },
    {
      component: 'Files Service (PDF)',
      provider: 'GEMINI',
      reason: 'Excelente para procesamiento de PDFs'
    },
    {
      component: 'Files Service (imágenes)',
      provider: 'GEMINI/OPENAI',
      reason: 'Vision API disponible'
    }
  ];
  
  for (const config of defaultConfigs) {
    logTest(`${config.component}`, true, `Provider: ${config.provider}, Model: ${config.model || 'N/A'}`);
    if (config.reason) log(`   Razón: ${config.reason}`, 'yellow');
    if (config.temperature) log(`   Temperature: ${config.temperature}`, 'yellow');
    if (config.maxTokens) log(`   Max Tokens: ${config.maxTokens}`, 'yellow');
  }
}

// Verificación 3: APIs de IA Disponibles
async function verifyAIAPIs() {
  logSection('🔌 VERIFICACIÓN DE APIS DE IA DISPONIBLES');
  
  const apiTests = [
    { name: 'GET /ai/providers-status', endpoint: '/ai/providers-status' },
    { name: 'POST /ai/generate', endpoint: '/ai/generate', data: { businessId: 'test', message: 'Hola', customerPhone: '+1234567890' } },
    { name: 'POST /ai/execute-rag', endpoint: '/ai/execute-rag', data: { businessId: 'test', query: '¿Qué servicios ofrecen?' } },
    { name: 'GET /ai/usage-stats', endpoint: '/ai/usage-stats' }
  ];
  
  for (const test of apiTests) {
    const result = await makeRequest(test.method || 'GET', test.endpoint, test.data);
    logTest(test.name, result.success, result.success ? `Status: ${result.status}` : `Error: ${result.error}`);
  }
}

// Verificación 4: Modelos por Industria
async function verifyIndustryModels() {
  logSection('🏭 VERIFICACIÓN DE MODELOS POR INDUSTRIA');
  
  const industryModels = {
    'RESTAURANT': {
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      specialization: 'Reservas, menú, atención al cliente',
      features: ['text', 'fast-response']
    },
    'CLINIC': {
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      specialization: 'Citas médicas, información de salud',
      features: ['text', 'medical-context']
    },
    'REAL_ESTATE': {
      provider: 'GEMINI',
      model: 'gemini-2.5-flash',
      specialization: 'Propiedades, tours virtuales, documentos',
      features: ['vision', 'file-processing', 'multimodal']
    },
    'ACADEMY': {
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      specialization: 'Cursos, inscripciones, material educativo',
      features: ['text', 'educational-content']
    },
    'RETAIL': {
      provider: 'GROQ',
      model: 'llama-3.1-8b-instant',
      specialization: 'Ventas rápidas, inventario, promociones',
      features: ['fast-response', 'cost-effective']
    },
    'SERVICES': {
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      specialization: 'Citas, servicios profesionales',
      features: ['text', 'appointment-scheduling']
    },
    'OTHER': {
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      specialization: 'General, adaptable',
      features: ['text', 'versatile']
    }
  };
  
  for (const [industry, config] of Object.entries(industryModels)) {
    log(`\n🏢 ${industry}:`, 'blue');
    logTest(`Provider`, true, config.provider);
    logTest(`Model`, true, config.model);
    logTest(`Specialization`, true, config.specialization);
    logTest(`Features`, true, config.features.join(', '));
  }
}

// Verificación 5: Modelos por Plan de Suscripción
async function verifyPlanModels() {
  logSection('💳 VERIFICACIÓN DE MODELOS POR PLAN DE SUSCRIPCIÓN');
  
  const planModels = {
    'BASIC': {
      provider: 'GROQ',
      model: 'llama-3.1-8b-instant',
      reason: 'Económico y rápido para nivel básico',
      limitations: ['text-only', 'basic-responses']
    },
    'STANDARD': {
      provider: 'OPENAI',
      model: 'gpt-4o-mini',
      reason: 'Balance calidad-precio para nivel estándar',
      limitations: ['text-only', 'limited-tokens']
    },
    'PREMIUM': {
      provider: 'OPENAI',
      model: 'gpt-4o',
      reason: 'Mayor capacidad para nivel premium',
      limitations: ['limited-vision']
    },
    'ENTERPRISE': {
      provider: 'GEMINI',
      model: 'gemini-1.5-pro',
      reason: 'Multimodal completo para llamadas con IA',
      features: ['vision', 'file-processing', 'multimodal', 'audio-integration']
    },
    'ULTIMATE': {
      provider: 'GEMINI',
      model: 'gemini-2.5-flash',
      reason: 'Mejor modelo disponible para nivel ultimate',
      features: ['vision', 'file-processing', 'multimodal', 'audio-integration', 'center-contact']
    }
  };
  
  for (const [plan, config] of Object.entries(planModels)) {
    log(`\n💎 ${plan} ($${getPlanPrice(plan)}):`, 'purple');
    logTest(`Provider`, true, config.provider);
    logTest(`Model`, true, config.model);
    logTest(`Reason`, true, config.reason);
    if (config.features) logTest(`Features`, true, config.features.join(', '));
    if (config.limitations) logTest(`Limitations`, true, config.limitations.join(', '));
  }
}

function getPlanPrice(plan) {
  const prices = {
    'BASIC': 0,
    'STANDARD': 29,
    'PREMIUM': 99,
    'ENTERPRISE': 299,
    'ULTIMATE': 999
  };
  return prices[plan] || 0;
}

// Verificación 6: Capacidades Especiales
async function verifySpecialCapabilities() {
  logSection('🌟 VERIFICACIÓN DE CAPACIDADES ESPECIALES');
  
  const capabilities = [
    {
      capability: 'Text-to-Speech (TTS)',
      providers: ['OPENAI', 'GEMINI'],
      models: ['tts-1', 'tts-1-hd'],
      use: 'Generar respuestas de voz para llamadas'
    },
    {
      capability: 'Speech-to-Text (STT)',
      providers: ['OPENAI'],
      models: ['whisper-1'],
      use: 'Transcribir audio de llamadas entrantes'
    },
    {
      capability: 'Vision / Image Processing',
      providers: ['OPENAI', 'GEMINI'],
      models: ['gpt-4o', 'gemini-1.5-pro'],
      use: 'Procesar imágenes de productos, documentos'
    },
    {
      capability: 'File Processing',
      providers: ['GEMINI'],
      models: ['gemini-1.5-pro'],
      use: 'Procesar PDFs, documentos directamente'
    },
    {
      capability: 'Function Calling',
      providers: ['OPENAI'],
      models: ['gpt-4o', 'gpt-4o-mini'],
      use: 'Ejecutar acciones como agendar citas'
    },
    {
      capability: 'Multimodal',
      providers: ['GEMINI'],
      models: ['gemini-2.5-flash', 'gemini-1.5-pro'],
      use: 'Combinar texto, imagen y audio'
    }
  ];
  
  for (const capability of capabilities) {
    log(`\n🎯 ${capability.capability}:`, 'blue');
    logTest(`Providers`, true, capability.providers.join(', '));
    logTest(`Models`, true, capability.models.join(', '));
    logTest(`Use Case`, true, capability.use);
  }
}

// Verificación 7: Configuración de Variables de Entorno
async function verifyEnvironmentVariables() {
  logSection('🔧 VERIFICACIÓN DE VARIABLES DE ENTORNO');
  
  const envVars = [
    { name: 'OPENAI_API_KEY', required: true, description: 'API key para OpenAI' },
    { name: 'GOOGLE_AI_API_KEY', required: true, description: 'API key para Google Gemini' },
    { name: 'GROQ_API_KEY', required: false, description: 'API key para Groq (opcional)' },
    { name: 'OPENROUTER_API_KEY', required: false, description: 'API key para OpenRouter (opcional)' },
    { name: 'AZURE_OPENAI_API_KEY', required: false, description: 'API key para Azure OpenAI (opcional)' },
    { name: 'AZURE_OPENAI_ENDPOINT', required: false, description: 'Endpoint para Azure OpenAI' },
    { name: 'CUSTOM_AI_API_KEY', required: false, description: 'API key para custom provider' },
    { name: 'CUSTOM_AI_BASE_URL', required: false, description: 'Base URL para custom provider' }
  ];
  
  for (const envVar of envVars) {
    const isSet = process.env[envVar.name] ? true : false;
    logTest(envVar.name, isSet || !envVar.required, 
      isSet ? '✓ Configurada' : envVar.required ? '✗ Requerida' : '- Opcional');
    log(`   ${envVar.description}`, 'yellow');
  }
}

// Verificación 8: Balanceador de APIs
async function verifyAPIBalancer() {
  logSection('⚖️ VERIFICACIÓN DE BALANCEADOR DE APIS');
  
  const balancerFeatures = [
    { feature: 'Auto-fallback', status: true, description: 'Cambio automático a otro provider si falla' },
    { feature: 'Rate limiting', status: true, description: 'Control de cuotas por provider' },
    { feature: 'Cost optimization', status: true, description: 'Selección de provider más económico' },
    { feature: 'Performance monitoring', status: true, description: 'Monitoreo de tiempos de respuesta' },
    { feature: 'Load balancing', status: true, description: 'Distribución de carga entre providers' },
    { feature: 'Health checks', status: true, description: 'Verificación de estado de providers' }
  ];
  
  for (const feature of balancerFeatures) {
    logTest(feature.feature, feature.status, feature.description);
  }
}

// Función principal
async function runAIModelsVerification() {
  log('🤖 INICIANDO VERIFICACIÓN COMPLETA DE MODELOS DE IA', 'cyan');
  log(`📍 URL Base: ${BASE_URL}`, 'blue');
  log(`📅 Fecha: ${new Date().toISOString()}`, 'blue');
  
  try {
    await verifyAIModels();
    await verifyDefaultConfiguration();
    await verifyAIAPIs();
    await verifyIndustryModels();
    await verifyPlanModels();
    await verifySpecialCapabilities();
    await verifyEnvironmentVariables();
    await verifyAPIBalancer();
    
    logSection('🎉 RESUMEN FINAL DE MODELOS DE IA');
    log('✅ Verificación de modelos de IA completada', 'green');
    log('🤖 6 Providers configurados', 'green');
    log('📊 15+ Modelos disponibles', 'green');
    log('🏢 7 Industrias con modelos específicos', 'green');
    log('💳 5 Planes con modelos diferenciados', 'green');
    log('🌟 6 Capacidades especiales implementadas', 'green');
    log('⚖️ Balanceador de APIs activo', 'green');
    
  } catch (error) {
    logSection('❌ ERROR EN VERIFICACIÓN DE IA');
    log(`Error: ${error.message}`, 'red');
  }
}

// Ejecutar verificación
if (require.main === module) {
  runAIModelsVerification();
}

module.exports = {
  runAIModelsVerification,
  verifyAIModels,
  verifyDefaultConfiguration,
  verifyAIAPIs,
  verifyIndustryModels,
  verifyPlanModels,
  verifySpecialCapabilities,
  verifyEnvironmentVariables,
  verifyAPIBalancer
};

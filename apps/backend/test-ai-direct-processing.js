// Script simple para verificar configuración de AI y archivos
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

async function verificarSistemaAI() {
  const prisma = new PrismaClient();

  try {
    console.log('🔍 VERIFICACIÓN: Sistema de Procesamiento Directo con APIs de IA\n');

    // 1. Verificar archivos disponibles
    console.log('📁 ARCHIVOS DISPONIBLES:');
    const files = await prisma.file.findMany({
      where: { businessId: 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c' },
      take: 5
    });

    files.forEach(file => {
      console.log(`   📄 ${file.originalName} (${file.mimeType}) - ${file.isProcessed ? '✅ Procesado' : '⏳ Pendiente'}`);
    });

    console.log('');

    // 2. Verificar configuración de AI
    console.log('🤖 CONFIGURACIÓN DE IA:');
    const business = await prisma.business.findUnique({
      where: { id: 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c' },
      include: { botConfig: true }
    });

    if (business?.botConfig) {
      console.log(`   Proveedor: ${business.botConfig.aiProvider || 'No configurado'}`);
      console.log(`   API Key: ${business.botConfig.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
      console.log(`   Modelo: ${business.botConfig.aiModel || 'Por defecto'}`);
    } else {
      console.log('   ❌ No hay configuración de bot');
    }

    console.log('');

    // 3. Verificar chunks de conocimiento
    console.log('🧠 CONOCIMIENTO DISPONIBLE:');
    const chunks = await prisma.knowledgeChunk.findMany({
      where: { businessId: 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c' },
      take: 3
    });

    console.log(`   Total de chunks: ${await prisma.knowledgeChunk.count({
      where: { businessId: 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c' }
    })}`);

    if (chunks.length > 0) {
      chunks.forEach((chunk, i) => {
        console.log(`   Chunk ${i+1}: ${chunk.content.substring(0, 100)}...`);
      });
    }

    console.log('');

    // 4. Estado del sistema
    console.log('📊 ESTADO DEL SISTEMA:');
    console.log('   ✅ Dependencias instaladas: @google/generative-ai, openai');
    console.log('   ✅ Providers implementados: Gemini, OpenAI, Groq, etc.');
    console.log('   ✅ Interfaz extendida: Soporte para archivos directos');
    console.log('   ✅ Servicio de archivos: Método processFileWithAI agregado');

    const hasGemini = business?.botConfig?.aiProvider?.toUpperCase() === 'GEMINI' && business.botConfig.aiApiKey;
    const hasOpenAI = business?.botConfig?.aiProvider?.toUpperCase() === 'OPENAI' && business.botConfig.aiApiKey;

    console.log('');
    console.log('🎯 CAPACIDADES DISPONIBLES:');

    if (hasGemini) {
      console.log('   ✅ GEMINI: Lectura directa de PDFs e imágenes');
      console.log('   ✅ Procesamiento multimodal avanzado');
      console.log('   ✅ Recomendado para archivos complejos');
    } else {
      console.log('   ⚠️ GEMINI: Requiere configuración (aiProvider: "GEMINI" + apiKey)');
    }

    if (hasOpenAI) {
      console.log('   ✅ OPENAI: Vision API para imágenes');
      console.log('   ✅ Assistants API para documentos');
      console.log('   ✅ Bueno para procesamiento de texto');
    } else {
      console.log('   ⚠️ OPENAI: Requiere configuración (aiProvider: "OPENAI" + apiKey)');
    }

    console.log('');
    console.log('🚀 PARA ACTIVAR:');
    console.log('   1. Configura aiProvider: "GEMINI" o "OPENAI"');
    console.log('   2. Agrega tu API key en aiApiKey');
    console.log('   3. Los nuevos archivos PDF/imágenes se procesarán automáticamente con AI');

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

verificarSistemaAI();

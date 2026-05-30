const { PrismaClient } = require('@prisma/client');

async function diagnoseRAG() {
  const prisma = new PrismaClient();

  try {
    const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

    console.log('🔍 DIAGNOSTICANDO PROBLEMAS DE RAG PARA BUSINESS:', businessId);
    console.log('=' .repeat(60));

    // 1. Verificar archivos procesados
    const files = await prisma.file.findMany({
      where: { businessId },
      include: {
        _count: {
          select: { knowledgeChunks: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log('\n📁 ARCHIVOS ENCONTRADOS:');
    files.forEach(file => {
      const status = file.isProcessed ? '✅' : '❌';
      const chunks = file._count.knowledgeChunks;
      console.log(`${status} ${file.originalName} (ID: ${file.id})`);
      console.log(`   Procesado: ${file.isProcessed}, Chunks: ${chunks}`);
      if (file.isProcessed && chunks === 0) {
        console.log(`   ⚠️  PROBLEMA: Archivo procesado pero sin chunks!`);
      }
    });

    // 2. Verificar chunks en BD
    const totalChunks = await prisma.knowledgeChunk.count({
      where: { businessId }
    });

    console.log(`\n📚 TOTAL DE CHUNKS EN BD: ${totalChunks}`);

    // 3. Verificar configuración de AI
    const aiConfig = await prisma.botConfig.findUnique({
      where: { businessId }
    });

    console.log('\n🤖 CONFIGURACIÓN DE AI:');
    console.log(`Provider: ${aiConfig?.aiProvider || 'No configurado'}`);
    console.log(`API Key: ${aiConfig?.aiApiKey ? '✅ Configurada' : '❌ No configurada'}`);
    console.log(`Modelo: ${aiConfig?.aiModel || 'No especificado'}`);

    // 4. Identificar archivos problemáticos
    const problematicFiles = files.filter(f => f.isProcessed && f._count.knowledgeChunks === 0);

    if (problematicFiles.length > 0) {
      console.log('\n🚨 ARCHIVOS PROBLEMÁTICOS QUE NECESITAN REPROCESAMIENTO:');
      problematicFiles.forEach(file => {
        console.log(`- ${file.originalName} (ID: ${file.id})`);
      });

      console.log('\n💡 SOLUCIÓN: Ejecutar reprocesamiento automático...');

      // Reprocesar archivos problemáticos
      const { FilesService } = require('./dist/modules/files/files.service');
      const { AiService } = require('./dist/modules/ai/ai.service');

      // Nota: Esto requiere que los servicios estén inicializados correctamente
      console.log('Para reprocesar, ejecutar:');
      problematicFiles.forEach(file => {
        console.log(`POST /api/v1/files/reprocess/${file.id}`);
      });
    } else {
      console.log('\n✅ No se encontraron archivos problemáticos.');
    }

  } catch (error) {
    console.error('Error en diagnóstico:', error);
  } finally {
    await prisma.$disconnect();
  }
}

diagnoseRAG();








const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

async function forceReprocessPDF() {
  const prisma = new PrismaClient();

  try {
    console.log('🔄 FORZANDO REPROCESAMIENTO MANUAL DEL PDF...\n');

    const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

    // Buscar el PDF específicamente
    const pdfFile = await prisma.file.findFirst({
      where: {
        businessId,
        originalName: 'ENIFARMA.pdf',
        isActive: true
      }
    });

    if (!pdfFile) {
      console.log('❌ PDF no encontrado');
      return;
    }

    console.log(`📄 Encontrado PDF: ${pdfFile.originalName} (ID: ${pdfFile.id})`);
    console.log(`   Estado actual: Procesado=${pdfFile.isProcessed}`);

    // Resetear el archivo
    await prisma.knowledgeChunk.deleteMany({
      where: { fileId: pdfFile.id }
    });

    await prisma.file.update({
      where: { id: pdfFile.id },
      data: { isProcessed: false }
    });

    console.log('✅ PDF reseteado. Intentando reprocesamiento manual...');

    // Intentar reprocesamiento manual simulando el endpoint
    const fs = require('fs');
    const path = require('path');
    const pdfParse = require('pdf-parse');

    if (!fs.existsSync(pdfFile.url)) {
      console.log(`❌ Archivo físico no encontrado: ${pdfFile.url}`);
      return;
    }

    console.log('📖 Extrayendo texto del PDF...');
    const dataBuffer = fs.readFileSync(pdfFile.url);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text;

    console.log(`📝 Texto extraído: ${text.length} caracteres`);

    if (text.length === 0) {
      console.log('❌ El PDF no contiene texto extraíble');
      return;
    }

    // Crear chunks básicos sin embeddings (para prueba)
    const chunkSize = 1500;
    const overlap = 300;
    const chunks = [];

    for (let i = 0; i < text.length; i += chunkSize - overlap) {
      const chunk = text.slice(i, i + chunkSize);
      if (chunk.trim().length > 0) {
        chunks.push({
          businessId,
          fileId: pdfFile.id,
          content: chunk,
          vectorId: `${pdfFile.id}_chunk_${chunks.length}`,
          metadata: { chunkIndex: chunks.length }
        });
      }
    }

    console.log(`📦 Creados ${chunks.length} chunks básicos`);

    // Guardar chunks en BD
    await prisma.knowledgeChunk.createMany({
      data: chunks
    });

    // Marcar como procesado
    await prisma.file.update({
      where: { id: pdfFile.id },
      data: { isProcessed: true }
    });

    console.log('✅ PDF procesado exitosamente con chunks básicos');
    console.log(`   Chunks guardados: ${chunks.length}`);

    // Verificar resultado
    const finalChunks = await prisma.knowledgeChunk.count({
      where: { fileId: pdfFile.id }
    });

    console.log(`\n📊 RESULTADO FINAL:`);
    console.log(`   Chunks en BD: ${finalChunks}`);
    console.log(`   Archivo procesado: ✅`);

    if (finalChunks > 0) {
      console.log(`🎉 ¡ÉXITO! El PDF ahora tiene ${finalChunks} chunks de conocimiento.`);
      console.log(`   El bot podrá usar la información del PDF para responder.`);
    }

  } catch (error) {
    console.error('❌ Error en reprocesamiento:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  forceReprocessPDF();
}

module.exports = { forceReprocessPDF };








const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

async function fixRAGFiles() {
  const prisma = new PrismaClient();
  const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

  try {
    console.log('🔧 REPROCESANDO ARCHIVOS CON PROBLEMAS DE RAG...');
    console.log('=' .repeat(60));

    // Obtener archivos problemáticos (procesados pero sin chunks)
    const problematicFiles = await prisma.file.findMany({
      where: {
        businessId,
        isProcessed: true,
        knowledgeChunks: {
          none: {} // No tiene chunks asociados
        }
      }
    });

    console.log(`Encontrados ${problematicFiles.length} archivos problemáticos`);

    for (const file of problematicFiles) {
      console.log(`\n🔄 Reprocesando: ${file.originalName} (ID: ${file.id})`);

      try {
        // Hacer POST al endpoint de reprocesamiento
        const response = await axios.post(
          `http://localhost:3000/api/v1/files/reprocess/${file.id}`,
          {},
          {
            headers: {
              'Authorization': 'Bearer admin-token', // Ajustar según autenticación
              'x-business-id': businessId
            }
          }
        );

        console.log(`✅ Reprocesamiento exitoso para ${file.originalName}`);

      } catch (error) {
        console.error(`❌ Error reprocesando ${file.originalName}:`, error.response?.data || error.message);

        // Si el endpoint no existe o falla, hacer reprocesamiento manual
        console.log(`🔧 Intentando reprocesamiento manual...`);

        try {
          // Resetear estado del archivo
          await prisma.knowledgeChunk.deleteMany({
            where: { fileId: file.id }
          });

          await prisma.file.update({
            where: { id: file.id },
            data: { isProcessed: false }
          });

          console.log(`✅ Estado reseteado para ${file.originalName}. Listo para reprocesar.`);
        } catch (manualError) {
          console.error(`❌ Error en reprocesamiento manual:`, manualError.message);
        }
      }

      // Esperar entre reprocesamientos para no sobrecargar
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n🎉 Reprocesamiento completado!');

    // Verificar resultados
    console.log('\n📊 VERIFICANDO RESULTADOS...');
    const updatedFiles = await prisma.file.findMany({
      where: { businessId },
      include: {
        _count: {
          select: { knowledgeChunks: true }
        }
      }
    });

    let totalChunks = 0;
    updatedFiles.forEach(file => {
      const chunks = file._count.knowledgeChunks;
      totalChunks += chunks;
      console.log(`${file.originalName}: ${chunks} chunks`);
    });

    console.log(`\n📚 TOTAL DE CHUNKS DESPUÉS DEL REPROCESAMIENTO: ${totalChunks}`);

  } catch (error) {
    console.error('Error general:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  fixRAGFiles();
}

module.exports = { fixRAGFiles };








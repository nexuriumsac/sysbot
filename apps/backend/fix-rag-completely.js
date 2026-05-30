// Script completo para arreglar el RAG - incluye todos los chunks relevantes
const { PrismaClient } = require('@prisma/client');
const path = require('path');

const LocalEmbeddingService = require(path.join(__dirname, '../../packages/ai-engine/src/embedding.service')).LocalEmbeddingService;
const VectorService = require(path.join(__dirname, '../../packages/ai-engine/src/vector.service')).VectorService;

async function fixRAGCompletely() {
  const prisma = new PrismaClient();
  const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

  try {
    console.log('🔄 Arreglando RAG completamente...');

    // 1. Obtener TODOS los chunks relevantes
    const allChunks = await prisma.knowledgeChunk.findMany({
      where: { businessId },
      select: {
        id: true,
        content: true,
        vectorId: true,
        fileId: true,
        metadata: true
      }
    });

    console.log(`✅ Total chunks en BD: ${allChunks.length}`);

    // Filtrar chunks que tienen contenido útil (no vacíos y no demasiado cortos)
    const relevantChunks = allChunks.filter(chunk => {
      const content = chunk.content.trim();
      return content.length > 50 && // Más de 50 caracteres
             !content.includes('Imagen:') || content.includes('Contenido OCR:'); // Incluir OCR útil
    });

    console.log(`✅ Chunks relevantes filtrados: ${relevantChunks.length}`);

    // 2. Inicializar servicios
    const vectorService = new VectorService({
      url: process.env.QDRANT_URL || 'http://localhost:6333',
      apiKey: process.env.QDRANT_API_KEY || ''
    });

    const embeddingService = new LocalEmbeddingService();

    // 3. Recrear colección
    const collectionName = `business_${businessId}`;
    console.log(`📁 Recreando colección ${collectionName}...`);

    try {
      await fetch(`${process.env.QDRANT_URL || 'http://localhost:6333'}/collections/${collectionName}`, {
        method: 'DELETE',
      });
      console.log('🗑️ Colección anterior eliminada');
    } catch (error) {
      console.log('ℹ️ Colección anterior no existía');
    }

    await vectorService.createCollection(collectionName, 200);
    console.log('✅ Nueva colección creada');

    // 4. Procesar chunks en lotes
    const batchSize = 5;
    let processed = 0;

    for (let i = 0; i < relevantChunks.length; i += batchSize) {
      const batch = relevantChunks.slice(i, i + batchSize);
      console.log(`🔄 Procesando lote ${Math.floor(i/batchSize) + 1}/${Math.ceil(relevantChunks.length/batchSize)} (${batch.length} chunks)...`);

      try {
        // Crear embeddings
        const texts = batch.map(chunk => chunk.content);
        const embeddings = await embeddingService.createEmbeddings(texts);

        // Preparar vectores
        const vectors = batch.map((chunk, index) => ({
          id: processed + index + 1, // IDs secuenciales
          vector: embeddings[index],
          payload: {
            content: chunk.content,
            businessId,
            fileId: chunk.fileId,
            vectorId: chunk.vectorId,
            metadata: chunk.metadata || {},
            hasMedicines: chunk.content.toLowerCase().includes('ibuprofeno') ||
                         chunk.content.toLowerCase().includes('paracetamol') ||
                         chunk.content.toLowerCase().includes('omeprazol')
          }
        }));

        await vectorService.upsertVectors(collectionName, vectors);
        processed += batch.length;
        console.log(`✅ Lote procesado: ${processed}/${relevantChunks.length}`);

      } catch (error) {
        console.error(`❌ Error en lote:`, error.message);
      }
    }

    console.log(`🎉 ¡RAG completamente arreglado! ${processed} chunks procesados`);

    // 5. Verificar colección
    const collectionResponse = await fetch(`${process.env.QDRANT_URL || 'http://localhost:6333'}/collections/${collectionName}`);
    const collectionInfo = await collectionResponse.json();
    console.log(`✅ Colección final: ${collectionInfo.result?.points_count || 0} puntos`);

    // 6. Probar búsqueda con diferentes términos
    const testTerms = ['ibuprofeno precio', 'paracetamol', 'medicamentos'];

    for (const term of testTerms) {
      console.log(`\\n🔍 Probando búsqueda: "${term}"`);
      try {
        const testEmbedding = await embeddingService.createEmbedding(term);
        const results = await vectorService.search(collectionName, testEmbedding, 3);

        console.log(`📊 Resultados: ${results.length}`);
        if (results.length > 0) {
          const bestResult = results[0];
          console.log(`🎯 Score: ${bestResult.score?.toFixed(3)}`);
          console.log(`📝 Contenido: ${bestResult.content.substring(0, 100)}...`);
          console.log(`💊 Tiene medicamentos: ${bestResult.payload?.hasMedicines || false}`);
        }
      } catch (error) {
        console.log(`❌ Error en búsqueda: ${error.message}`);
      }
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

fixRAGCompletely();






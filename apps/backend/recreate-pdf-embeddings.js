// Script para recrear embeddings específicamente para chunks del PDF con medicamentos
const { PrismaClient } = require('@prisma/client');
const path = require('path');

// Importar directamente desde el código fuente
const LocalEmbeddingService = require(path.join(__dirname, '../../packages/ai-engine/src/embedding.service')).LocalEmbeddingService;
const VectorService = require(path.join(__dirname, '../../packages/ai-engine/src/vector.service')).VectorService;

async function recreatePDFEmbeddings() {
  const prisma = new PrismaClient();
  const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';
  const pdfFileId = '94e8f8fc-8f4a-4425-b9d3-71f44e642630';

  try {
    console.log('🔄 Recreando embeddings específicamente para chunks del PDF con medicamentos...');

    // 1. Obtener chunks del PDF que contienen medicamentos
    const allPDFChunks = await prisma.knowledgeChunk.findMany({
      where: {
        businessId,
        fileId: pdfFileId
      },
      select: {
        id: true,
        content: true,
        vectorId: true,
        metadata: true
      }
    });

    // Filtrar chunks que contienen información de medicamentos
    const medicineChunks = allPDFChunks.filter(chunk =>
      chunk.content.toLowerCase().includes('ibuprofeno') ||
      chunk.content.toLowerCase().includes('paracetamol') ||
      chunk.content.toLowerCase().includes('omeprazol') ||
      chunk.content.toLowerCase().includes('loratadina') ||
      chunk.content.toLowerCase().includes('salbutamol') ||
      chunk.content.toLowerCase().includes('budesonida') ||
      chunk.content.toLowerCase().includes('diclofenaco') ||
      chunk.content.toLowerCase().includes('amoxicilina') ||
      chunk.content.toLowerCase().includes('azitromicina') ||
      chunk.content.toLowerCase().includes('losartán') ||
      chunk.content.toLowerCase().includes('metformina') ||
      chunk.content.toLowerCase().includes('insulina')
    );

    console.log(`✅ Encontrados ${allPDFChunks.length} chunks del PDF, ${medicineChunks.length} contienen medicamentos`);

    if (medicineChunks.length === 0) {
      console.log('❌ No se encontraron chunks con medicamentos');
      return;
    }

    // 2. Inicializar servicios
    const vectorService = new VectorService({
      url: process.env.QDRANT_URL || 'http://localhost:6333',
      apiKey: process.env.QDRANT_API_KEY || ''
    });

    const embeddingService = new LocalEmbeddingService();

    // 3. Recrear colección con dimensión correcta
    const collectionName = `business_${businessId}`;
    console.log(`📁 Recreando colección ${collectionName}...`);

    try {
      const deleteResponse = await fetch(`${process.env.QDRANT_URL || 'http://localhost:6333'}/collections/${collectionName}`, {
        method: 'DELETE',
      });
      console.log('🗑️ Colección anterior eliminada');
    } catch (error) {
      console.log('ℹ️ Colección anterior no existía o error:', error.message);
    }

    await vectorService.createCollection(collectionName, 200);
    console.log('✅ Nueva colección creada');

    // 4. Crear embeddings para los chunks de medicamentos
    console.log(`🔄 Procesando ${medicineChunks.length} chunks de medicamentos...`);

    const texts = medicineChunks.map(chunk => chunk.content);
    const embeddings = await embeddingService.createEmbeddings(texts);

    // 5. Preparar y enviar a Qdrant con IDs numéricos
    const vectors = medicineChunks.map((chunk, index) => ({
      id: index + 1, // IDs numéricos: 1, 2, 3...
      vector: embeddings[index],
      payload: {
        content: chunk.content,
        businessId,
        fileId: pdfFileId,
        vectorId: chunk.vectorId,
        metadata: chunk.metadata || {},
        hasMedicines: true // Marcar que este chunk contiene info de medicamentos
      }
    }));

    console.log(`📤 Enviando ${vectors.length} vectores a Qdrant...`);

    // Enviar en lotes pequeños para evitar errores
    const batchSize = 3;
    for (let i = 0; i < vectors.length; i += batchSize) {
      const batch = vectors.slice(i, i + batchSize);
      console.log(`📦 Enviando lote ${Math.floor(i/batchSize) + 1}/${Math.ceil(vectors.length/batchSize)}...`);

      await vectorService.upsertVectors(collectionName, batch);
      console.log(`✅ Lote enviado: ${batch.length} vectores`);
    }

    // 6. Verificar que se guardaron
    const collectionInfo = await fetch(`${process.env.QDRANT_URL || 'http://localhost:6333'}/collections/${collectionName}`);
    const info = await collectionInfo.json();
    console.log(`✅ Colección final: ${info.result?.points_count || 0} puntos`);

    console.log('🎉 ¡Embeddings de medicamentos recreados exitosamente!');

    // 7. Probar una búsqueda rápida
    console.log('🔍 Probando búsqueda de "ibuprofeno"...');
    const testEmbedding = await embeddingService.createEmbedding('ibuprofeno precio');
    const searchResults = await vectorService.search(collectionName, testEmbedding, 3);

    console.log(`✅ Búsqueda completada: ${searchResults.length} resultados`);
    if (searchResults.length > 0) {
      console.log(`🎯 Mejor resultado contiene medicamentos: ${searchResults[0].content.includes('ibuprofeno')}`);
    }

  } catch (error) {
    console.error('❌ Error recreando embeddings:', error.message);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

recreatePDFEmbeddings();






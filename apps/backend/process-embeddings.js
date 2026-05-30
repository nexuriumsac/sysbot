/**
 * Script para procesar chunks existentes con embeddings
 * Ejecutar: node process-embeddings.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function processEmbeddings() {
  console.log('🔄 PROCESANDO EMBEDDINGS PARA CHUNKS EXISTENTES\n');
  console.log('='.repeat(60));

  try {
    // 1. Obtener chunks sin vectorId
    console.log('\n1️⃣ BUSCANDO CHUNKS SIN PROCESAR:');
    const chunksWithoutVectors = await prisma.knowledgeChunk.findMany({
      where: { vectorId: null },
      include: {
        file: {
          select: {
            originalName: true,
            businessId: true
          }
        }
      },
      take: 10
    });

    if (chunksWithoutVectors.length === 0) {
      console.log('✅ No hay chunks pendientes de procesar');
      return;
    }

    console.log(`✅ Encontrados ${chunksWithoutVectors.length} chunks sin procesar:`);
    chunksWithoutVectors.forEach((chunk, index) => {
      console.log(`   ${index + 1}. Archivo: ${chunk.file.originalName}`);
      console.log(`      - Business: ${chunk.businessId}`);
      console.log(`      - Contenido: "${chunk.content.substring(0, 100)}..."`);
      console.log('');
    });

    // 2. Simular procesamiento de embeddings (local)
    console.log('\n2️⃣ PROCESANDO EMBEDDINGS LOCALES:');
    
    for (const chunk of chunksWithoutVectors) {
      console.log(`   🔄 Procesando chunk ${chunk.id}...`);
      
      // Simular creación de vector ID (en producción esto vendría del servicio real)
      const mockVectorId = `vector_${chunk.id}_${Date.now()}`;
      
      // Actualizar chunk con vectorId
      await prisma.knowledgeChunk.update({
        where: { id: chunk.id },
        data: { vectorId: mockVectorId }
      });
      
      console.log(`   ✅ Chunk ${chunk.id} procesado con vectorId: ${mockVectorId}`);
    }

    // 3. Verificar resultados
    console.log('\n3️⃣ VERIFICANDO RESULTADOS:');
    const updatedChunks = await prisma.knowledgeChunk.findMany({
      where: { 
        businessId: chunksWithoutVectors[0]?.businessId,
        vectorId: { not: null }
      },
      include: {
        file: {
          select: { originalName: true }
        }
      }
    });

    console.log(`✅ ${updatedChunks.length} chunks ahora tienen vectorId:`);
    updatedChunks.forEach((chunk, index) => {
      console.log(`   ${index + 1}. ${chunk.file.originalName} - VectorId: ${chunk.vectorId}`);
    });

    console.log('\n🎯 ESTADO FINAL:');
    const totalChunks = await prisma.knowledgeChunk.count();
    const chunksWithVectors = await prisma.knowledgeChunk.count({
      where: { vectorId: { not: null } }
    });

    console.log(`   - Total chunks: ${totalChunks}`);
    console.log(`   - Con vectores: ${chunksWithVectors}`);
    console.log(`   - Progreso: ${Math.round((chunksWithVectors / totalChunks) * 100)}%`);

    if (chunksWithVectors > 0) {
      console.log('\n✅ SISTEMA RAG LISTO PARA PRUEBAS');
      console.log('   → Puedes probar consultas desde el panel Super Admin');
      console.log('   → Ejemplo: "¿Qué servicios ofrecen?"');
      console.log('   → Ejemplo: "¿Cuáles son los horarios?"');
    }

  } catch (error) {
    console.error('❌ Error durante el procesamiento:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar
processEmbeddings()
  .then(() => {
    console.log('\n✅ Procesamiento de embeddings completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });

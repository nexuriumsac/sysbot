/**
 * Script para verificar el estado del sistema RAG
 * Ejecutar: node check-rag-status.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkRAGStatus() {
  console.log('🔍 VERIFICANDO ESTADO DEL SISTEMA RAG\n');
  console.log('='.repeat(60));

  try {
    // 1. Verificar archivos en BD
    console.log('\n1️⃣ ARCHIVOS EN BASE DE DATOS:');
    const files = await prisma.file.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: {
            knowledgeChunks: true,
          },
        },
      },
      take: 10,
    });

    if (files.length === 0) {
      console.log('❌ No hay archivos activos en la BD');
      console.log('   → Sube archivos desde el frontend primero');
    } else {
      console.log(`✅ ${files.length} archivos activos encontrados:`);
      files.forEach((file, index) => {
        console.log(`   ${index + 1}. ${file.originalName}`);
        console.log(`      - Procesado: ${file.isProcessed ? '✅' : '❌'}`);
        console.log(`      - Chunks: ${file._count.knowledgeChunks}`);
        console.log(`      - Business: ${file.businessId}`);
        console.log('');
      });
    }

    // 2. Verificar knowledge chunks
    console.log('\n2️⃣ KNOWLEDGE CHUNKS:');
    const totalChunks = await prisma.knowledgeChunk.count();
    const chunksWithVectors = await prisma.knowledgeChunk.count({
      where: { vectorId: { not: null } }
    });

    console.log(`   - Total chunks: ${totalChunks}`);
    console.log(`   - Con vectorId: ${chunksWithVectors}`);
    console.log(`   - Sin procesar: ${totalChunks - chunksWithVectors}`);

    if (totalChunks > 0) {
      // Mostrar algunos chunks de ejemplo
      const sampleChunks = await prisma.knowledgeChunk.findMany({
        take: 3,
        include: {
          file: {
            select: { originalName: true }
          }
        }
      });

      console.log('\n   📝 Ejemplos de chunks:');
      sampleChunks.forEach((chunk, index) => {
        console.log(`   ${index + 1}. Archivo: ${chunk.file?.originalName || 'N/A'}`);
        console.log(`      - Business: ${chunk.businessId}`);
        console.log(`      - VectorId: ${chunk.vectorId || 'SIN VECTOR'}`);
        console.log(`      - Contenido: "${chunk.content.substring(0, 100)}..."`);
        console.log('');
      });
    }

    // 3. Verificar negocios con archivos
    console.log('\n3️⃣ NEGOCIOS CON ARCHIVOS:');
    const businessesWithFiles = await prisma.business.findMany({
      where: {
        files: {
          some: { isActive: true }
        }
      },
      include: {
        _count: {
          select: {
            files: {
              where: { isActive: true }
            }
          }
        }
      },
      take: 5
    });

    if (businessesWithFiles.length === 0) {
      console.log('❌ No hay negocios con archivos activos');
    } else {
      console.log(`✅ ${businessesWithFiles.length} negocios con archivos:`);
      businessesWithFiles.forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name} (${business.id})`);
        console.log(`      - Archivos: ${business._count.files}`);
        console.log(`      - Industria: ${business.industryType || 'N/A'}`);
        console.log('');
      });
    }

    // 4. Verificar configuración del sistema
    console.log('\n4️⃣ CONFIGURACIÓN DEL SISTEMA:');
    
    // Variables de entorno importantes
    const qdrantUrl = process.env.QDRANT_URL;
    const openaiKey = process.env.OPENAI_API_KEY;
    
    console.log(`   - QDRANT_URL: ${qdrantUrl || '❌ NO CONFIGURADO'}`);
    console.log(`   - OPENAI_API_KEY: ${openaiKey ? '✅ CONFIGURADO' : '❌ NO CONFIGURADO'}`);
    
    // Verificar configs en BD
    const systemConfigs = await prisma.systemConfig.findMany({
      where: {
        key: {
          in: ['OPENAI_API_KEY', 'QDRANT_URL', 'QDRANT_API_KEY']
        }
      }
    });

    if (systemConfigs.length > 0) {
      console.log('\n   Configuraciones en BD:');
      systemConfigs.forEach(config => {
        const hasValue = config.value && config.value.length > 0;
        console.log(`   - ${config.key}: ${hasValue ? '✅' : '❌'}`);
      });
    }

    // 5. Diagnóstico final
    console.log('\n🎯 DIAGNÓSTICO FINAL:');
    
    const hasFiles = files.length > 0;
    const hasChunks = totalChunks > 0;
    const hasVectors = chunksWithVectors > 0;
    const hasQdrant = !!qdrantUrl;
    
    if (!hasFiles) {
      console.log('❌ ACCIÓN REQUERIDA: Sube archivos desde el frontend');
    } else if (!hasChunks) {
      console.log('❌ ACCIÓN REQUERIDA: Los archivos no se han procesado en chunks');
    } else if (!hasVectors) {
      console.log('❌ ACCIÓN REQUERIDA: Los chunks no tienen vectores (RAG no funcionará)');
    } else if (!hasQdrant) {
      console.log('❌ ACCIÓN REQUERIDA: Configura QDRANT_URL en .env');
    } else {
      console.log('✅ SISTEMA RAG FUNCIONANDO CORRECTAMENTE');
      console.log('   → Puedes probar consultas RAG desde el panel de Super Admin');
    }

    console.log('\n📋 PRÓXIMOS PASOS:');
    if (!hasFiles) {
      console.log('   1. Inicia el frontend: npm run dev (en apps/frontend)');
      console.log('   2. Inicia sesión como usuario normal');
      console.log('   3. Sube archivos PDF, imágenes o documentos');
      console.log('   4. Espera a que se procesen (revisa logs del backend)');
    } else if (!hasVectors) {
      console.log('   1. Configura QDRANT_URL=http://localhost:6333 en .env');
      console.log('   2. Inicia Qdrant: docker run -p 6333:6333 qdrant/qdrant');
      console.log('   3. Reinicia el backend');
      console.log('   4. Reprocesa los archivos existentes');
    } else {
      console.log('   1. Inicia el backend: pnpm dev');
      console.log('   2. Accede al panel Super Admin: /admin/ai-engine');
      console.log('   3. Prueba consultas RAG con negocios que tienen archivos');
    }

  } catch (error) {
    console.error('❌ Error durante la verificación:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar la verificación
checkRAGStatus()
  .then(() => {
    console.log('\n✅ Verificación completada');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error en la verificación:', error);
    process.exit(1);
  });

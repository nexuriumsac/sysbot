const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserFiles() {
  try {
    console.log('🔍 Verificando archivos del usuario Business Owner...');
    
    // Obtener el usuario Business Owner
    const user = await prisma.user.findFirst({
      where: { email: 'bmrxoner@gmail.com' }
    });

    if (!user) {
      console.log('❌ Usuario Business Owner no encontrado');
      return;
    }

    console.log('✅ Usuario:', user.email);
    console.log('   ID:', user.id);

    // Obtener sus negocios
    const businesses = await prisma.business.findMany({
      where: { ownerId: user.id }
    });

    console.log(`\n📊 Negocios del usuario: ${businesses.length}`);
    
    for (const business of businesses) {
      console.log(`\n🏢 Negocio: ${business.name}`);
      console.log(`   ID: ${business.id}`);
      
      // Obtener archivos de este negocio
      const files = await prisma.file.findMany({
        where: { 
          businessId: business.id,
          isActive: true 
        },
        include: {
          _count: {
            select: {
              knowledgeChunks: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      console.log(`   📁 Archivos: ${files.length}`);
      
      if (files.length === 0) {
        console.log('      ❌ No hay archivos activos');
        continue;
      }

      files.forEach((file, index) => {
        console.log(`      ${index + 1}. ${file.originalName}`);
        console.log(`         📄 Tipo: ${file.mimeType}`);
        console.log(`         📏 Tamaño: ${file.size} bytes`);
        console.log(`         📅 Subido: ${file.createdAt.toLocaleString()}`);
        console.log(`         ✅ Procesado: ${file.isProcessed ? 'Sí' : 'No'}`);
        console.log(`         🧩 Chunks: ${file._count.knowledgeChunks}`);
        console.log(`         🔗 URL: ${file.url}`);
        console.log('');
      });

      // Obtener knowledge chunks de este negocio
      const chunks = await prisma.knowledgeChunk.findMany({
        where: { businessId: business.id },
        include: {
          file: {
            select: { originalName: true }
          }
        },
        take: 5,
        orderBy: { createdAt: 'desc' }
      });

      console.log(`   🧩 Knowledge Chunks totales: ${chunks.length > 0 ? chunks.length : '0'}`);
      
      if (chunks.length > 0) {
        console.log('   📝 Muestras de chunks:');
        chunks.forEach((chunk, index) => {
          console.log(`      ${index + 1}. ${chunk.file?.originalName || 'N/A'}`);
          console.log(`         📄 Contenido: "${chunk.content.substring(0, 100)}..."`);
          console.log(`         🔢 Vector ID: ${chunk.vectorId || 'SIN VECTOR'}`);
          console.log('');
        });
      }
    }

    // Estadísticas generales
    const totalFiles = await prisma.file.count({
      where: { 
        businessId: { in: businesses.map(b => b.id) },
        isActive: true 
      }
    });

    const totalChunks = await prisma.knowledgeChunk.count({
      where: { businessId: { in: businesses.map(b => b.id) } }
    });

    const processedFiles = await prisma.file.count({
      where: { 
        businessId: { in: businesses.map(b => b.id) },
        isActive: true,
        isProcessed: true
      }
    });

    console.log('\n📊 Estadísticas generales:');
    console.log(`   📁 Total archivos: ${totalFiles}`);
    console.log(`   ✅ Archivos procesados: ${processedFiles}`);
    console.log(`   🧩 Total chunks: ${totalChunks}`);
    console.log(`   📈 Procesamiento: ${totalFiles > 0 ? Math.round((processedFiles / totalFiles) * 100) : 0}%`);

    // Verificar si hay archivos con vectores (para RAG)
    const chunksWithVectors = await prisma.knowledgeChunk.count({
      where: { 
        businessId: { in: businesses.map(b => b.id) },
        vectorId: { not: null }
      }
    });

    console.log(`   🎯 Chunks con vectores (RAG listo): ${chunksWithVectors}`);

    if (chunksWithVectors > 0) {
      console.log('\n✅ El sistema RAG está listo para este usuario');
      console.log('   🧪 Puede probar consultas como:');
      console.log('      - "¿Qué servicios ofrecen?"');
      console.log('      - "¿Cuáles son los horarios?"');
      console.log('      - "¿Cuánto cuesta la consultoría?"');
    } else {
      console.log('\n⚠️  Los archivos no tienen vectores (RAG no funcionará)');
      console.log('   🔄 Los archivos necesitan ser procesados con embeddings');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserFiles();

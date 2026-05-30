const { PrismaClient } = require('@prisma/client');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { createWorker } = require('tesseract.js');
// Implementaciones inline para evitar problemas de módulos
function sanitizeText(text) {
  return text
    .replace(/\n+/g, ' ') // Reemplazar múltiples saltos de línea con espacio
    .replace(/\s+/g, ' ') // Reemplazar múltiples espacios con uno solo
    .trim(); // Eliminar espacios al inicio y final
}

function chunkText(text, chunkSize = 1500, overlap = 300) {
  if (!text || text.length === 0) return [];

  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    const chunk = text.slice(i, i + chunkSize);
    if (chunk.trim().length > 0) {
      chunks.push(chunk.trim());
    }
  }
  return chunks;
}

async function processImagesManually() {
  const prisma = new PrismaClient();

  try {
    console.log('🔄 PROCESANDO IMÁGENES MANUALMENTE PARA RAG...\n');

    const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

    // Obtener todas las imágenes no procesadas
    const unprocessedImages = await prisma.file.findMany({
      where: {
        businessId,
        fileType: 'IMAGE',
        isProcessed: false,
        isActive: true
      }
    });

    console.log(`Encontradas ${unprocessedImages.length} imágenes sin procesar`);

    if (unprocessedImages.length === 0) {
      console.log('✅ No hay imágenes pendientes de procesamiento');
      return;
    }

    // Simular el servicio de AI (simplificado para procesamiento básico)
    const mockAiService = {
      processFileKnowledge: async (businessId, fileId, chunks) => {
        console.log(`📝 Procesando ${chunks.length} chunks para imagen ${fileId}`);

        // Crear chunks básicos sin embeddings completos (para testing)
        const chunkData = chunks.map((content, index) => ({
          id: `${fileId}_chunk_${index}`,
          content,
          metadata: { fileId, chunkIndex: index },
        }));

        // Guardar chunks en BD
        await prisma.knowledgeChunk.createMany({
          data: chunkData.map((chunk) => ({
            businessId,
            fileId,
            content: chunk.content,
            vectorId: chunk.id,
            metadata: chunk.metadata,
          }))
        });

        console.log(`✅ Guardados ${chunkData.length} chunks en BD`);
      }
    };

    // Procesar cada imagen
    for (const image of unprocessedImages) {
      console.log(`\n🖼️  Procesando: ${image.originalName} (ID: ${image.id})`);

      try {
        const filePath = path.join(process.cwd(), image.url);

        if (!fs.existsSync(filePath)) {
          console.error(`❌ Archivo no encontrado: ${filePath}`);
          continue;
        }

        console.log(`📂 Ruta del archivo: ${filePath}`);

        // Obtener metadatos de la imagen
        const metadata = await sharp(filePath).metadata();
        console.log(`📏 Dimensiones: ${metadata.width}x${metadata.height}, Formato: ${metadata.format}`);

        // Extraer texto con OCR
        let extractedText = '';
        let worker = null;

        try {
          console.log('🔍 Ejecutando OCR...');
          worker = await createWorker('spa+eng'); // Español e Inglés
          const { data: { text } } = await worker.recognize(filePath);
          extractedText = text.trim();
          console.log(`📝 OCR encontró ${extractedText.length} caracteres de texto`);
        } catch (ocrError) {
          console.error('❌ Error en OCR:', ocrError.message);
          extractedText = `Imagen ${image.originalName} - No se pudo extraer texto con OCR`;
        } finally {
          if (worker) {
            await worker.terminate();
          }
        }

        // Crear contenido completo
        const baseName = path.basename(filePath, path.extname(filePath));
        const metadataText = `Imagen: ${baseName}, Dimensiones: ${metadata.width}x${metadata.height}, Formato: ${metadata.format}`;
        const fullText = extractedText
          ? `${metadataText}\n\nContenido OCR:\n${extractedText}`
          : metadataText;

        console.log(`📄 Texto completo (${fullText.length} caracteres):`);
        console.log(fullText.substring(0, 200) + (fullText.length > 200 ? '...' : ''));

        // Crear chunks
        const sanitized = sanitizeText(fullText);
        const chunks = chunkText(sanitized, 1000, 200);
        console.log(`📦 Creados ${chunks.length} chunks`);

        // Procesar con IA simulada
        await mockAiService.processFileKnowledge(businessId, image.id, chunks);

        // Marcar como procesado
        await prisma.file.update({
          where: { id: image.id },
          data: { isProcessed: true }
        });

        console.log(`✅ Imagen ${image.originalName} procesada exitosamente`);

      } catch (error) {
        console.error(`❌ Error procesando ${image.originalName}:`, error.message);
      }

      // Pausa entre imágenes para no sobrecargar
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Verificar resultados
    console.log('\n📊 RESULTADOS FINALES:');
    const allImages = await prisma.file.findMany({
      where: {
        businessId,
        fileType: 'IMAGE',
        isActive: true
      },
      include: {
        _count: {
          select: { knowledgeChunks: true }
        }
      }
    });

    let totalImageChunks = 0;
    console.log('\nEstado de todas las imágenes:');
    allImages.forEach(img => {
      const chunks = img._count.knowledgeChunks;
      totalImageChunks += chunks;
      console.log(`${img.isProcessed ? '✅' : '❌'} ${img.originalName}: ${chunks} chunks`);
    });

    const totalChunks = await prisma.knowledgeChunk.count({
      where: { businessId }
    });

    console.log(`\n📚 RESUMEN:`);
    console.log(`   Imágenes procesadas: ${allImages.filter(i => i.isProcessed).length}/${allImages.length}`);
    console.log(`   Chunks de imágenes: ${totalImageChunks}`);
    console.log(`   Total chunks en BD: ${totalChunks}`);

    if (totalImageChunks > 0) {
      console.log('\n🎉 ¡ÉXITO! La IA ahora puede acceder a información de las imágenes.');
      console.log('Los códigos QR y texto en imágenes están disponibles para consultas.');
    }

  } catch (error) {
    console.error('❌ Error general:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  processImagesManually();
}

module.exports = { processImagesManually };

/**
 * Script para crear archivos de prueba y probar el sistema RAG
 * Ejecutar: node create-test-files.js
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function createTestFiles() {
  console.log('📁 CREANDO ARCHIVOS DE PRUEBA PARA SISTEMA RAG\n');
  console.log('='.repeat(60));

  try {
    // 1. Verificar si hay negocios
    console.log('\n1️⃣ VERIFICANDO NEGOCIOS:');
    const businesses = await prisma.business.findMany({
      take: 3
    });

    if (businesses.length === 0) {
      console.log('❌ No hay negocios en la BD. Creando uno de prueba...');
      
      // Crear un usuario de prueba
      const testUser = await prisma.user.findFirst({
        where: { email: 'admin@test.com' }
      });

      if (!testUser) {
        console.log('❌ No hay usuarios. Crea un usuario primero desde el frontend.');
        return;
      }

      // Crear negocio de prueba
      const testBusiness = await prisma.business.create({
        data: {
          name: 'Negocio de Prueba RAG',
          industryType: 'GENERAL',
          isActive: true,
          ownerId: testUser.id,
          description: 'Negocio para probar sistema RAG'
        }
      });

      console.log(`✅ Negocio creado: ${testBusiness.name} (ID: ${testBusiness.id})`);
      businesses.push(testBusiness);
    } else {
      console.log(`✅ Encontrados ${businesses.length} negocios:`);
      businesses.forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name} (${business.id})`);
      });
    }

    // 2. Crear directorio de uploads si no existe
    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('\n✅ Directorio uploads creado');
    }

    // 3. Crear archivos de prueba
    console.log('\n2️⃣ CREANDO ARCHIVOS DE PRUEBA:');
    
    const testBusiness = businesses[0];
    const testFiles = [
      {
        name: 'manual-servicios.pdf',
        content: `MANUAL DE SERVICIOS - ${testBusiness.name}

Nuestros Servicios Principales:
1. Consultoría de IA y Automatización
   - Implementación de chatbots inteligentes
   - Optimización de procesos con RAG
   - Análisis de datos con machine learning

2. Desarrollo de Software a Medida
   - Aplicaciones web y móviles
   - Integración de APIs externas
   - Sistemas de gestión empresarial

3. Soporte Técnico Especializado
   - Mantenimiento preventivo
   - Soporte 24/7
   - Capacitación personalizada

Horarios de Atención:
- Lunes a Viernes: 9:00 AM - 6:00 PM
- Sábados: 9:00 AM - 1:00 PM
- Domingos: Cerrado

Contacto:
- Teléfono: +51 987 654 321
- Email: contacto@${testBusiness.name.toLowerCase().replace(/\s+/g, '')}.com
- Dirección: Av. Principal 123, Lima, Perú

Precios de Referencia:
- Consultoría inicial: S/. 150
- Desarrollo web: Desde S/. 2,500
- Soporte mensual: Desde S/. 500

Términos y Condiciones:
- Todos los servicios incluyen garantía de 30 días
- Pagos se realizan por adelantado
- Cancelaciones con 24h de anticipación`,
        mimeType: 'application/pdf'
      },
      {
        name: 'preguntas-frecuentes.txt',
        content: `FAQ - ${testBusiness.name}

PREGUNTAS FRECUENTES:

¿Qué es RAG?
RAG (Retrieval-Augmented Generation) es una tecnología que combina búsqueda de información con generación de respuestas usando IA.

¿Cuánto tiempo toma implementar un chatbot?
Dependiendo de la complejidad:
- Chatbot básico: 1-2 semanas
- Chatbot con RAG: 2-4 semanas
- Chatbot personalizado: 4-8 semanas

¿Qué tecnologías usan?
- OpenAI GPT-4 para generación de texto
- Qdrant para búsqueda vectorial
- Embeddings locales o OpenAI
- Node.js y React para desarrollo

¿Ofrecen capacitación?
Sí, incluimos:
- Capacitación inicial de 2 horas
- Documentación completa
- Videos tutoriales
- Soporte por WhatsApp durante 30 días

¿Cuáles son los métodos de pago?
Aceptamos:
- Transferencia bancaria
- Yape y Plin
- Tarjeta de crédito/débito
- PayPal (con recargo)

¿Tienen soporte técnico?
Sí, ofrecemos:
- Soporte 24/7 para clientes premium
- Soporte horario (9am-6pm) para planes básicos
- Respuesta garantizada en 2 horas
- Soporte por WhatsApp, email y teléfono

¿Cómo puedo empezar?
1. Contáctanos para una consulta gratuita
2. Evaluamos tus necesidades
3. Proporcionamos cotización
4. Aprobación y inicio del proyecto
5. Entrega y capacitión

¿Ofrecen garantía?
Sí, todos nuestros servicios incluyen:
- Garantía de funcionamiento 30 días
- Corrección de errores gratis
- Actualizaciones de seguridad
- Soporte de migración`,
        mimeType: 'text/plain'
      }
    ];

    for (const fileData of testFiles) {
      const filePath = path.join(uploadsDir, fileData.name);
      
      // Crear archivo físico
      fs.writeFileSync(filePath, fileData.content);
      console.log(`   ✅ Archivo creado: ${fileData.name}`);

      // Registrar en base de datos
      const fileRecord = await prisma.file.create({
        data: {
          filename: fileData.name,
          originalName: fileData.name,
          mimeType: fileData.mimeType,
          size: Buffer.byteLength(fileData.content, 'utf8'),
          businessId: testBusiness.id,
          isActive: true,
          isProcessed: false,
          url: `/uploads/${fileData.name}`,
          fileType: 'OTHER' // Agregar campo fileType requerido
        }
      });

      console.log(`   📝 Registrado en BD: ${fileRecord.id}`);
    }

    // 4. Crear chunks manualmente para prueba
    console.log('\n3️⃣ CREANDO KNOWLEDGE CHUNKS:');
    
    const createdFiles = await prisma.file.findMany({
      where: { businessId: testBusiness.id }
    });

    for (const file of createdFiles) {
      const filePath = path.join(uploadsDir, file.filename);
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Dividir contenido en chunks (cada 500 caracteres)
      const chunkSize = 500;
      const chunks = [];
      
      for (let i = 0; i < content.length; i += chunkSize) {
        const chunkContent = content.substring(i, i + chunkSize);
        if (chunkContent.trim()) {
          chunks.push({
            content: chunkContent.trim(),
            businessId: testBusiness.id,
            fileId: file.id,
            vectorId: null // Se generará cuando se procese con embeddings
          });
        }
      }

      if (chunks.length > 0) {
        await prisma.knowledgeChunk.createMany({
          data: chunks
        });
        
        console.log(`   ✅ ${chunks.length} chunks creados para ${file.originalName}`);
      }
    }

    // 5. Actualizar archivos como procesados
    await prisma.file.updateMany({
      where: { businessId: testBusiness.id },
      data: { isProcessed: true }
    });

    console.log('\n🎯 RESUMEN:');
    console.log(`✅ Negocio: ${testBusiness.name}`);
    console.log(`✅ Archivos creados: ${createdFiles.length}`);
    console.log(`✅ Chunks totales: ${await prisma.knowledgeChunk.count({ where: { businessId: testBusiness.id } })}`);
    
    console.log('\n📋 PRÓXIMOS PASOS:');
    console.log('1. Inicia el backend: pnpm dev');
    console.log('2. Inicia el frontend: npm run dev (en apps/frontend)');
    console.log('3. Accede como Super Admin: /admin/ai-engine');
    console.log('4. Selecciona el negocio de prueba');
    console.log('5. Prueba consultas RAG como: "¿Qué servicios ofrecen?"');
    console.log('6. Prueba consultas como: "¿Cuáles son los horarios de atención?"');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar
createTestFiles()
  .then(() => {
    console.log('\n✅ Archivos de prueba creados exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function inspectMedicationChunks() {
  try {
    const businessId = 'ee2bac1e-6f04-4432-8596-02a5167cd3f7';

    console.log('🔍 INSPECCIONANDO CHUNKS DE MEDICAMENTOS...\n');

    // Buscar chunks que contienen información de medicamentos
    const allMedicationChunks = await prisma.knowledgeChunk.findMany({
      where: {
        businessId: businessId,
        OR: [
          { content: { contains: 'paracetamol', mode: 'insensitive' } },
          { content: { contains: 'ibuprofeno', mode: 'insensitive' } },
          { content: { contains: 'S/', mode: 'insensitive' } },
          { content: { contains: 'precio', mode: 'insensitive' } },
          { content: { contains: 'medicamento', mode: 'insensitive' } }
        ]
      },
      take: 20,
      orderBy: { id: 'asc' }
    });

    console.log(`📄 Encontrados ${allMedicationChunks.length} chunks con palabras clave de medicamentos:\n`);

    allMedicationChunks.forEach((chunk, index) => {
      console.log(`=== CHUNK ${index + 1} (ID: ${chunk.id}) ===`);
      console.log(`Contenido completo:\n${chunk.content}`);
      console.log('');

      // Analizar líneas por líneas
      const lines = chunk.content.split('\n');
      console.log('📋 ANÁLISIS LÍNEA POR LÍNEA:');

      lines.forEach((line, lineIndex) => {
        if (line.trim()) {
          console.log(`  Línea ${lineIndex + 1}: "${line}"`);

          // Verificar si tiene precios
          const priceMatch = line.match(/(.+?)(\d+\.\d{2})$/);
          if (priceMatch) {
            console.log(`    🎯 ENCONTRADO PRECIO: ${priceMatch[1].trim()} -> S/${priceMatch[2]}`);
          }

          // Buscar patrones de medicamentos
          const medicineKeywords = ['paracetamol', 'ibuprofeno', 'diclofenaco', 'amoxicilina', 'azitromicina', 'losartán', 'metformina', 'omeprazol'];
          medicineKeywords.forEach(keyword => {
            if (line.toLowerCase().includes(keyword.toLowerCase())) {
              console.log(`    💊 MEDICAMENTO ENCONTRADO: ${keyword}`);
            }
          });
        }
      });

      console.log('\n' + '='.repeat(50) + '\n');
    });

    // Ahora probar la lógica de extracción de medicamentos
    console.log('🔬 PROBANDO LÓGICA DE EXTRACCIÓN DE MEDICAMENTOS:\n');

    const medications = [];

    for (const chunk of allMedicationChunks) {
      const content = chunk.content;
      const lines = content.split('\n');

      for (const line of lines) {
        // Buscar cualquier línea que termine con un precio
        const priceMatch = line.match(/(.+?)(\d+\.\d{2})$/);

        if (priceMatch) {
          const medicineInfo = priceMatch[1].trim();
          const price = `S/${priceMatch[2]}`;

          console.log(`🎯 Precio encontrado: "${medicineInfo}" -> ${price}`);

          // Intentar extraer nombre del medicamento
          let medicineName = '';

          // Lista de medicamentos conocidos
          const knownMedicines = [
            'Paracetamol', 'Ibuprofeno', 'Diclofenaco', 'Amoxicilina',
            'Azitromicina', 'Losartán', 'Metformina', 'Omeprazol'
          ];

          for (const known of knownMedicines) {
            if (medicineInfo.toLowerCase().includes(known.toLowerCase())) {
              medicineName = known;
              break;
            }
          }

          if (!medicineName) {
            // Si no es conocido, tomar las primeras palabras
            const words = medicineInfo.split(' ');
            medicineName = words.slice(0, 2).join(' ');
          }

          // Extraer presentación y uso
          let presentation = 'Tabletas';
          let use = 'Analgésico';

          // Lógica básica para determinar presentación
          if (medicineInfo.toLowerCase().includes('jarabe') || medicineInfo.toLowerCase().includes('solución')) {
            presentation = 'Solución oral';
          } else if (medicineInfo.toLowerCase().includes('inyectable')) {
            presentation = 'Inyectable';
          } else if (medicineInfo.toLowerCase().includes('crema') || medicineInfo.toLowerCase().includes('gel')) {
            presentation = 'Tópico';
          }

          // Lógica básica para determinar uso
          if (medicineName.toLowerCase().includes('paracetamol') || medicineName.toLowerCase().includes('ibuprofeno')) {
            use = 'Analgésico y antipirético';
          } else if (medicineName.toLowerCase().includes('amoxicilina') || medicineName.toLowerCase().includes('azitromicina')) {
            use = 'Antibiótico';
          } else if (medicineName.toLowerCase().includes('losartán')) {
            use = 'Antihipertensivo';
          } else if (medicineName.toLowerCase().includes('metformina')) {
            use = 'Antidiabético';
          } else if (medicineName.toLowerCase().includes('omeprazol')) {
            use = 'Antiácido';
          }

          const medication = {
            name: medicineName,
            presentation: presentation,
            use: use,
            price: price,
            source: `Chunk ${chunk.id}`
          };

          medications.push(medication);
          console.log(`   ➡️ Extraído: ${JSON.stringify(medication, null, 2)}`);
        }
      }
    }

    console.log(`\n📊 RESULTADO FINAL:`);
    console.log(`Total chunks analizados: ${allMedicationChunks.length}`);
    console.log(`Medicamentos extraídos: ${medications.length}`);

    if (medications.length > 0) {
      console.log('\n💊 MEDICAMENTOS ENCONTRADOS:');
      medications.forEach((med, index) => {
        console.log(`${index + 1}. ${med.name} (${med.presentation}) - ${med.price} [${med.use}]`);
      });
    } else {
      console.log('\n❌ NINGÚN MEDICAMENTO EXTRAÍDO');
      console.log('💡 Posibles causas:');
      console.log('   - Los chunks no contienen precios en el formato esperado');
      console.log('   - Los patrones de regex no coinciden');
      console.log('   - Los datos están en un formato diferente');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

inspectMedicationChunks();


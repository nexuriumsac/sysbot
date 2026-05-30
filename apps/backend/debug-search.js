// Script simple para probar lectura de archivos PDF
const { PrismaClient } = require('@prisma/client');

async function testPDFReading() {
  const prisma = new PrismaClient();

  try {
    console.log('🔍 Probando sistema de lectura de archivos PDF...\n');

    // Contar total de chunks
    const totalChunks = await prisma.knowledgeChunk.count({
      where: { businessId: 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c' }
    });

    console.log(`📊 Total de chunks en BD: ${totalChunks}\n`);

    // Buscar chunks con información de medicamentos
    const medicationChunks = await prisma.knowledgeChunk.findMany({
      where: {
        businessId: 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c',
        OR: [
          { content: { contains: 'paracetamol', mode: 'insensitive' } },
          { content: { contains: 'ibuprofeno', mode: 'insensitive' } },
          { content: { contains: 'S/', mode: 'insensitive' } },
          { content: { contains: 'precio', mode: 'insensitive' } }
        ]
      },
      take: 10
    });

    console.log(`📄 Chunks encontrados con medicamentos: ${medicationChunks.length}\n`);

    // Extraer información
    const medications = [];

    for (const chunk of medicationChunks) {
      console.log(`🔍 Chunk ${chunk.id}:`);
      console.log(`${chunk.content.substring(0, 300)}...`);
      console.log('---\n');

      const lines = chunk.content.split('\n');

      for (const line of lines) {
        // Buscar cualquier línea que termine con un precio
        const priceMatch = line.match(/(.+?)(\d+\.\d{2})$/);

        if (priceMatch) {
          const medicineInfo = priceMatch[1].trim();
          const price = `S/${priceMatch[2]}`;

          // Extraer nombre del medicamento de manera inteligente
          let medicineName = '';

          // Lista de medicamentos conocidos para búsqueda prioritaria
          const knownMedicines = [
            'paracetamol', 'ibuprofeno', 'diclofenaco', 'amoxicilina', 'azitromicina',
            'loratadina', 'omeprazol', 'losartán', 'salbutamol', 'budesonida', 'metformina',
            'insulina', 'metformina', 'losartan', 'omeprazol', 'loratadina'
          ];

          // Primero buscar nombres conocidos en toda la línea
          for (const med of knownMedicines) {
            if (medicineInfo.toLowerCase().includes(med)) {
              medicineName = med.charAt(0).toUpperCase() + med.slice(1);
              // Para insulina, limpiar el nombre si viene con "Lapicero"
              if (medicineName.toLowerCase() === 'insulina' && medicineInfo.toLowerCase().includes('lapicero')) {
                medicineName = 'Insulina (Lápicero)';
              }
              break;
            }
          }

          // Si no encontró nombre conocido, intentar extraer del inicio
          if (!medicineName) {
            // Separar por números y limpiar
            const parts = medicineInfo.split(/\d+/);
            medicineName = parts[0].trim();

            // Limpiar nombres extraídos automáticamente
            if (medicineName) {
              // Quitar palabras como "Inhalador", "Lapicero" del nombre si están al final
              medicineName = medicineName.replace(/\s*(inhalador|lapicero|diabetes|asma|alergia|gastrico|hta|antibiotic).*$/i, '').trim();

              // Capitalizar primera letra
              medicineName = medicineName.charAt(0).toUpperCase() + medicineName.slice(1).toLowerCase();
            }
          }

          // Si encontramos un nombre válido
          if (medicineName && medicineName.length > 2) {
            medications.push({
              name: medicineName,
              price: price,
              line: line.trim()
            });
            console.log(`   ✅ Encontrado: ${medicineName} - ${price}`);
          }
        }
      }
    }

    // Eliminar duplicados
    const uniqueMedications = medications.filter((med, index, self) =>
      index === self.findIndex(m => m.name === med.name && m.price === med.price)
    );

    console.log('🎯 RESULTADO FINAL:\n');

    if (uniqueMedications.length > 0) {
      console.log('✅ MEDICAMENTOS ENCONTRADOS:');
      uniqueMedications.forEach(med => {
        console.log(`   ${med.name}: ${med.price}`);
      });

      console.log('\n🚀 EL BOT RESPONDERÁ:');
      let response = "Basándome en la información de nuestros archivos, tenemos los siguientes medicamentos disponibles:\n\n";

      uniqueMedications.forEach(med => {
        response += `• ${med.name} - ${med.price}\n`;
      });

      response += "\n¿Te interesa alguno de estos medicamentos?";

      console.log(response);
    } else {
      console.log('❌ No se encontraron medicamentos con precios en los archivos PDF');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testPDFReading();

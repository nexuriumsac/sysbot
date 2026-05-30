const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testRAGOptimizations() {
  try {
    console.log('🧪 Probando optimizaciones del RAG...\n');

    // 1. Verificar que hay chunks en la BD
    const totalChunks = await prisma.knowledgeChunk.count();
    console.log(`📊 Chunks totales en BD: ${totalChunks}`);

    // 2. Verificar chunks por businessId específico
    const businessId = 'ee2bac1e-6f04-4432-8596-02a5167cd3f7'; // Del log
    const businessChunks = await prisma.knowledgeChunk.count({
      where: { businessId }
    });
    console.log(`📊 Chunks para business ${businessId}: ${businessChunks}`);

    // 3. Verificar tamaño promedio de chunks
    const sampleChunks = await prisma.knowledgeChunk.findMany({
      where: { businessId },
      take: 5,
      select: { content: true }
    });

    console.log('\n📏 Análisis de tamaño de chunks:');
    sampleChunks.forEach((chunk, index) => {
      const size = chunk.content.length;
      console.log(`  Chunk ${index + 1}: ${size} caracteres`);

      // Verificar si contiene información crítica
      const hasRUC = /\b\d{11}\b/.test(chunk.content);
      const hasPrice = /\bS\/\s*\d+[\.,]\d{2}\b/.test(chunk.content);
      const hasPhone = /\b\d{3,4}-\d{4,7}\b/.test(chunk.content);

      console.log(`    📋 Contiene RUC: ${hasRUC}, Precio: ${hasPrice}, Teléfono: ${hasPhone}`);
    });

    // 4. Simular reducción de contexto
    console.log('\n🔧 Simulando reducción de contexto:');
    const fullContext = sampleChunks.map(c => c.content).join('\n\n');
    console.log(`📊 Contexto completo: ${fullContext.length} caracteres`);

    // Extraer información crítica (simulando la función)
    const criticalPatterns = [
      /\b\d{11}\b/g, // RUC
      /\b\d{3,4}-\d{4,7}\b/g, // Teléfonos
      /\bS\/\s*\d+[\.,]\d{2}\b/g, // Precios en soles
    ];

    let criticalInfo = '';
    criticalPatterns.forEach(pattern => {
      const matches = fullContext.match(pattern);
      if (matches) {
        criticalInfo += matches.join(', ') + ' | ';
      }
    });

    console.log(`🎯 Información crítica extraída: ${criticalInfo.length} caracteres`);
    console.log(`📝 Contenido crítico: ${criticalInfo || 'Sin información crítica encontrada'}`);

    // 5. Simular resumen de historial
    console.log('\n📜 Simulando resumen de historial:');
    const mockHistory = [
      "Hola, quiero saber los precios de sus servicios médicos",
      "Sí, me interesan las consultas de cardiología",
      "Perfecto, quiero agendar una cita para mañana a las 10 AM",
      "Mi nombre es Juan Pérez y mi teléfono es 999888777"
    ];

    const summarizedHistory = mockHistory.slice(-3).map(msg => {
      if (msg.length > 100) {
        const lowerMsg = msg.toLowerCase();
        if (lowerMsg.includes('precio')) return 'Cliente preguntó por precios';
        if (lowerMsg.includes('cita') || lowerMsg.includes('agendar')) return 'Cliente quiere agendar cita';
        if (lowerMsg.includes('servicio')) return 'Cliente preguntó por servicios';
        return msg.substring(0, 80) + '...';
      }
      return msg;
    }).join(' | ');

    console.log(`📝 Historial original (${mockHistory.join(' ').length} chars): ${mockHistory.join(' | ')}`);
    console.log(`📝 Historial resumido (${summarizedHistory.length} chars): ${summarizedHistory}`);

    console.log('\n✅ Pruebas completadas exitosamente!');
    console.log('\n💡 Las optimizaciones deberían reducir significativamente el uso de tokens.');

  } catch (error) {
    console.error('❌ Error en pruebas:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testRAGOptimizations();


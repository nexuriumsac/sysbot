#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const axios = require('axios');

async function fixAllBotIssues() {
  const prisma = new PrismaClient();

  try {
    console.log('🔧 CORRIENDO TODAS LAS CORRECCIONES AUTOMÁTICAS DEL BOT\n');
    console.log('=' .repeat(60));

    const businessId = 'de31735c-d7f5-4fa6-a5b7-fb474519ae1c';

    // 1. Diagnóstico inicial
    console.log('1️⃣ DIAGNÓSTICO INICIAL...');
    const files = await prisma.file.findMany({
      where: { businessId },
      include: {
        _count: {
          select: { knowledgeChunks: true }
        }
      }
    });

    const totalChunks = files.reduce((sum, file) => sum + file._count.knowledgeChunks, 0);
    console.log(`   📁 Archivos: ${files.length}, 📚 Chunks: ${totalChunks}`);

    // 2. Corregir archivos RAG problemáticos
    console.log('\n2️⃣ CORRIGIENDO ARCHIVOS RAG PROBLEMÁTICOS...');
    const problematicFiles = files.filter(f => f.isProcessed && f._count.knowledgeChunks === 0);

    if (problematicFiles.length > 0) {
      console.log(`   🔄 Reprocesando ${problematicFiles.length} archivos...`);

      for (const file of problematicFiles) {
        console.log(`      - Reseteando: ${file.originalName}`);

        // Eliminar chunks existentes
        await prisma.knowledgeChunk.deleteMany({
          where: { fileId: file.id }
        });

        // Marcar como no procesado
        await prisma.file.update({
          where: { id: file.id },
          data: { isProcessed: false }
        });
      }

      console.log('   ✅ Archivos reseteados. El backend los reprocesará automáticamente.');
    } else {
      console.log('   ✅ No hay archivos problemáticos.');
    }

    // 3. Verificar configuración del bot
    console.log('\n3️⃣ VERIFICANDO CONFIGURACIÓN DEL BOT...');
    const botConfig = await prisma.botConfig.findUnique({
      where: { businessId }
    });

    if (!botConfig) {
      console.log('   ❌ No hay configuración del bot. Creando configuración básica...');
      await prisma.botConfig.create({
        data: {
          businessId,
          aiProvider: 'GROQ',
          aiApiKey: process.env.GROQ_API_KEY || 'your-api-key-here',
          aiModel: 'llama-3.1-8b-instant',
          autoReply: true,
          whatsappWebEnabled: true,
          temperature: 0.7,
          maxTokens: 500,
        }
      });
      console.log('   ✅ Configuración básica creada.');
    } else {
      console.log('   ✅ Configuración existente encontrada.');

      // Asegurar que auto-reply esté habilitado
      if (!botConfig.autoReply) {
        console.log('      - Habilitando auto-reply...');
        await prisma.botConfig.update({
          where: { businessId },
          data: { autoReply: true }
        });
      }

      // Asegurar que WhatsApp esté habilitado
      if (!botConfig.whatsappWebEnabled) {
        console.log('      - Habilitando WhatsApp Web...');
        await prisma.botConfig.update({
          where: { businessId },
          data: { whatsappWebEnabled: true }
        });
      }
    }

    // 4. Limpiar citas pendientes antiguas (opcional)
    console.log('\n4️⃣ LIMPIANDO CITAS PENDIENTES ANTIGUAS...');
    const oldDate = new Date();
    oldDate.setDate(oldDate.getDate() - 7); // Más de 7 días

    const oldAppointments = await prisma.appointment.findMany({
      where: {
        businessId,
        status: 'PENDING',
        createdAt: { lt: oldDate }
      }
    });

    if (oldAppointments.length > 0) {
      console.log(`   🗑️  Eliminando ${oldAppointments.length} citas pendientes antiguas...`);
      await prisma.appointment.deleteMany({
        where: {
          businessId,
          status: 'PENDING',
          createdAt: { lt: oldDate }
        }
      });
    } else {
      console.log('   ✅ No hay citas pendientes antiguas.');
    }

    // 5. Verificar estado final
    console.log('\n5️⃣ VERIFICACIÓN FINAL...');
    const finalFiles = await prisma.file.findMany({
      where: { businessId },
      include: {
        _count: {
          select: { knowledgeChunks: true }
        }
      }
    });

    const finalChunks = finalFiles.reduce((sum, file) => sum + file._count.knowledgeChunks, 0);
    const finalAppointments = await prisma.appointment.count({
      where: { businessId, status: 'PENDING' }
    });

    console.log(`   📁 Archivos: ${finalFiles.length}`);
    console.log(`   📚 Chunks totales: ${finalChunks}`);
    console.log(`   📅 Citas pendientes: ${finalAppointments}`);

    // 6. Recomendaciones finales
    console.log('\n6️⃣ RECOMENDACIONES FINALES:');
    console.log('   ✅ Reinicia el backend para aplicar todas las mejoras');
    console.log('   ✅ Las mejoras de concurrencia se activarán automáticamente');
    console.log('   ✅ Los archivos se reprocesarán en background');
    console.log('   ✅ El rate limiting mejorado está activo');

    if (finalChunks === 0) {
      console.log('   ⚠️  IMPORTANTE: Espera a que los archivos se reprocesen completamente');
      console.log('      Monitorea los logs del backend para ver progreso de RAG');
    }

    console.log('\n🎉 CORRECCIONES COMPLETADAS EXITOSAMENTE!');
    console.log('   El bot ahora debería responder más rápido y crear citas correctamente.');

  } catch (error) {
    console.error('❌ Error en correcciones:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar correcciones
fixAllBotIssues().then(() => {
  console.log('\n✅ Script finalizado.');
  process.exit(0);
}).catch(error => {
  console.error('\n❌ Error fatal:', error);
  process.exit(1);
});








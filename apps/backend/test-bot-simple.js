require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testBotSimple() {
  console.log('🤖 Verificación simple del sistema de bots...\n');
  
  try {
    // 1. Verificar negocios con configuración de bot
    console.log('📋 1. Buscando negocios con configuración de bot...');
    const businessesWithBot = await prisma.business.findMany({
      where: {
        botConfig: {
          isNot: null
        }
      },
      include: {
        botConfig: true,
        _count: {
          select: {
            whatsappAccounts: true,
            messages: true
          }
        }
      }
    });

    console.log(`✅ Encontrados ${businessesWithBot.length} negocios con bot configurado:\n`);

    businessesWithBot.forEach((business, index) => {
      console.log(`${index + 1}. 🏢 ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Bot habilitado: ${business.botConfig?.autoReply ? '✅ Sí' : '❌ No'}`);
      console.log(`   Audio habilitado: ${business.botConfig?.audioEnabled ? '✅ Sí' : '❌ No'}`);
      console.log(`   WhatsApp Web: ${business.botConfig?.whatsappWebEnabled ? '✅ Sí' : '❌ No'}`);
      console.log(`   WhatsApp API: ${business.botConfig?.whatsappApiEnabled ? '✅ Sí' : '❌ No'}`);
      console.log(`   Telegram: ${business.botConfig?.telegramEnabled ? '✅ Sí' : '❌ No'}`);
      console.log(`   Cuentas WhatsApp: ${business._count.whatsappAccounts}`);
      console.log(`   Mensajes totales: ${business._count.messages}`);
      console.log(`   AI Provider: ${business.botConfig?.aiProvider || 'No configurado'}`);
      console.log(`   AI Model: ${business.botConfig?.aiModel || 'No configurado'}`);
      console.log('');
    });

    // 2. Verificar reglas de bot
    console.log('📋 2. Verificando reglas de bot...');
    const botRules = await prisma.botRule.findMany({
      include: {
        business: {
          select: {
            name: true
          }
        }
      }
    });

    console.log(`✅ Encontradas ${botRules.length} reglas de bot:`);
    botRules.forEach((rule, index) => {
      console.log(`${index + 1}. 📜 ${rule.name || 'Sin nombre'} (${rule.business?.name})`);
      console.log(`   Trigger: ${rule.triggerType}`);
      console.log(`   Scope: ${rule.scope}`);
      console.log(`   Prioridad: ${rule.priority}`);
      console.log(`   Activa: ${rule.isActive ? '✅' : '❌'}`);
      console.log('');
    });

    // 3. Verificar mensajes recientes
    console.log('📋 3. Verificando mensajes recientes (última hora)...');
    const recentMessages = await prisma.message.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 60 * 60 * 1000) // última hora
        }
      },
      include: {
        business: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });

    console.log(`✅ Encontrados ${recentMessages.length} mensajes recientes:`);
    recentMessages.forEach((msg, index) => {
      console.log(`${index + 1}. 💬 ${msg.business?.name} - ${msg.direction}`);
      console.log(`   De: ${msg.from}`);
      console.log(`   Para: ${msg.to}`);
      console.log(`   Contenido: ${msg.content?.substring(0, 100)}${msg.content?.length > 100 ? '...' : ''}`);
      console.log(`   Plataforma: ${msg.platform}`);
      console.log(`   Fecha: ${msg.createdAt.toLocaleString('es-ES')}`);
      console.log('');
    });

    // 4. Verificar configuración de audio
    console.log('📋 4. Verificando configuración de audio...');
    const audioEnabledBots = businessesWithBot.filter(b => b.botConfig?.audioEnabled);
    console.log(`✅ ${audioEnabledBots.length} bots con audio habilitado:`);
    audioEnabledBots.forEach((business, index) => {
      console.log(`${index + 1}. 🎵 ${business.name}`);
      console.log(`   Audio habilitado: ${business.botConfig?.audioEnabled ? '✅' : '❌'}`);
      console.log(`   AI Provider: ${business.botConfig?.aiProvider}`);
      console.log('');
    });

    // 5. Resumen
    console.log('📋 5. 🎯 RESUMEN DEL SISTEMA');
    console.log(`   • Total negocios con bot: ${businessesWithBot.length}`);
    console.log(`   • Bots con auto-respuesta: ${businessesWithBot.filter(b => b.botConfig?.autoReply).length}`);
    console.log(`   • Bots con audio: ${businessesWithBot.filter(b => b.botConfig?.audioEnabled).length}`);
    console.log(`   • Bots con WhatsApp Web: ${businessesWithBot.filter(b => b.botConfig?.whatsappWebEnabled).length}`);
    console.log(`   • Bots con WhatsApp API: ${businessesWithBot.filter(b => b.botConfig?.whatsappApiEnabled).length}`);
    console.log(`   • Bots con Telegram: ${businessesWithBot.filter(b => b.botConfig?.telegramEnabled).length}`);
    console.log(`   • Total reglas de bot: ${botRules.length}`);
    console.log(`   • Mensajes última hora: ${recentMessages.length}`);
    
    console.log('\n✅ Verificación completada exitosamente');

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testBotSimple();

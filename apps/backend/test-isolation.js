require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testCommunicationIsolation() {
  console.log('🔒 Verificando aislamiento de comunicación por rubro y usuario...\n');
  
  try {
    // 1. Verificar todos los negocios y sus industrias
    console.log('📋 1. Analizando negocios por industria/rubro...');
    const businesses = await prisma.business.findMany({
      select: {
        id: true,
        name: true,
        industryType: true,
        categories: true,
        ownerId: true,
        isActive: true,
        _count: {
          select: {
            messages: true,
            whatsappAccounts: true,
            botRules: true,
            appointments: true
          }
        }
      },
      orderBy: {
        industryType: 'asc'
      }
    });

    console.log(`✅ Encontrados ${businesses.length} negocios:`);
    
    // Agrupar por industria
    const byIndustry = {};
    businesses.forEach(business => {
      if (!byIndustry[business.industryType]) {
        byIndustry[business.industryType] = [];
      }
      byIndustry[business.industryType].push(business);
    });

    Object.keys(byIndustry).forEach(industryType => {
      console.log(`\n🏢 ${industryType}:`);
      byIndustry[industryType].forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name}`);
        console.log(`      ID: ${business.id}`);
        console.log(`      Owner: ${business.ownerId}`);
        console.log(`      Activo: ${business.isActive ? '✅' : '❌'}`);
        console.log(`      Mensajes: ${business._count.messages}`);
        console.log(`      Cuentas WA: ${business._count.whatsappAccounts}`);
        console.log(`      Citas: ${business._count.appointments}`);
      console.log(`      Reglas Bot: ${business._count.botRules}`);
      });
    });

    // 2. Verificar configuración de bots por industria
    console.log('\n📋 2. Verificando configuración de bots por industria...');
    const businessesWithBotConfig = await prisma.business.findMany({
      where: {
        botConfig: {
          isNot: null
        }
      },
      include: {
        botConfig: true,
        owner: {
          select: {
            id: true,
            email: true
          }
        }
      }
    });

    console.log(`✅ ${businessesWithBotConfig.length} negocios con configuración de bot:`);
    businessesWithBotConfig.forEach((business, index) => {
      console.log(`\n${index + 1}. 🏢 ${business.name} (${business.industryType})`);
      console.log(`   Owner: ${business.owner.email}`);
      console.log(`   Auto-reply: ${business.botConfig.autoReply ? '✅' : '❌'}`);
      console.log(`   Audio: ${business.botConfig.audioEnabled ? '✅' : '❌'}`);
      console.log(`   WhatsApp Web: ${business.botConfig.whatsappWebEnabled ? '✅' : '❌'}`);
      console.log(`   WhatsApp API: ${business.botConfig.whatsappApiEnabled ? '✅' : '❌'}`);
      console.log(`   Telegram: ${business.botConfig.telegramEnabled ? '✅' : '❌'}`);
      console.log(`   AI Provider: ${business.botConfig.aiProvider}`);
      console.log(`   AI Model: ${business.botConfig.aiModel}`);
    });

    // 3. Verificar aislamiento de mensajes
    console.log('\n📋 3. Verificando aislamiento de mensajes...');
    const recentMessages = await prisma.message.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // últimas 24 horas
        }
      },
      include: {
        business: {
          select: {
            id: true,
            name: true,
            industryType: true,
            ownerId: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 20
    });

    console.log(`✅ Análisis de ${recentMessages.length} mensajes recientes:`);
    
    // Agrupar mensajes por businessId para verificar cruces
    const messagesByBusiness = {};
    const crossBusinessMessages = [];
    
    recentMessages.forEach((message, index) => {
      const businessId = message.businessId;
      
      if (!messagesByBusiness[businessId]) {
        messagesByBusiness[businessId] = [];
      }
      messagesByBusiness[businessId].push(message);

      // Verificar si hay cruces (mensaje de un negocio destinado a otro)
      if (message.to && message.from) {
        // Extraer businessId del from/to si contiene información de otro negocio
        const fromParts = message.from.split('@');
        const toParts = message.to.split('@');
        
        // Buscar si el from/to contiene IDs de otros negocios
        businesses.forEach(otherBusiness => {
          if (otherBusiness.id !== businessId) {
            if (message.from.includes(otherBusiness.id) || message.to.includes(otherBusiness.id)) {
              crossBusinessMessages.push({
                messageId: message.id,
                businessId: businessId,
                businessName: message.business?.name,
                crossBusinessId: otherBusiness.id,
                crossBusinessName: otherBusiness.name,
                from: message.from,
                to: message.to,
                content: message.content?.substring(0, 100)
              });
            }
          }
        });
      }

      console.log(`\n${index + 1}. 💬 ${message.business?.name} (${message.business?.industryType})`);
      console.log(`   ID Negocio: ${businessId}`);
      console.log(`   De: ${message.from}`);
      console.log(`   Para: ${message.to}`);
      console.log(`   Plataforma: ${message.platform}`);
      console.log(`   Dirección: ${message.direction}`);
      console.log(`   Fecha: ${message.createdAt.toLocaleString('es-ES')}`);
      console.log(`   Contenido: ${message.content?.substring(0, 100)}${message.content?.length > 100 ? '...' : ''}`);
    });

    // 4. Verificar cruces de comunicación
    console.log('\n📋 4. Detectando posibles cruces de comunicación...');
    if (crossBusinessMessages.length > 0) {
      console.log(`⚠️ ENCONTRADOS ${crossBusinessMessages.length} POSIBLES CRUCES:`);
      crossBusinessMessages.forEach((cross, index) => {
        console.log(`\n${index + 1}. 🚨 CRUCE DETECTADO:`);
        console.log(`   Mensaje ID: ${cross.messageId}`);
        console.log(`   Negocio principal: ${cross.businessName} (${cross.businessId})`);
        console.log(`   Negocio cruzado: ${cross.crossBusinessName} (${cross.crossBusinessId})`);
        console.log(`   De: ${cross.from}`);
        console.log(`   Para: ${cross.to}`);
        console.log(`   Contenido: ${cross.content}...`);
      });
    } else {
      console.log('✅ No se detectaron cruces de comunicación entre negocios');
    }

    // 5. Verificar cuentas de WhatsApp por negocio
    console.log('\n📋 5. Verificando cuentas de WhatsApp por negocio...');
    const whatsappAccounts = await prisma.whatsappAccount.findMany({
      include: {
        business: {
          select: {
            id: true,
            name: true,
            industryType: true,
            ownerId: true
          }
        }
      }
    });

    console.log(`✅ Encontradas ${whatsappAccounts.length} cuentas de WhatsApp:`);
    whatsappAccounts.forEach((account, index) => {
      console.log(`\n${index + 1}. 📱 Cuenta WhatsApp:`);
      console.log(`   Negocio: ${account.business?.name} (${account.business?.industryType})`);
      console.log(`   Business ID: ${account.businessId}`);
      console.log(`   Owner ID: ${account.business?.ownerId}`);
      console.log(`   Teléfono: ${account.phoneNumber}`);
      console.log(`   Conectado: ${account.isConnected ? '✅' : '❌'}`);
      console.log(`   Activo: ${account.isActive ? '✅' : '❌'}`);
      console.log(`   Plataforma: ${account.platform}`);
      console.log(`   Creado: ${account.createdAt.toLocaleString('es-ES')}`);
    });

    // 6. Resumen de aislamiento
    console.log('\n📋 6. 🎯 RESUMEN DE AISLAMIENTO');
    console.log(`   • Total negocios: ${businesses.length}`);
    console.log(`   • Industrias diferentes: ${Object.keys(byIndustry).length}`);
    console.log(`   • Negocios con bot: ${businessesWithBotConfig.length}`);
    console.log(`   • Cuentas WhatsApp: ${whatsappAccounts.length}`);
    console.log(`   • Mensajes 24h: ${recentMessages.length}`);
    console.log(`   • Cruces detectados: ${crossBusinessMessages.length}`);
    
    // Verificar si cada negocio tiene su propia configuración aislada
    const isolatedBusinesses = businesses.filter(b => 
      !crossBusinessMessages.some(cross => cross.businessId === b.id)
    );
    
    console.log(`   • Negocios aislados correctamente: ${isolatedBusinesses.length}/${businesses.length}`);
    
    if (crossBusinessMessages.length === 0 && whatsappAccounts.length === businesses.length) {
      console.log('\n✅ SISTEMA CORRECTAMENTE AISLADO - No hay mezcla de comunicación');
    } else {
      console.log('\n⚠️ PROBLEMAS DETECTADOS - Revisar configuración de aislamiento');
    }

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testCommunicationIsolation();

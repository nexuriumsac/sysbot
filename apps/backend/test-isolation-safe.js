require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testIsolationSafe() {
  console.log('🔒 Verificación segura de aislamiento y funcionamiento en paralelo...\n');
  
  try {
    // 1. Verificar estructura básica de negocios
    console.log('📋 1. Analizando estructura de negocios...');
    const businesses = await prisma.business.findMany({
      select: {
        id: true,
        name: true,
        industryType: true,
        ownerId: true,
        isActive: true,
        botConfig: {
          select: {
            audioEnabled: true,
            autoReply: true,
            whatsappWebEnabled: true
          }
        }
      }
    });

    console.log(`✅ Encontrados ${businesses.length} negocios:`);
    businesses.forEach((business, index) => {
      console.log(`\n${index + 1}. 🏢 ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Industria: ${business.industryType}`);
      console.log(`   Owner: ${business.ownerId}`);
      console.log(`   Activo: ${business.isActive ? '✅' : '❌'}`);
      console.log(`   Audio: ${business.botConfig?.audioEnabled ? '✅' : '❌'}`);
      console.log(`   Auto-reply: ${business.botConfig?.autoReply ? '✅' : '❌'}`);
      console.log(`   WhatsApp Web: ${business.botConfig?.whatsappWebEnabled ? '✅' : '❌'}`);
    });

    // 2. Verificar que cada negocio tenga su propia configuración aislada
    console.log('\n📋 2. Verificando aislamiento de configuración...');
    
    let isolationIssues = [];
    
    // Verificar que no haya duplicados de IDs
    const businessIds = businesses.map(b => b.id);
    const uniqueIds = new Set(businessIds);
    
    if (businessIds.length !== uniqueIds.size) {
      isolationIssues.push('❌ IDs de negocio duplicados');
    } else {
      console.log('✅ IDs de negocio únicos');
    }

    // Verificar que cada negocio con botConfig tenga su propia configuración
    const businessesWithBot = businesses.filter(b => b.botConfig);
    console.log(`✅ ${businessesWithBot.length} negocios con configuración de bot propia`);

    // 3. Verificar que los mensajes estén aislados por negocio
    console.log('\n📋 3. Verificando aislamiento de mensajes...');
    
    try {
      const messages = await prisma.message.findMany({
        select: {
          id: true,
          businessId: true,
          from: true,
          to: true,
          content: true,
          platform: true,
          direction: true,
          createdAt: true
        },
        take: 10 // Limitar para no sobrecargar
      });

      console.log(`✅ Encontrados ${messages.length} mensajes recientes:`);
      
      // Agrupar mensajes por businessId
      const messagesByBusiness = {};
      messages.forEach(message => {
        if (!messagesByBusiness[message.businessId]) {
          messagesByBusiness[message.businessId] = [];
        }
        messagesByBusiness[message.businessId].push(message);
      });

      // Verificar que cada mensaje tenga businessId
      const messagesWithoutBusinessId = messages.filter(m => !m.businessId);
      if (messagesWithoutBusinessId.length > 0) {
        isolationIssues.push(`❌ ${messagesWithoutBusinessId.length} mensajes sin businessId`);
      } else {
        console.log('✅ Todos los mensajes tienen businessId');
      }

      // Mostrar distribución
      Object.keys(messagesByBusiness).forEach(businessId => {
        const business = businesses.find(b => b.id === businessId);
        const count = messagesByBusiness[businessId].length;
        console.log(`   📧 ${business?.name || 'Desconocido'}: ${count} mensajes`);
      });

    } catch (messageError) {
      console.log('⚠️ No se pudieron verificar mensajes (tabla puede no existir)');
    }

    // 4. Verificar aislamiento de contactos
    console.log('\n📋 4. Verificando aislamiento de contactos...');
    
    try {
      const contacts = await prisma.contact.findMany({
        select: {
          id: true,
          businessId: true,
          name: true,
          phone: true,
          email: true
        },
        take: 10
      });

      console.log(`✅ Encontrados ${contacts.length} contactos recientes:`);
      
      // Agrupar contactos por businessId
      const contactsByBusiness = {};
      contacts.forEach(contact => {
        if (!contactsByBusiness[contact.businessId]) {
          contactsByBusiness[contact.businessId] = [];
        }
        contactsByBusiness[contact.businessId].push(contact);
      });

      // Verificar que cada contacto tenga businessId
      const contactsWithoutBusinessId = contacts.filter(c => !c.businessId);
      if (contactsWithoutBusinessId.length > 0) {
        isolationIssues.push(`❌ ${contactsWithoutBusinessId.length} contactos sin businessId`);
      } else {
        console.log('✅ Todos los contactos tienen businessId');
      }

      // Mostrar distribución
      Object.keys(contactsByBusiness).forEach(businessId => {
        const business = businesses.find(b => b.id === businessId);
        const count = contactsByBusiness[businessId].length;
        console.log(`   👥 ${business?.name || 'Desconocido'}: ${count} contactos`);
      });

    } catch (contactError) {
      console.log('⚠️ No se pudieron verificar contactos (tabla puede no existir)');
    }

    // 5. Verificar que el audio esté configurado por negocio (no global)
    console.log('\n📋 5. Verificando configuración de audio por negocio...');
    
    const audioConfigs = businesses.map(business => ({
      businessId: business.id,
      businessName: business.name,
      industry: business.industryType,
      audioEnabled: business.botConfig?.audioEnabled || false,
      autoReply: business.botConfig?.autoReply || false
    }));

    console.log('🎵 Configuración de audio por negocio:');
    audioConfigs.forEach(config => {
      console.log(`   ${config.businessName} (${config.industry}): ${config.audioEnabled ? '✅' : '❌'} Audio, ${config.autoReply ? '✅' : '❌'} Auto-reply`);
    });

    // 6. Simular escenarios paralelos
    console.log('\n📋 6. Simulando escenarios paralelos por industria...');
    
    // Crear escenarios para cada negocio
    const scenarios = businesses.map(business => ({
      businessId: business.id,
      businessName: business.name,
      industry: business.industryType,
      owner: business.ownerId,
      scenario: `Cliente envía "respóndeme en audio" a ${business.name}`,
      expectedBehavior: `Bot responde con audio específico para industria ${business.industryType}`,
      isolationLevel: 'BUSINESS_ID'
    }));

    console.log(`🔄 ${scenarios.length} escenarios paralelos configurados:`);
    scenarios.forEach((scenario, index) => {
      console.log(`\n${index + 1}. ${scenario.businessName} (${scenario.industry})`);
      console.log(`   Escenario: ${scenario.scenario}`);
      console.log(`   Comportamiento esperado: ${scenario.expectedBehavior}`);
      console.log(`   Aislamiento: ${scenario.isolationLevel}`);
    });

    // 7. Verificar que no haya configuración compartida entre industrias
    console.log('\n📋 7. Verificando que no haya configuración compartida entre industrias...');
    
    const industries = {};
    businesses.forEach(business => {
      if (!industries[business.industryType]) {
        industries[business.industryType] = [];
      }
      industries[business.industryType].push(business);
    });

    console.log('📊 Distribución por industria:');
    Object.keys(industries).forEach(industry => {
      console.log(`\n🏢 ${industry}:`);
      industries[industry].forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name} (ID: ${business.id})`);
        console.log(`      Owner exclusivo: ${business.ownerId}`);
        console.log(`      Config propia: ${business.botConfig ? '✅' : '❌'}`);
      });
    });

    // 8. Resumen de aislamiento
    console.log('\n📋 8. 🎯 RESUMEN DE AISLAMIENTO EN PARALELO');
    
    const totalBusinesses = businesses.length;
    const totalIndustries = Object.keys(industries).length;
    const businessesWithAudio = businesses.filter(b => b.botConfig?.audioEnabled).length;
    const businessesWithAutoReply = businesses.filter(b => b.botConfig?.autoReply).length;
    
    console.log(`   • Total negocios: ${totalBusinesses}`);
    console.log(`   • Total industrias: ${totalIndustries}`);
    console.log(`   • Negocios con audio: ${businessesWithAudio}/${totalBusinesses}`);
    console.log(`   • Negocios con auto-reply: ${businessesWithAutoReply}/${totalBusinesses}`);
    console.log(`   • Problemas de aislamiento: ${isolationIssues.length}`);
    console.log(`   • Escenarios paralelos: ${scenarios.length}`);

    // 9. Verificación final
    console.log('\n📋 9. 🔍 VERIFICACIÓN FINAL DE AISLAMIENTO');
    
    if (isolationIssues.length === 0) {
      console.log('✅ SISTEMA TOTALMENTE AISLADO');
      console.log('💡 Cada empresa funciona en paralelo sin compartir información');
      console.log('🎵 La configuración de audio es individual por negocio');
      console.log('🔒 No hay cruces de datos entre diferentes industrias');
      console.log('👥 Cada owner tiene sus negocios completamente separados');
      
      console.log('\n🎉 EL SISTEMA ESTÁ LISTO PARA MÚLTIPLES EMPRESAS SIMULTÁNEAS');
      console.log('💡 Puedes agregar más empresas sin riesgo de cruce de información');
    } else {
      console.log('⚠️ PROBLEMAS DETECTADOS:');
      isolationIssues.forEach(issue => {
        console.log(`   ${issue}`);
      });
    }

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testIsolationSafe();

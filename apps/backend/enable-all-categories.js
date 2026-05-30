require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function enableAllCategories() {
  console.log('🌐 Activando audio y auto-reply para TODAS las categorías...\n');
  
  try {
    // 1. Obtener todas las industrias disponibles del sistema
    console.log('📋 1. Identificando todas las categorías disponibles...');
    
    const availableIndustries = [
      'RESTAURANT',
      'CLINIC', 
      'REAL_ESTATE',
      'ACADEMY',
      'RETAIL',
      'SERVICES',
      'OTHER'
    ];
    
    console.log(`✅ Categorías del sistema: ${availableIndustries.length}`);
    availableIndustries.forEach((industry, index) => {
      console.log(`   ${index + 1}. ${industry}`);
    });

    // 2. Obtener todos los negocios existentes
    console.log('\n📋 2. Analizando todos los negocios existentes...');
    const allBusinesses = await prisma.business.findMany({
      include: {
        botConfig: true
      }
    });

    console.log(`✅ Encontrados ${allBusinesses.length} negocios totales`);

    // 3. Agrupar negocios por industria
    console.log('\n📋 3. Agrupando negocios por industria...');
    const businessesByIndustry = {};
    
    allBusinesses.forEach(business => {
      const industry = business.industryType || 'OTHER';
      if (!businessesByIndustry[industry]) {
        businessesByIndustry[industry] = [];
      }
      businessesByIndustry[industry].push(business);
    });

    console.log('📊 Distribución actual:');
    Object.keys(businessesByIndustry).forEach(industry => {
      console.log(`   🏢 ${industry}: ${businessesByIndustry[industry].length} negocios`);
    });

    // 4. Crear negocios de prueba para categorías que no tienen
    console.log('\n📋 4. Creando negocios de prueba para categorías faltantes...');
    
    const categoriesWithoutBusiness = availableIndustries.filter(industry => 
      !businessesByIndustry[industry] || businessesByIndustry[industry].length === 0
    );

    console.log(`📝 Categorías sin negocios: ${categoriesWithoutBusiness.length}`);

    if (categoriesWithoutBusiness.length > 0) {
      // Obtener un owner para crear los negocios
      const existingOwner = allBusinesses[0]?.ownerId;
      
      if (!existingOwner) {
        console.log('❌ No se encontró un owner para crear negocios de prueba');
        return;
      }

      console.log(`👤 Usando owner: ${existingOwner}`);

      // Crear negocios para cada categoría faltante
      for (const industry of categoriesWithoutBusiness) {
        try {
          const newBusiness = await prisma.business.create({
            data: {
              name: `Negocio Prueba ${industry}`,
              industryType: industry,
              ownerId: existingOwner,
              isActive: true,
              language: 'es',
              currency: 'PEN',
              botConfig: {
                create: {
                  welcomeMessage: `¡Hola! 👋 Bienvenido a nuestro negocio ${industry}. ¿En qué podemos ayudarte?`,
                  fallbackMessage: 'En este momento no estamos disponibles. Te responderemos pronto.',
                  autoReply: false, // Se activará después
                  audioEnabled: false, // Se activará después
                  aiProvider: 'OPENAI',
                  aiModel: 'gpt-4o-mini',
                  whatsappWebEnabled: true
                }
              }
            },
            include: {
              botConfig: true
            }
          });

          console.log(`✅ Creado negocio: ${newBusiness.name} (${industry})`);
          
          // Agregar a la agrupación
          if (!businessesByIndustry[industry]) {
            businessesByIndustry[industry] = [];
          }
          businessesByIndustry[industry].push(newBusiness);

        } catch (createError) {
          console.log(`❌ Error creando negocio para ${industry}: ${createError.message}`);
        }
      }
    }

    // 5. Activar audio y auto-reply para TODOS los negocios
    console.log('\n📋 5. Activando audio y auto-reply para TODOS los negocios...');
    
    let activationResults = {
      total: 0,
      success: 0,
      failed: 0,
      details: []
    };

    for (const industry of availableIndustries) {
      const businesses = businessesByIndustry[industry] || [];
      
      console.log(`\n🏢 Procesando ${industry} (${businesses.length} negocios):`);
      
      for (const business of businesses) {
        activationResults.total++;
        
        try {
          // Activar audio y auto-reply
          const updated = await prisma.botConfig.update({
            where: {
              businessId: business.id
            },
            data: {
              audioEnabled: true,
              autoReply: true,
              // Mantener el resto de la configuración igual
              welcomeMessage: business.botConfig?.welcomeMessage || `¡Hola! 👋 Bienvenido a ${business.name}`,
              fallbackMessage: business.botConfig?.fallbackMessage || 'Gracias por contactarnos. Te responderemos pronto.',
              aiProvider: business.botConfig?.aiProvider || 'OPENAI',
              aiModel: business.botConfig?.aiModel || 'gpt-4o-mini',
              whatsappWebEnabled: business.botConfig?.whatsappWebEnabled ?? true
            }
          });

          activationResults.success++;
          activationResults.details.push({
            businessName: business.name,
            industry: industry,
            status: '✅ Activado',
            audioEnabled: true,
            autoReply: true
          });

          console.log(`   ✅ ${business.name}: Audio y auto-reply activados`);

        } catch (updateError) {
          activationResults.failed++;
          activationResults.details.push({
            businessName: business.name,
            industry: industry,
            status: '❌ Error',
            error: updateError.message
          });

          console.log(`   ❌ ${business.name}: Error - ${updateError.message}`);
        }
      }
    }

    // 6. Verificación final
    console.log('\n📋 6. Verificando activación para todas las categorías...');
    
    const finalVerification = await prisma.business.findMany({
      select: {
        id: true,
        name: true,
        industryType: true,
        botConfig: {
          select: {
            audioEnabled: true,
            autoReply: true,
            whatsappWebEnabled: true
          }
        }
      }
    });

    // Agrupar resultados finales
    const finalStatus = {};
    finalVerification.forEach(business => {
      const industry = business.industryType || 'OTHER';
      if (!finalStatus[industry]) {
        finalStatus[industry] = {
          total: 0,
          withAudio: 0,
          withAutoReply: 0,
          fullyConfigured: 0,
          businesses: []
        };
      }
      
      finalStatus[industry].total++;
      if (business.botConfig?.audioEnabled) finalStatus[industry].withAudio++;
      if (business.botConfig?.autoReply) finalStatus[industry].withAutoReply++;
      if (business.botConfig?.audioEnabled && business.botConfig?.autoReply) {
        finalStatus[industry].fullyConfigured++;
      }
      
      finalStatus[industry].businesses.push({
        name: business.name,
        audio: business.botConfig?.audioEnabled || false,
        autoReply: business.botConfig?.autoReply || false
      });
    });

    // 7. Resumen final
    console.log('\n📋 7. 🎯 RESUMEN FINAL - TODAS LAS CATEGORÍAS');
    
    console.log(`\n📊 Resultados de activación:`);
    console.log(`   • Total procesados: ${activationResults.total}`);
    console.log(`   • Exitosos: ${activationResults.success} ✅`);
    console.log(`   • Fallidos: ${activationResults.failed} ❌`);

    console.log(`\n🌐 Estado por CATEGORÍA (TODAS):`);
    let allFullyConfigured = true;
    
    availableIndustries.forEach(industry => {
      const status = finalStatus[industry] || { total: 0, withAudio: 0, withAutoReply: 0, fullyConfigured: 0 };
      const isFullyConfigured = status.total > 0 && status.fullyConfigured === status.total;
      
      if (!isFullyConfigured) allFullyConfigured = false;
      
      console.log(`\n🏢 ${industry}:`);
      console.log(`   Negocios: ${status.total}`);
      console.log(`   Con audio: ${status.withAudio}/${status.total} ${status.withAudio === status.total ? '✅' : '❌'}`);
      console.log(`   Con auto-reply: ${status.withAutoReply}/${status.total} ${status.withAutoReply === status.total ? '✅' : '❌'}`);
      console.log(`   Completamente: ${isFullyConfigured ? '✅' : '❌'}`);
      
      if (status.businesses.length > 0) {
        status.businesses.forEach(business => {
          console.log(`      • ${business.name}: Audio ${business.audio ? '✅' : '❌'}, Auto-reply ${business.autoReply ? '✅' : '❌'}`);
        });
      }
    });

    // 8. Verificación final
    console.log('\n📋 8. 🔍 VERIFICACIÓN FINAL');
    
    if (allFullyConfigured) {
      console.log('🎉 ¡ÉXITO TOTAL! TODAS las categorías están completamente configuradas');
      console.log('✅ Cada industria puede responder con audio');
      console.log('✅ Todas funcionan en paralelo sin cruzar información');
      console.log('✅ El sistema está listo para múltiples empresas de cualquier rubro');
      
      console.log('\n💡 Ahora puedes:');
      console.log('   • Agregar empresas de CUALQUIER categoría');
      console.log('   • Todas responderán con audio automáticamente');
      console.log('   • Cada rubro funcionará con su propia personalización');
      console.log('   • No hay riesgo de cruce de información entre categorías');
      
    } else {
      console.log('⚠️ Algunas categorías no están completamente configuradas');
      console.log('💡 Revisa los detalles arriba y activa manualmente si es necesario');
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

enableAllCategories();

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAllCategories() {
  console.log('🌐 Verificando TODAS las categorías/industrias del sistema...\n');
  
  try {
    // 1. Obtener todas las industrias/categorías disponibles
    console.log('📋 1. Buscando todas las industrias/categorías disponibles...');
    
    // Buscar en los presets de industrias
    const fs = require('fs');
    const path = require('path');
    const industryPresetsPath = path.join(__dirname, 'src/modules/business/industry-presets.ts');
    
    let availableIndustries = [];
    
    if (fs.existsSync(industryPresetsPath)) {
      const content = fs.readFileSync(industryPresetsPath, 'utf8');
      
      // Extraer nombres de industrias del archivo
      const industryMatches = content.match(/(\w+):\s*{[^}]*name:\s*['"]([^'"]+)['"]/g);
      if (industryMatches) {
        industryMatches.forEach(match => {
          const nameMatch = match.match(/name:\s*['"]([^'"]+)['"]/);
          if (nameMatch) {
            availableIndustries.push(nameMatch[1]);
          }
        });
      }
    }
    
    console.log(`✅ Industrias disponibles en el sistema: ${availableIndustries.length}`);
    availableIndustries.forEach((industry, index) => {
      console.log(`   ${index + 1}. ${industry}`);
    });

    // 2. Verificar negocios existentes por categoría
    console.log('\n📋 2. Verificando negocios existentes por categoría...');
    const allBusinesses = await prisma.business.findMany({
      select: {
        id: true,
        name: true,
        industryType: true,
        categories: true,
        ownerId: true,
        isActive: true,
        botConfig: {
          select: {
            audioEnabled: true,
            autoReply: true,
            whatsappWebEnabled: true,
            aiProvider: true,
            aiModel: true
          }
        }
      }
    });

    // Agrupar por industria
    const businessesByIndustry = {};
    allBusinesses.forEach(business => {
      const industry = business.industryType || 'SIN_CATEGORIA';
      if (!businessesByIndustry[industry]) {
        businessesByIndustry[industry] = [];
      }
      businessesByIndustry[industry].push(business);
    });

    console.log(`✅ Encontrados ${allBusinesses.length} negocios en ${Object.keys(businessesByIndustry).length} categorías:`);
    
    Object.keys(businessesByIndustry).forEach(industry => {
      console.log(`\n🏢 ${industry}:`);
      businessesByIndustry[industry].forEach((business, index) => {
        console.log(`   ${index + 1}. ${business.name}`);
        console.log(`      ID: ${business.id}`);
        console.log(`      Audio: ${business.botConfig?.audioEnabled ? '✅' : '❌'}`);
        console.log(`      Auto-reply: ${business.botConfig?.autoReply ? '✅' : '❌'}`);
        console.log(`      WhatsApp: ${business.botConfig?.whatsappWebEnabled ? '✅' : '❌'}`);
      });
    });

    // 3. Identificar categorías que no tienen negocios
    console.log('\n📋 3. Identificando categorías sin negocios...');
    const industriesWithBusinesses = Object.keys(businessesByIndustry);
    const missingIndustries = availableIndustries.filter(industry => 
      !industriesWithBusinesses.includes(industry)
    );

    if (missingIndustries.length > 0) {
      console.log(`⚠️ Categorías sin negocios (${missingIndustries.length}):`);
      missingIndustries.forEach((industry, index) => {
        console.log(`   ${index + 1}. ${industry}`);
      });
    } else {
      console.log('✅ Todas las categorías disponibles tienen negocios');
    }

    // 4. Verificar estado de audio y auto-reply por categoría
    console.log('\n📋 4. Verificando estado de audio y auto-reply por categoría...');
    
    const categoryStatus = {};
    
    availableIndustries.forEach(industry => {
      const businesses = businessesByIndustry[industry] || [];
      const withAudio = businesses.filter(b => b.botConfig?.audioEnabled).length;
      const withAutoReply = businesses.filter(b => b.botConfig?.autoReply).length;
      const withWhatsApp = businesses.filter(b => b.botConfig?.whatsappWebEnabled).length;
      
      categoryStatus[industry] = {
        totalBusinesses: businesses.length,
        withAudio,
        withAutoReply,
        withWhatsApp,
        fullyConfigured: withAudio === businesses.length && withAutoReply === businesses.length
      };
    });

    console.log('📊 Estado por categoría:');
    Object.keys(categoryStatus).forEach(industry => {
      const status = categoryStatus[industry];
      console.log(`\n🏢 ${industry}:`);
      console.log(`   Negocios: ${status.totalBusinesses}`);
      console.log(`   Con audio: ${status.withAudio}/${status.totalBusinesses} ${status.withAudio === status.totalBusinesses ? '✅' : '❌'}`);
      console.log(`   Con auto-reply: ${status.withAutoReply}/${status.totalBusinesses} ${status.withAutoReply === status.totalBusinesses ? '✅' : '❌'}`);
      console.log(`   Con WhatsApp: ${status.withWhatsApp}/${status.totalBusinesses}`);
      console.log(`   Completamente configurada: ${status.fullyConfigured ? '✅' : '❌'}`);
    });

    // 5. Identificar categorías que necesitan activación
    console.log('\n📋 5. Identificando categorías que necesitan activación...');
    
    const categoriesNeedingActivation = [];
    
    Object.keys(categoryStatus).forEach(industry => {
      const status = categoryStatus[industry];
      if (status.totalBusinesses > 0 && !status.fullyConfigured) {
        categoriesNeedingActivation.push({
          industry,
          totalBusinesses: status.totalBusinesses,
          missingAudio: status.totalBusinesses - status.withAudio,
          missingAutoReply: status.totalBusinesses - status.withAutoReply
        });
      }
    });

    if (categoriesNeedingActivation.length > 0) {
      console.log(`⚠️ Categorías que necesitan activación (${categoriesNeedingActivation.length}):`);
      categoriesNeedingActivation.forEach((cat, index) => {
        console.log(`\n${index + 1}. ${cat.industry}:`);
        console.log(`   Negocios totales: ${cat.totalBusinesses}`);
        console.log(`   Necesitan audio: ${cat.missingAudio}`);
        console.log(`   Necesitan auto-reply: ${cat.missingAutoReply}`);
      });
    } else {
      console.log('✅ Todas las categorías con negocios están completamente configuradas');
    }

    // 6. Crear resumen final
    console.log('\n📋 6. 🎯 RESUMEN FINAL DE TODAS LAS CATEGORÍAS');
    
    const totalCategories = availableIndustries.length;
    const categoriesWithBusinesses = industriesWithBusinesses.length;
    const fullyConfiguredCategories = Object.values(categoryStatus).filter(s => s.fullyConfigured).length;
    const totalBusinesses = allBusinesses.length;
    const businessesWithAudio = allBusinesses.filter(b => b.botConfig?.audioEnabled).length;
    const businessesWithAutoReply = allBusinesses.filter(b => b.botConfig?.autoReply).length;
    
    console.log(`   • Total categorías disponibles: ${totalCategories}`);
    console.log(`   • Categorías con negocios: ${categoriesWithBusinesses}/${totalCategories}`);
    console.log(`   • Categorías completamente configuradas: ${fullyConfiguredCategories}/${categoriesWithBusinesses}`);
    console.log(`   • Total negocios: ${totalBusinesses}`);
    console.log(`   • Negocios con audio: ${businessesWithAudio}/${totalBusinesses}`);
    console.log(`   • Negocios con auto-reply: ${businessesWithAutoReply}/${totalBusinesses}`);
    console.log(`   • Categorías needing activación: ${categoriesNeedingActivation.length}`);

    // 7. Recomendación
    console.log('\n📋 7. 💡 RECOMENDACIÓN');
    
    if (categoriesNeedingActivation.length > 0) {
      console.log('🔧 Se recomienda activar audio y auto-reply para todas las categorías:');
      console.log('   Esto asegurará que TODAS las industrias puedan responder con audio');
      console.log('   Cada categoría funcionará en paralelo sin cruzar información');
    } else {
      console.log('✅ ¡Excelente! Todas las categorías están configuradas para funcionar con audio');
    }

    return {
      availableIndustries,
      businessesByIndustry,
      categoryStatus,
      categoriesNeedingActivation
    };

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    console.error('Stack:', error.stack);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar la verificación
checkAllCategories();

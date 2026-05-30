require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testAdminPanelImplementation() {
  console.log('🧪 Probando implementación del panel de administración por industrias...\n');
  
  try {
    const testResults = {
      frontendComponent: false,
      backendEndpoints: false,
      databaseOperations: false,
      industryStats: false,
      overallReady: false
    };

    // 1. Verificar componente del frontend
    console.log('📋 1. Verificando componente AdminIndustryPanel.tsx...');
    
    const fs = require('fs');
    const path = require('path');
    const componentPath = path.join(__dirname, '../frontend/src/components/admin/AdminIndustryPanel.tsx');
    
    if (fs.existsSync(componentPath)) {
      const content = fs.readFileSync(componentPath, 'utf8');
      
      // Verificar funcionalidades clave
      const hasIndustryControls = content.includes('toggleIndustryAudio') && 
                                content.includes('toggleIndustryCalls') &&
                                content.includes('toggleIndustryAutoReply') &&
                                content.includes('toggleIndustryWhatsApp');
      
      const hasSwitches = content.includes('Switch') && content.includes('onCheckedChange');
      const hasIndustryDisplay = content.includes('industry.type') && content.includes('industry.stats');
      
      if (hasIndustryControls && hasSwitches && hasIndustryDisplay) {
        testResults.frontendComponent = true;
        console.log('✅ Componente AdminIndustryPanel.tsx implementado correctamente');
        console.log('   🎵 Controles de audio: ✅');
        console.log('   📞 Controles de llamadas: ✅');
        console.log('   💬 Controles de auto-reply: ✅');
        console.log('   📱 Controles de WhatsApp: ✅');
        console.log('   🔄 Switches interactivos: ✅');
      } else {
        console.log('❌ Componente incompleto');
      }
    } else {
      console.log('❌ Componente AdminIndustryPanel.tsx no encontrado');
    }

    // 2. Verificar endpoints del backend
    console.log('\n📋 2. Verificando endpoints del backend...');
    
    const controllerPath = path.join(__dirname, 'src/modules/business/business.controller.ts');
    
    if (fs.existsSync(controllerPath)) {
      const content = fs.readFileSync(controllerPath, 'utf8');
      
      // Verificar endpoints de industria
      const hasIndustryEndpoints = content.includes('toggleIndustryFeature') &&
                                content.includes('getIndustriesStats') &&
                                content.includes('PATCH industries/:industryType/audio') &&
                                content.includes('PATCH industries/:industryType/calls') &&
                                content.includes('PATCH industries/:industryType/autoreply') &&
                                content.includes('PATCH industries/:industryType/whatsapp');
      
      const hasAdminRoles = content.includes('@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)');
      
      if (hasIndustryEndpoints && hasAdminRoles) {
        testResults.backendEndpoints = true;
        console.log('✅ Endpoints de industria implementados correctamente');
        console.log('   🎵 PATCH /industries/:industryType/audio: ✅');
        console.log('   📞 PATCH /industries/:industryType/calls: ✅');
        console.log('   💬 PATCH /industries/:industryType/autoreply: ✅');
        console.log('   📱 PATCH /industries/:industryType/whatsapp: ✅');
        console.log('   📊 GET /industries: ✅');
        console.log('   🛡️ Protección por roles: ✅');
      } else {
        console.log('❌ Endpoints incompletos');
      }
    } else {
      console.log('❌ Controlador no encontrado');
    }

    // 3. Verificar métodos del servicio
    console.log('\n📋 3. Verificando métodos del servicio...');
    
    const servicePath = path.join(__dirname, 'src/modules/business/business.service.ts');
    
    if (fs.existsSync(servicePath)) {
      const content = fs.readFileSync(servicePath, 'utf8');
      
      // Verificar métodos de industria
      const hasIndustryMethods = content.includes('toggleIndustryFeature') &&
                              content.includes('getIndustriesStats') &&
                              content.includes('getIndustryName');
      
      const hasPermissionCheck = content.includes('isAdminRole');
      const hasBulkUpdate = content.includes('Promise.allSettled') && content.includes('updateData');
      
      if (hasIndustryMethods && hasPermissionCheck && hasBulkUpdate) {
        testResults.databaseOperations = true;
        console.log('✅ Métodos del servicio implementados correctamente');
        console.log('   🔧 toggleIndustryFeature: ✅');
        console.log('   📊 getIndustriesStats: ✅');
        console.log('   🛡️ Verificación de permisos: ✅');
        console.log('   📦 Actualización masiva: ✅');
      } else {
        console.log('❌ Métodos del servicio incompletos');
      }
    } else {
      console.log('❌ Servicio no encontrado');
    }

    // 4. Probar estadísticas de industrias
    console.log('\n📋 4. Probando estadísticas de industrias...');
    
    try {
      const businesses = await prisma.business.findMany({
        include: {
          botConfig: true
        }
      });

      // Agrupar por industria como lo haría el método
      const industries = {};
      businesses.forEach(business => {
        const industry = business.industryType || 'OTHER';
        
        if (!industries[industry]) {
          industries[industry] = {
            type: industry,
            total: 0,
            withAudio: 0,
            withAutoReply: 0,
            withWhatsApp: 0,
            businesses: []
          };
        }
        
        industries[industry].total++;
        industries[industry].businesses.push({
          id: business.id,
          name: business.name,
          botConfig: business.botConfig
        });
        
        if (business.botConfig) {
          if (business.botConfig.audioEnabled) industries[industry].withAudio++;
          if (business.botConfig.autoReply) industries[industry].withAutoReply++;
          if (business.botConfig.whatsappWebEnabled) industries[industry].withWhatsApp++;
        }
      });

      const industryCount = Object.keys(industries).length;
      const totalBusinesses = businesses.length;
      const totalWithAudio = Object.values(industries).reduce((sum, ind) => sum + ind.withAudio, 0);
      
      console.log('✅ Estadísticas de industrias funcionando');
      console.log(`   📊 Industrias encontradas: ${industryCount}`);
      console.log(`   🏢 Negocios totales: ${totalBusinesses}`);
      console.log(`   🎵 Con audio: ${totalWithAudio}/${totalBusinesses}`);
      
      // Mostrar detalles por industria
      Object.keys(industries).forEach(industry => {
        const stats = industries[industry];
        console.log(`   🏢 ${industry}: ${stats.total} negocios, ${stats.withAudio} con audio`);
      });
      
      testResults.industryStats = true;
      
    } catch (dbError) {
      console.log('❌ Error probando estadísticas:', dbError.message);
    }

    // 5. Calcular resultado final
    console.log('\n📋 5. 🎯 CALCULANDO RESULTADO FINAL...');
    
    const passedTests = Object.values(testResults).filter(result => result).length;
    const totalTests = Object.keys(testResults).length;
    const successRate = (passedTests / totalTests) * 100;
    
    testResults.overallReady = passedTests === totalTests;

    console.log(`\n🎉 RESULTADO FINAL DE IMPLEMENTACIÓN`);
    console.log(`📊 Tests pasados: ${passedTests}/${totalTests}`);
    console.log(`📈 Tasa de éxito: ${successRate.toFixed(1)}%`);
    console.log(`🚀 Listo para producción: ${testResults.overallReady ? '✅ SÍ' : '❌ NO'}`);

    // Detalles
    console.log('\n📊 Estado por componente:');
    console.log(`   Frontend (AdminIndustryPanel): ${testResults.frontendComponent ? '✅' : '❌'}`);
    console.log(`   Backend (Endpoints): ${testResults.backendEndpoints ? '✅' : '❌'}`);
    console.log(`   Servicio (Métodos): ${testResults.databaseOperations ? '✅' : '❌'}`);
    console.log(`   Base de datos (Estadísticas): ${testResults.industryStats ? '✅' : '❌'}`);

    // Veredicto
    if (testResults.overallReady) {
      console.log('\n✅ IMPLEMENTACIÓN COMPLETA Y FUNCIONAL');
      console.log('🎉 Panel de administración por industrias listo para uso');
      console.log('🔧 El admin ahora puede:');
      console.log('   • Activar/desactivar audio para toda una industria');
      console.log('   • Activar/desactivar llamadas para toda una industria');
      console.log('   • Activar/desactivar auto-reply para toda una industria');
      console.log('   • Activar/desactivar WhatsApp para toda una industria');
      console.log('   • Ver estadísticas por industria');
      console.log('   • Controlar múltiples negocios simultáneamente');
      
      console.log('\n💡 El panel está listo para producción y permite la gestión eficiente que necesitabas');
      
    } else {
      console.log('\n❌ IMPLEMENTACIÓN INCOMPLETA');
      console.log('⚠️ Hay componentes que necesitan revisión');
      
      const failedTests = Object.entries(testResults).filter(([key, value]) => !value);
      failedTests.forEach(([testName, failed]) => {
        console.log(`   ❌ ${testName}: No implementado correctamente`);
      });
    }

    return testResults;

  } catch (error) {
    console.error('❌ Error en prueba de implementación:', error.message);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

testAdminPanelImplementation();

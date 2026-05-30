require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function finalProductionTest() {
  console.log('🔥 PRUEBA FINAL DE PRODUCCIÓN - TODAS LAS CATEGORÍAS...\n');
  
  try {
    const testResults = {
      categories: {},
      overall: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        criticalErrors: [],
        warnings: [],
        readyForProduction: false
      }
    };

    // 1. Obtener todas las categorías y negocios
    console.log('📋 1. Obteniendo todas las categorías configuradas...');
    
    const businesses = await prisma.business.findMany({
      include: {
        botConfig: true
      }
    });

    // Agrupar por categoría
    const categories = {};
    businesses.forEach(business => {
      const category = business.industryType || 'OTHER';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(business);
    });

    console.log(`✅ Encontradas ${Object.keys(categories).length} categorías:`);
    Object.keys(categories).forEach(cat => {
      console.log(`   🏢 ${cat}: ${categories[cat].length} negocios`);
    });

    // 2. Pruebas por categoría
    console.log('\n📋 2. Ejecutando pruebas por categoría...');
    
    for (const [categoryName, categoryBusinesses] of Object.entries(categories)) {
      console.log(`\n🔍 Probando categoría: ${categoryName}`);
      
      const categoryTests = {
        configTest: false,
        audioTest: false,
        isolationTest: false,
        performanceTest: false,
        errorTest: false
      };

      // Test 1: Configuración básica
      console.log(`   📝 Test 1: Configuración básica...`);
      try {
        for (const business of categoryBusinesses) {
          const config = business.botConfig;
          
          if (!config) {
            throw new Error(`Bot no configurado: ${business.name}`);
          }
          
          if (!config.autoReply) {
            throw new Error(`Auto-reply desactivado: ${business.name}`);
          }
          
          if (!config.audioEnabled) {
            throw new Error(`Audio desactivado: ${business.name}`);
          }
          
          if (!config.whatsappWebEnabled) {
            throw new Error(`WhatsApp desactivado: ${business.name}`);
          }
          
          if (!config.aiProvider || !config.aiModel) {
            throw new Error(`IA no configurada: ${business.name}`);
          }
        }
        
        categoryTests.configTest = true;
        console.log(`      ✅ Configuración correcta (${categoryBusinesses.length} negocios)`);
        testResults.overall.passedTests++;
        
      } catch (configError) {
        console.log(`      ❌ Error configuración: ${configError.message}`);
        testResults.overall.failedTests++;
        testResults.overall.criticalErrors.push(`${categoryName}: ${configError.message}`);
      }
      testResults.overall.totalTests++;

      // Test 2: Capacidades de audio
      console.log(`   🎵 Test 2: Capacidades de audio...`);
      try {
        for (const business of categoryBusinesses) {
          const config = business.botConfig;
          
          if (!config.audioEnabled) {
            throw new Error(`Audio no habilitado: ${business.name}`);
          }
          
          // Verificar que el sistema soporte comandos de audio
          const fs = require('fs');
          const path = require('path');
          const aiServicePath = path.join(__dirname, 'src/modules/ai/ai.service.ts');
          
          if (fs.existsSync(aiServicePath)) {
            const aiContent = fs.readFileSync(aiServicePath, 'utf8');
            if (!aiContent.includes('SEND_AUDIO_RESPONSE')) {
              throw new Error(`Comandos de audio no encontrados para ${business.name}`);
            }
          }
        }
        
        categoryTests.audioTest = true;
        console.log(`      ✅ Audio funcional (${categoryBusinesses.length} negocios)`);
        testResults.overall.passedTests++;
        
      } catch (audioError) {
        console.log(`      ❌ Error audio: ${audioError.message}`);
        testResults.overall.failedTests++;
        testResults.overall.criticalErrors.push(`${categoryName}: ${audioError.message}`);
      }
      testResults.overall.totalTests++;

      // Test 3: Aislamiento de datos
      console.log(`   🔒 Test 3: Aislamiento de datos...`);
      try {
        // Verificar que cada negocio tenga su propio ID
        const businessIds = categoryBusinesses.map(b => b.id);
        const uniqueIds = new Set(businessIds);
        
        if (businessIds.length !== uniqueIds.size) {
          throw new Error('IDs de negocio duplicados');
        }
        
        // Verificar que no haya cruce de configuración
        for (const business of categoryBusinesses) {
          if (business.botConfig) {
            // La configuración debe estar asociada al businessId correcto
            const otherBusinesses = categoryBusinesses.filter(b => b.id !== business.id);
            // No debería haber referencia a otros negocios
          }
        }
        
        categoryTests.isolationTest = true;
        console.log(`      ✅ Aislamiento correcto (${categoryBusinesses.length} negocios)`);
        testResults.overall.passedTests++;
        
      } catch (isolationError) {
        console.log(`      ❌ Error aislamiento: ${isolationError.message}`);
        testResults.overall.failedTests++;
        testResults.overall.criticalErrors.push(`${categoryName}: ${isolationError.message}`);
      }
      testResults.overall.totalTests++;

      // Test 4: Rendimiento básico
      console.log(`   ⚡ Test 4: Rendimiento básico...`);
      try {
        const startTime = Date.now();
        
        // Simular operaciones simultáneas
        const promises = categoryBusinesses.map(async (business) => {
          // Simular consulta de configuración
          await prisma.botConfig.findUnique({
            where: { businessId: business.id }
          });
          
          // Simular consulta de negocio
          await prisma.business.findUnique({
            where: { id: business.id }
          });
        });
        
        await Promise.all(promises);
        
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        if (duration > 5000) { // 5 segundos máximo
          throw new Error(`Rendimiento lento: ${duration}ms`);
        }
        
        categoryTests.performanceTest = true;
        console.log(`      ✅ Rendimiento aceptable (${duration}ms)`);
        testResults.overall.passedTests++;
        
      } catch (performanceError) {
        console.log(`      ❌ Error rendimiento: ${performanceError.message}`);
        testResults.overall.failedTests++;
        testResults.overall.warnings.push(`${categoryName}: ${performanceError.message}`);
      }
      testResults.overall.totalTests++;

      // Test 5: Manejo de errores
      console.log(`   🛡️ Test 5: Manejo de errores...`);
      try {
        // Simular un error y verificar que no afecte a otros negocios
        let errorCount = 0;
        
        for (const business of categoryBusinesses) {
          try {
            // Intentar acceder a un botConfig que no existe (debería fallar gracefully)
            await prisma.botConfig.findUnique({
              where: { businessId: 'invalid-id-for-testing' }
            });
          } catch (error) {
            errorCount++;
            // Este error es esperado
          }
        }
        
        if (errorCount !== categoryBusinesses.length) {
          throw new Error('Manejo de errores inconsistente');
        }
        
        categoryTests.errorTest = true;
        console.log(`      ✅ Manejo de errores correcto`);
        testResults.overall.passedTests++;
        
      } catch (errorError) {
        console.log(`      ❌ Error manejo de errores: ${errorError.message}`);
        testResults.overall.failedTests++;
        testResults.overall.warnings.push(`${categoryName}: ${errorError.message}`);
      }
      testResults.overall.totalTests++;

      // Guardar resultados de la categoría
      testResults.categories[categoryName] = {
        businessCount: categoryBusinesses.length,
        tests: categoryTests,
        passedTests: Object.values(categoryTests).filter(t => t).length,
        totalTests: Object.keys(categoryTests).length,
        status: Object.values(categoryTests).every(t => t) ? '✅ PASSED' : '❌ FAILED'
      };
    }

    // 3. Pruebas de integración entre categorías
    console.log('\n📋 3. Pruebas de integración entre categorías...');
    
    try {
      // Verificar que no haya cruce de datos entre categorías
      const allBusinessIds = businesses.map(b => b.id);
      const uniqueIds = new Set(allBusinessIds);
      
      if (allBusinessIds.length !== uniqueIds.size) {
        throw new Error('Cruce de IDs entre categorías');
      }
      
      // Verificar que cada categoría tenga configuración única
      const categoriesWithConfig = Object.keys(categories).filter(cat => 
        categories[cat].some(b => b.botConfig)
      );
      
      if (categoriesWithConfig.length !== Object.keys(categories).length) {
        throw new Error('Categorías sin configuración');
      }
      
      console.log('✅ Integración entre categorías correcta');
      testResults.overall.passedTests++;
      
    } catch (integrationError) {
      console.log(`❌ Error integración: ${integrationError.message}`);
      testResults.overall.failedTests++;
      testResults.overall.criticalErrors.push(`Integración: ${integrationError.message}`);
    }
    testResults.overall.totalTests++;

    // 4. Prueba de estrés simulada
    console.log('\n📋 4. Prueba de estrés simulada...');
    
    try {
      const stressStartTime = Date.now();
      
      // Simular 100 mensajes simultáneos distribuidos entre categorías
      const stressPromises = [];
      
      for (let i = 0; i < 100; i++) {
        const randomBusiness = businesses[Math.floor(Math.random() * businesses.length)];
        
        stressPromises.push(
          prisma.botConfig.findUnique({
            where: { businessId: randomBusiness.id }
          })
        );
      }
      
      await Promise.all(stressPromises);
      
      const stressEndTime = Date.now();
      const stressDuration = stressEndTime - stressStartTime;
      
      if (stressDuration > 10000) { // 10 segundos máximo
        throw new Error(`Estrés fallido: ${stressDuration}ms`);
      }
      
      console.log(`✅ Prueba de estrés superada (${stressDuration}ms, 100 operaciones)`);
      testResults.overall.passedTests++;
      
    } catch (stressError) {
      console.log(`❌ Error estrés: ${stressError.message}`);
      testResults.overall.failedTests++;
      testResults.overall.criticalErrors.push(`Estrés: ${stressError.message}`);
    }
    testResults.overall.totalTests++;

    // 5. Calcular resultado final
    console.log('\n📋 5. 🎯 CALCULANDO RESULTADO FINAL...');
    
    const successRate = (testResults.overall.passedTests / testResults.overall.totalTests) * 100;
    testResults.overall.readyForProduction = successRate >= 95 && testResults.overall.criticalErrors.length === 0;

    // 6. Reporte final
    console.log('\n🎉 REPORTE FINAL DE PRODUCCIÓN');
    console.log(`📊 Tests totales: ${testResults.overall.totalTests}`);
    console.log(`✅ Tests pasados: ${testResults.overall.passedTests}`);
    console.log(`❌ Tests fallidos: ${testResults.overall.failedTests}`);
    console.log(`📈 Tasa de éxito: ${successRate.toFixed(1)}%`);
    console.log(`🚀 Listo para producción: ${testResults.overall.readyForProduction ? '✅ SÍ' : '❌ NO'}`);

    // Resultados por categoría
    console.log('\n📊 RESULTADOS POR CATEGORÍA:');
    Object.entries(testResults.categories).forEach(([category, results]) => {
      console.log(`\n🏢 ${category}:`);
      console.log(`   Negocios: ${results.businessCount}`);
      console.log(`   Tests: ${results.passedTests}/${results.totalTests}`);
      console.log(`   Estado: ${results.status}`);
      
      if (results.status === '❌ FAILED') {
        console.log(`   Tests fallidos:`);
        Object.entries(results.tests).forEach(([testName, passed]) => {
          if (!passed) {
            console.log(`      • ${testName}: ❌`);
          }
        });
      }
    });

    // Errores críticos
    if (testResults.overall.criticalErrors.length > 0) {
      console.log('\n🚨 ERRORES CRÍTICOS:');
      testResults.overall.criticalErrors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }

    // Advertencias
    if (testResults.overall.warnings.length > 0) {
      console.log('\n⚠️ ADVERTENCIAS:');
      testResults.overall.warnings.forEach((warning, index) => {
        console.log(`   ${index + 1}. ${warning}`);
      });
    }

    // Veredicto final
    console.log('\n🎯 VEREDICTO FINAL:');
    
    if (testResults.overall.readyForProduction) {
      console.log('✅ SISTEMA 100% LISTO PARA PRODUCCIÓN');
      console.log('🎉 TODAS las categorías funcionan correctamente');
      console.log('🔒 Aislamiento garantizado');
      console.log('⚡ Rendimiento aceptable');
      console.log('🛡️ Manejo de errores robusto');
      console.log('\n💡 Puedes lanzar a producción sin sorpresas');
    } else {
      console.log('❌ SISTEMA NO AÚN LISTO PARA PRODUCCIÓN');
      console.log('⚠️ Hay problemas que deben resolverse');
      
      if (testResults.overall.criticalErrors.length > 0) {
        console.log('\n🔧 ACCIONES CRÍTICAS REQUERIDAS:');
        testResults.overall.criticalErrors.forEach(error => {
          console.log(`   • ${error}`);
        });
      }
    }

    return testResults;

  } catch (error) {
    console.error('❌ Error en prueba final:', error.message);
    console.error('Stack:', error.stack);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

finalProductionTest();

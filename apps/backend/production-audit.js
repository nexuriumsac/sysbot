require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function productionAudit() {
  console.log('🔍 AUDITORÍA COMPLETA PARA PRODUCCIÓN...\n');
  
  try {
    const auditResults = {
      critical: [],
      warnings: [],
      recommendations: [],
      readyForProduction: false,
      score: 0
    };

    // 1. Verificar configuración básica del sistema
    console.log('📋 1. Verificando configuración básica...');
    
    // Variables de entorno críticas
    const criticalEnvVars = [
      'DATABASE_URL',
      'JWT_SECRET',
      'OPENAI_API_KEY',
      'NODE_ENV',
      'NEXT_PUBLIC_API_URL'
    ];

    const missingCriticalVars = [];
    criticalEnvVars.forEach(varName => {
      if (!process.env[varName]) {
        missingCriticalVars.push(varName);
        auditResults.critical.push(`❌ Falta variable crítica: ${varName}`);
      }
    });

    if (missingCriticalVars.length === 0) {
      console.log('✅ Variables críticas configuradas');
    } else {
      console.log(`❌ Faltan ${missingCriticalVars.length} variables críticas`);
    }

    // 2. Verificar estado de la base de datos
    console.log('\n📋 2. Verificando estado de la base de datos...');
    
    try {
      // Conexión a BD
      await prisma.$connect();
      console.log('✅ Conexión a base de datos exitosa');

      // Verificar tablas críticas
      const criticalTables = ['businesses', 'users', 'messages', 'bot_configs'];
      let tablesOk = 0;

      for (const table of criticalTables) {
        try {
          await prisma.$queryRawUnsafe(`SELECT 1 FROM ${table} LIMIT 1`);
          tablesOk++;
        } catch (error) {
          auditResults.critical.push(`❌ Tabla crítica inaccesible: ${table}`);
        }
      }

      if (tablesOk === criticalTables.length) {
        console.log('✅ Tablas críticas accesibles');
      } else {
        console.log(`❌ Solo ${tablesOk}/${criticalTables.length} tablas accesibles`);
      }

    } catch (dbError) {
      auditResults.critical.push('❌ Error conectando a base de datos');
      console.log('❌ Error de conexión a BD:', dbError.message);
    }

    // 3. Verificar configuración de negocios
    console.log('\n📋 3. Verificando configuración de negocios...');
    
    const businesses = await prisma.business.findMany({
      include: {
        botConfig: true,
        _count: {
          select: {
            messages: true,
            whatsappAccounts: true
          }
        }
      }
    });

    console.log(`✅ Encontrados ${businesses.length} negocios`);

    let productionReadyBusinesses = 0;
    businesses.forEach(business => {
      const isReady = business.botConfig?.autoReply && 
                     business.botConfig?.whatsappWebEnabled &&
                     business.isActive;

      if (isReady) {
        productionReadyBusinesses++;
      }
    });

    console.log(`✅ Negocios listos para producción: ${productionReadyBusinesses}/${businesses.length}`);

    // 4. Verificar sistema de archivos y directorios
    console.log('\n📋 4. Verificando sistema de archivos...');
    const fs = require('fs');
    const path = require('path');
    
    const requiredDirs = [
      'whatsapp_sessions',
      'uploads'
    ];

    requiredDirs.forEach(dir => {
      const dirPath = path.join(process.cwd(), dir);
      if (fs.existsSync(dirPath)) {
        console.log(`✅ Directorio '${dir}' existe`);
      } else {
        auditResults.warnings.push(`⚠️ Directorio '${dir}' no existe. Se creará automáticamente en la primera ejecución.`);
      }
    });

    // 4. Verificar configuración de WhatsApp
    console.log('\n📋 4. Verificando configuración de WhatsApp...');
    
    const whatsappAccounts = await prisma.whatsAppAccount.findMany({
      include: {
        business: {
          select: {
            name: true,
            botConfig: {
              select: {
                whatsappWebEnabled: true
              }
            }
          }
        }
      }
    });

    console.log(`📱 Cuentas WhatsApp: ${whatsappAccounts.length}`);

    let connectedAccounts = 0;
    whatsappAccounts.forEach(account => {
      if (account.isConnected && account.isActive) {
        connectedAccounts++;
      } else {
        auditResults.warnings.push(`⚠️ Cuenta WhatsApp no conectada: ${account.phoneNumber}`);
      }
    });

    console.log(`📊 Cuentas conectadas: ${connectedAccounts}/${whatsappAccounts.length}`);

    // 5. Verificar configuración de IA
    console.log('\n📋 5. Verificando configuración de IA...');
    
    // Verificar API key de OpenAI
    const openAIKey = process.env.OPENAI_API_KEY;
    if (openAIKey) {
      console.log('✅ API key de OpenAI configurada');
      
      // Verificar formato
      if (openAIKey.startsWith('sk-')) {
        console.log('✅ API key formato válido');
      } else {
        auditResults.warnings.push('⚠️ API key de OpenAI puede tener formato inválido');
      }
    } else {
      auditResults.critical.push('❌ API key de OpenAI no configurada');
    }

    // Verificar configuración por negocio
    let businessesWithAI = 0;
    businesses.forEach(business => {
      if (business.botConfig?.aiProvider && business.botConfig?.aiModel) {
        businessesWithAI++;
      } else {
        auditResults.warnings.push(`⚠️ Negocio sin configuración IA: ${business.name}`);
      }
    });

    console.log(`🤖 Negocios con IA configurada: ${businessesWithAI}/${businesses.length}`);

    // 6. Verificar seguridad
    console.log('\n📋 6. Verificando configuración de seguridad...');
    
    // JWT Secret
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret) {
      if (jwtSecret.length >= 32) {
        console.log('✅ JWT Secret seguro (longitud adecuada)');
      } else {
        auditResults.warnings.push('⚠️ JWT Secret demasiado corto (mínimo 32 caracteres)');
      }
    } else {
      auditResults.critical.push('❌ JWT Secret no configurado');
    }

    // Environment
    const nodeEnv = process.env.NODE_ENV;
    if (nodeEnv === 'production') {
      console.log('✅ Entorno de producción detectado');
    } else {
      auditResults.warnings.push('⚠️ NODE_ENV no está en "production"');
    }

    // 7. Verificar monitoreo y logging
    console.log('\n📋 7. Verificando monitoreo y logging...');
    
    // Verificar si hay configuración de logging
    const loggingVars = ['LOG_LEVEL', 'SENTRY_DSN', 'NEW_RELIC_LICENSE_KEY'];
    let loggingConfigured = 0;

    loggingVars.forEach(varName => {
      if (process.env[varName]) {
        loggingConfigured++;
      }
    });

    if (loggingConfigured > 0) {
      console.log(`✅ Configuración de logging encontrada (${loggingConfigured}/${loggingVars.length})`);
    } else {
      auditResults.recommendations.push('💡 Considerar configurar logging para producción');
    }

    // 8. Verificar rendimiento y escalabilidad
    console.log('\n📋 8. Verificando configuración de rendimiento...');
    
    // Pool de conexiones
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl) {
      if (dbUrl.includes('connection_limit=')) {
        console.log('✅ Pool de conexiones configurado');
      } else {
        auditResults.recommendations.push('💡 Considerar configurar pool de conexiones para producción');
      }
    }

    // Redis/Caching
    const redisUrl = process.env.REDIS_URL;
    if (redisUrl) {
      console.log('✅ Redis configurado para caching');
    } else {
      auditResults.recommendations.push('💡 Considerar Redis para mejorar rendimiento');
    }

    // 9. Verificar integraciones críticas
    console.log('\n📋 9. Verificando integraciones críticas...');
    
    // File storage
    const storageVars = ['AWS_S3_BUCKET', 'CLOUDINARY_URL', 'UPLOAD_DIR'];
    let storageConfigured = 0;

    storageVars.forEach(varName => {
      if (process.env[varName]) {
        storageConfigured++;
      }
    });

    if (storageConfigured > 0) {
      console.log(`✅ Almacenamiento de archivos configurado`);
    } else {
      auditResults.warnings.push('⚠️ No hay configuración de almacenamiento de archivos');
    }

    // Email (para notificaciones)
    const emailVars = ['SMTP_HOST', 'EMAIL_FROM', 'SENDGRID_API_KEY'];
    let emailConfigured = 0;

    emailVars.forEach(varName => {
      if (process.env[varName]) {
        emailConfigured++;
      }
    });

    if (emailConfigured > 0) {
      console.log(`✅ Configuración de email encontrada`);
    } else {
      auditResults.recommendations.push('💡 Considerar configurar email para notificaciones');
    }

    // 10. Calcular score de producción
    console.log('\n📋 10. 🎯 CALCULANDO SCORE DE PRODUCCIÓN...');
    
    let totalScore = 100;
    
    // Restar puntos por problemas críticos
    auditResults.critical.forEach(issue => {
      totalScore -= 25;
    });
    
    // Restar puntos por advertencias
    auditResults.warnings.forEach(warning => {
      totalScore -= 10;
    });
    
    // Restar puntos por recomendaciones no implementadas
    auditResults.recommendations.forEach(rec => {
      totalScore -= 5;
    });

    auditResults.score = Math.max(0, totalScore);
    auditResults.readyForProduction = auditResults.score >= 70 && auditResults.critical.length === 0;

    // 11. Generar reporte final
    console.log('\n📋 11. 📊 REPORTE FINAL DE PRODUCCIÓN');
    
    console.log(`\n🎯 SCORE DE PRODUCCIÓN: ${auditResults.score}/100`);
    console.log(`🚀 Listo para producción: ${auditResults.readyForProduction ? '✅ SÍ' : '❌ NO'}`);
    
    if (auditResults.critical.length > 0) {
      console.log(`\n🚨 PROBLEMAS CRÍTICOS (${auditResults.critical.length}):`);
      auditResults.critical.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue}`);
      });
    }

    if (auditResults.warnings.length > 0) {
      console.log(`\n⚠️ ADVERTENCIAS (${auditResults.warnings.length}):`);
      auditResults.warnings.forEach((warning, index) => {
        console.log(`   ${index + 1}. ${warning}`);
      });
    }

    if (auditResults.recommendations.length > 0) {
      console.log(`\n💡 RECOMENDACIONES (${auditResults.recommendations.length}):`);
      auditResults.recommendations.forEach((rec, index) => {
        console.log(`   ${index + 1}. ${rec}`);
      });
    }

    // 12. Recomendaciones específicas
    console.log('\n📋 12. 🎯 RECOMENDACIONES ESPECÍFICAS PARA PRODUCCIÓN');
    
    if (!auditResults.readyForProduction) {
      console.log('\n🔧 ACCIONES REQUERIDAS ANTES DE PRODUCCIÓN:');
      
      if (auditResults.critical.length > 0) {
        console.log('1. Resolver problemas críticos:');
        auditResults.critical.forEach(issue => {
          console.log(`   • ${issue.replace('❌ ', '')}`);
        });
      }
      
      console.log('\n2. Configurar cuentas WhatsApp reales');
      console.log('3. Implementar monitoreo y alertas');
      console.log('4. Configurar backup de base de datos');
      console.log('5. Implementar rate limiting');
      console.log('6. Configurar SSL/TLS');
    } else {
      console.log('\n✅ SISTEMA LISTO PARA PRODUCCIÓN');
      console.log('💡 Siguientes pasos recomendados:');
      console.log('   • Implementar monitoreo avanzado');
      console.log('   • Configurar CI/CD');
      console.log('   • Implementar pruebas de carga');
      console.log('   • Configurar backup automático');
    }

    return auditResults;

  } catch (error) {
    console.error('❌ Error en auditoría:', error.message);
    console.error('Stack:', error.stack);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar auditoría
productionAudit();

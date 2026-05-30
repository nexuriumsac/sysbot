require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function enableAudioSafely() {
  console.log('🔧 Activando funcionalidad de audio de forma segura...\n');
  
  try {
    // 1. Verificar estado actual antes de cambiar
    console.log('📋 1. Verificando estado actual...');
    const currentConfig = await prisma.business.findFirst({
      where: {
        botConfig: {
          isNot: null
        }
      },
      include: {
        botConfig: true
      }
    });

    if (!currentConfig) {
      console.log('❌ No se encontró ningún negocio con configuración de bot');
      return;
    }

    console.log(`🏢 Negocio: ${currentConfig.name}`);
    console.log(`📋 Estado actual:`);
    console.log(`   Audio: ${currentConfig.botConfig.audioEnabled ? '✅' : '❌'}`);
    console.log(`   Auto-reply: ${currentConfig.botConfig.autoReply ? '✅' : '❌'}`);
    console.log(`   WhatsApp Web: ${currentConfig.botConfig.whatsappWebEnabled ? '✅' : '❌'}`);

    // 2. Backup de configuración actual
    console.log('\n📋 2. Creando backup de configuración actual...');
    const backupConfig = { ...currentConfig.botConfig };
    console.log('✅ Backup creado en memoria');

    // 3. Verificar que el sistema soporta audio
    console.log('\n📋 3. Verificando soporte de audio en el sistema...');
    
    // Verificar que el servicio de IA tiene comandos de audio
    const fs = require('fs');
    const path = require('path');
    const aiServicePath = path.join(__dirname, 'src/modules/ai/ai.service.ts');
    
    if (!fs.existsSync(aiServicePath)) {
      console.log('❌ No se encontró el servicio de IA');
      return;
    }

    const aiContent = fs.readFileSync(aiServicePath, 'utf8');
    const hasAudioCommands = aiContent.includes('SEND_AUDIO_RESPONSE') && aiContent.includes('audioEnabled');
    
    if (!hasAudioCommands) {
      console.log('❌ El servicio de IA no soporta comandos de audio');
      return;
    }
    
    console.log('✅ Sistema de IA soporta comandos de audio');

    // 4. Verificar que WhatsApp Web tiene endpoint de audio
    const whatsappServicePath = path.join(__dirname, 'src/modules/whatsapp/whatsapp-web.service.ts');
    if (fs.existsSync(whatsappServicePath)) {
      const whatsappContent = fs.readFileSync(whatsappServicePath, 'utf8');
      const hasAudioEndpoint = whatsappContent.includes('sendAudio') || whatsappContent.includes('send-audio');
      
      if (!hasAudioEndpoint) {
        console.log('❌ WhatsApp Web no tiene endpoint de audio');
        return;
      }
      
      console.log('✅ WhatsApp Web tiene endpoint de audio');
    }

    // 5. Activar audio de forma segura
    console.log('\n📋 4. Activando audio de forma segura...');
    
    try {
      const updatedConfig = await prisma.botConfig.update({
        where: {
          businessId: currentConfig.id
        },
        data: {
          audioEnabled: true,
          // Mantener todos los demás valores igual
          welcomeMessage: backupConfig.welcomeMessage,
          fallbackMessage: backupConfig.fallbackMessage,
          autoReply: backupConfig.autoReply,
          aiProvider: backupConfig.aiProvider,
          aiModel: backupConfig.aiModel,
          whatsappWebEnabled: backupConfig.whatsappWebEnabled,
          whatsappApiEnabled: backupConfig.whatsappApiEnabled,
          whatsappMode: backupConfig.whatsappMode,
          whatsappWebNumber: backupConfig.whatsappWebNumber,
          whatsappApiKey: backupConfig.whatsappApiKey,
          whatsappBusinessId: backupConfig.whatsappBusinessId,
          whatsappPhoneNumberId: backupConfig.whatsappPhoneNumberId,
          whatsappWebhookSecret: backupConfig.whatsappWebhookSecret,
          destinationNumber: backupConfig.destinationNumber,
          whatsappWebNumber: backupConfig.whatsappWebNumber,
          whatsappWebInstructions: backupConfig.whatsappWebInstructions,
          whatsappPhoneNumber: backupConfig.whatsappPhoneNumber,
          whatsappDisplayName: backupConfig.whatsappDisplayName,
          whatsappVerifyToken: backupConfig.whatsappVerifyToken,
          whatsappWebhookUrl: backupConfig.whatsappWebhookUrl,
          customPrompt: backupConfig.customPrompt,
          temperature: backupConfig.temperature,
          maxTokens: backupConfig.maxTokens,
          telegramEnabled: backupConfig.telegramEnabled,
          telegramBotToken: backupConfig.telegramBotToken,
          telegramBotUsername: backupConfig.telegramBotUsername,
          telegramBotId: backupConfig.telegramBotId,
          telegramWebhookSecret: backupConfig.telegramWebhookSecret,
          telegramWebhookUrl: backupConfig.telegramWebhookUrl,
          telegramConnected: backupConfig.telegramConnected,
          telegramStatus: backupConfig.telegramStatus,
          telegramMode: backupConfig.telegramMode,
          telegramPhone: backupConfig.telegramPhone,
          telegramSessionData: backupConfig.telegramSessionData,
          telegramPendingCode: backupConfig.telegramPendingCode,
          telegramAuthStatus: backupConfig.telegramAuthStatus,
          emailSenderName: backupConfig.emailSenderName,
          emailSenderAddress: backupConfig.emailSenderAddress,
          smtpHost: backupConfig.smtpHost,
          smtpPort: backupConfig.smtpPort,
          smtpUser: backupConfig.smtpUser,
          smtpPassword: backupConfig.smtpPassword,
          emailDailyQuota: backupConfig.emailDailyQuota,
          emailDailyQuotaUsed: backupConfig.emailDailyQuotaUsed,
          gmailClientId: backupConfig.gmailClientId,
          gmailClientSecret: backupConfig.gmailClientSecret,
          reviewerDestination: backupConfig.reviewerDestination,
          paymentEmail: backupConfig.paymentEmail,
          paymentEmailPassword: backupConfig.paymentEmailPassword,
          paymentEmailProvider: backupConfig.paymentEmailProvider,
          businessLogoFileId: backupConfig.businessLogoFileId,
          businessRUC: backupConfig.businessRUC,
          businessAddress: backupConfig.businessAddress,
          invoicePrefix: backupConfig.invoicePrefix,
          lastInvoiceNumber: backupConfig.lastInvoiceNumber,
          socialFrequency: backupConfig.socialFrequency,
          socialTimezone: backupConfig.socialTimezone,
          socialAllowedStart: backupConfig.socialAllowedStart,
          socialAllowedEnd: backupConfig.socialAllowedEnd,
          socialMinSpacing: backupConfig.socialMinSpacing,
          socialStagger: backupConfig.socialStagger,
          socialNotifyEmail: backupConfig.socialNotifyEmail,
          socialNotifyWhatsapp: backupConfig.socialNotifyWhatsapp,
          socialNotifyPush: backupConfig.socialNotifyPush
        }
      });

      console.log('✅ Audio activado exitosamente');
      
      // 6. Verificar el cambio
      console.log('\n📋 5. Verificando el cambio...');
      const verification = await prisma.botConfig.findUnique({
        where: { businessId: currentConfig.id }
      });

      console.log(`📋 Nuevo estado:`);
      console.log(`   Audio: ${verification.audioEnabled ? '✅' : '❌'}`);
      console.log(`   Auto-reply: ${verification.autoReply ? '✅' : '❌'}`);
      console.log(`   WhatsApp Web: ${verification.whatsappWebEnabled ? '✅' : '❌'}`);

      if (verification.audioEnabled) {
        console.log('\n🎉 ¡ÉXITO! Audio activado correctamente');
        console.log('💡 El bot ahora puede responder con mensajes de audio cuando:');
        console.log('   • El cliente dice "no sé escribir", "envíame en audio", etc.');
        console.log('   • La IA usa el comando [SEND_AUDIO_RESPONSE:mensaje]');
      } else {
        console.log('\n❌ Error: No se pudo activar el audio');
      }

      // 7. Instrucciones de prueba
      console.log('\n📋 6. 🧪 Para probar el audio:');
      console.log('   1. Activa también auto-reply si está desactivado');
      console.log('   2. Envía un mensaje al bot diciendo: "respóndeme en audio"');
      console.log('   3. El bot debería responder con un mensaje de audio');

    } catch (updateError) {
      console.log('❌ Error al actualizar configuración:', updateError.message);
      
      // Restaurar backup si hay error
      console.log('🔄 Restaurando configuración original...');
      try {
        await prisma.botConfig.update({
          where: { businessId: currentConfig.id },
          data: backupConfig
        });
        console.log('✅ Configuración original restaurada');
      } catch (restoreError) {
        console.log('❌ Error al restaurar:', restoreError.message);
      }
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

enableAudioSafely();

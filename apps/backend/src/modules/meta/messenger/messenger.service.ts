import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AiService } from '../../ai/ai.service';
import { MetaService } from '../meta.service';
import axios from 'axios';

@Injectable()
export class MessengerService {
  private readonly logger = new Logger(MessengerService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private metaService: MetaService,
  ) {}

  async handleIncomingMessage(businessId: string, event: any) {
    this.logger.log(`[Messenger] Handling incoming message for business ${businessId}`);

    const senderId = event.sender?.id;
    const message = event.message;
    const messageText = message?.text;

    if (!messageText && !message?.attachments) {
      this.logger.warn('[Messenger] No text or attachments in message');
      return;
    }

    // Guardar mensaje en BD
    const savedMessage = await this.prisma.message.create({
      data: {
        businessId,
        direction: 'INBOUND',
        content: messageText || '[Media message]',
        from: senderId,
        to: event.recipient?.id || '',
        platform: 'MESSENGER',
        platformMessageId: message?.mid,
        platformSenderId: senderId,
        mediaUrl: message?.attachments?.[0]?.payload?.url,
        status: 'DELIVERED',
      },
    });

    // Generar respuesta con AI
    const response = await this.aiService.generateResponse(
      businessId,
      messageText || 'El cliente envió un archivo multimedia',
      senderId,
      {
        platform: 'MESSENGER',
        senderId,
      },
    );

    // Enviar respuesta (implementar envío real a Messenger)
    this.logger.log(`[Messenger] AI response generated: ${response.message.substring(0, 50)}...`);

    // TODO: Implementar envío real a Messenger usando Graph API
    // await this.sendMessageToMessenger(businessId, senderId, response.message);

    return savedMessage;
  }

  async sendMessageToMessenger(businessId: string, recipientId: string, message: string) {
    const connection = await this.metaService.getMetaConnection(businessId);
    
    if (!connection || !connection.messengerEnabled || !connection.messengerAccessToken || !connection.messengerPageId) {
      throw new Error('Messenger is not configured or enabled for this business');
    }

    try {
      const response = await axios.post(
        `https://graph.facebook.com/v19.0/${connection.messengerPageId}/messages`,
        {
          recipient: { id: recipientId },
          message: { text: message },
          messaging_type: 'MESSAGE_TAG',
          tag: 'POST_PURCHASE_UPDATE', // Default tag for generic outreach/campaigns if outside 24h window
        },
        {
          headers: {
            'Authorization': `Bearer ${connection.messengerAccessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(`Failed to send Messenger message: ${error.response?.data?.error?.message || error.message}`);
      throw error;
    }
  }
}


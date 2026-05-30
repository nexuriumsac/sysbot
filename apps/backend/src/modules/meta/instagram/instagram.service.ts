import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AiService } from '../../ai/ai.service';
import { MetaService } from '../meta.service';
import axios from 'axios';

@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private metaService: MetaService,
  ) {}

  async handleIncomingMessage(businessId: string, event: any) {
    this.logger.log(`[Instagram] Handling incoming message for business ${businessId}`);

    const senderId = event.sender?.id;
    const message = event.message;
    const messageText = message?.text;

    if (!messageText && !message?.attachments) {
      this.logger.warn('[Instagram] No text or attachments in message');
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
        platform: 'INSTAGRAM',
        platformMessageId: message?.mid,
        platformSenderId: senderId,
        mediaUrl: message?.attachments?.[0]?.payload?.url,
        status: 'DELIVERED',
      },
    });

    // Generar respuesta con AI (más concisa para Instagram)
    const response = await this.aiService.generateResponse(
      businessId,
      messageText || 'El cliente envió un archivo multimedia',
      senderId,
      {
        platform: 'INSTAGRAM',
        senderId,
      },
    );

    // Enviar respuesta (implementar envío real a Instagram)
    this.logger.log(`[Instagram] AI response generated: ${response.message.substring(0, 50)}...`);

    // TODO: Implementar envío real a Instagram usando Graph API
    // await this.sendMessageToInstagram(businessId, senderId, response.message);

    return savedMessage;
  }

  async sendMessageToInstagram(businessId: string, recipientId: string, message: string) {
    const connection = await this.metaService.getMetaConnection(businessId);
    
    if (!connection || !connection.instagramEnabled || !connection.instagramAccessToken || !connection.instagramAccountId) {
      throw new Error('Instagram is not configured or enabled for this business');
    }

    try {
      const response = await axios.post(
        `https://graph.facebook.com/v19.0/${connection.instagramAccountId}/messages`,
        {
          recipient: { id: recipientId },
          message: { text: message },
        },
        {
          headers: {
            'Authorization': `Bearer ${connection.instagramAccessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(`Failed to send Instagram message: ${error.response?.data?.error?.message || error.message}`);
      throw error;
    }
  }
}


import { Module, forwardRef } from '@nestjs/common';
import { MetaService } from './meta.service';
import { MetaController } from './meta.controller';
import { MetaRouterService } from './meta-router.service';
import { MessengerService } from './messenger/messenger.service';
import { InstagramService } from './instagram/instagram.service';
import { AiModule } from '../ai/ai.module';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    forwardRef(() => AiModule),
    forwardRef(() => WhatsappModule),
  ],
  providers: [
    MetaService,
    MetaRouterService,
    MessengerService,
    InstagramService,
  ],
  controllers: [MetaController],
  exports: [MetaService, MetaRouterService],
})
export class MetaModule {}


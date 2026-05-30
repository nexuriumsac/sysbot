import { Module } from '@nestjs/common';
import { TelephonyController } from './telephony.controller';
import { TwilioService } from './twilio.service';

@Module({
  controllers: [TelephonyController],
  providers: [TwilioService],
  exports: [TwilioService]
})
export class TelephonyModule {}

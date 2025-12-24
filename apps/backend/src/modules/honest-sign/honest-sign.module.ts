import { Module } from '@nestjs/common';
import { HonestSignController } from './honest-sign.controller';
import { HonestSignService } from './honest-sign.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [HonestSignController],
  providers: [HonestSignService],
  exports: [HonestSignService],
})
export class HonestSignModule {}

import { Module } from '@nestjs/common';
import { EgaisController } from './egais.controller';
import { EgaisService } from './egais.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [EgaisController],
  providers: [EgaisService],
  exports: [EgaisService],
})
export class EgaisModule {}

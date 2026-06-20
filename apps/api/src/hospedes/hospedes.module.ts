import { Module } from '@nestjs/common';
import { HospedesController } from './hospedes.controller';
import { HospedesService } from './hospedes.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [HospedesController],
  providers: [HospedesService],
  exports: [HospedesService],
})
export class HospedesModule { }

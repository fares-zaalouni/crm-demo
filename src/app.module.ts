import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './infrastructure/prisma/prisma.service';
import { LeadRepository } from './infrastructure/repositories/leadRepository';
import { LeadController } from './controllers/lead/lead.controller';
import { LeadService } from './services/leadService';
import { ReminderRepository } from './infrastructure/repositories/reminderRepository';
import { NoteRepository } from './infrastructure/repositories/noteRepository';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';


@Module({
  imports: [HttpModule, AuthModule],
  controllers: [AppController, LeadController],
  providers: [AppService, PrismaService, LeadRepository, LeadService, NoteRepository, ReminderRepository],
})
export class AppModule {}

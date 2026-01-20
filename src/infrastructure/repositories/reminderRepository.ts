import { Injectable } from '@nestjs/common';
import { Reminder } from 'generated/prisma/client';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';

@Injectable()
export class ReminderRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Create a reminder
  async create(
    leadId: string,
    title: string,
    message: string | null,
    remindAt: Date
  ): Promise<Reminder> {
    return this.prisma.reminder.create({
      data: { leadId, title, message, remindAt },
    });
  }

  // Find a reminder by ID
  async findById(id: string): Promise<Reminder | null> {
    return this.prisma.reminder.findUnique({ where: { id } });
  }

  // Find all reminders (optionally for a specific lead)
  async findAll(leadId?: string): Promise<Reminder[]> {
    return this.prisma.reminder.findMany({
      where: leadId ? { leadId } : undefined,
      orderBy: { remindAt: 'asc' },
    });
  }

  // Update a reminder
  async update(
    id: string,
    data: Partial<{ title: string; message: string | null; remindAt: Date; completed: boolean }>
  ): Promise<Reminder> {
    return this.prisma.reminder.update({
      where: { id },
      data: { ...data, updatedAt: new Date() },
    });
  }

  // Delete a reminder
  async delete(id: string): Promise<Reminder> {
    return this.prisma.reminder.delete({ where: { id } });
  }
}

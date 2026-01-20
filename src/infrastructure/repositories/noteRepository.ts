import { Injectable } from '@nestjs/common';
import { Note } from 'generated/prisma/client';
import { PrismaService } from 'src/infrastructure/prisma/prisma.service';

@Injectable()
export class NoteRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Create a note
  async create(leadId: string | null, content: string): Promise<Note> {
    return this.prisma.note.create({
      data: { leadId, content },
    });
  }

  // Find a single note by ID
  async findById(id: string): Promise<Note | null> {
    return this.prisma.note.findUnique({ where: { id } });
  }

  // Find all notes (optionally for a specific lead)
  async findAll(leadId?: string): Promise<Note[]> {
    return this.prisma.note.findMany({
      where: leadId ? { leadId } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  // Update a note
  async update(id: string, content: string): Promise<Note> {
    return this.prisma.note.update({
      where: { id },
      data: { content, updatedAt: new Date() },
    });
  }

  // Delete a note
  async delete(id: string): Promise<Note> {
    return this.prisma.note.delete({ where: { id } });
  }
}

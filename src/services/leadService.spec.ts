jest.mock('../prisma/prisma.service'); // prevent real PrismaService

import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { LeadService } from './leadService';

type MockLeadRepository = { findById: jest.Mock };
type MockNoteRepository = { create: jest.Mock };
type MockReminderRepository = { create: jest.Mock };

describe('LeadService', () => {
  let leadService: LeadService;
  let leadRepo: MockLeadRepository;
  let noteRepo: MockNoteRepository;
  let reminderRepo: MockReminderRepository;

  // basic Prisma mock
  const mockPrisma = { $connect: jest.fn(), $disconnect: jest.fn() };

  beforeEach(async () => {
    leadRepo = { findById: jest.fn() };
    noteRepo = { create: jest.fn() };
    reminderRepo = { create: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        LeadService,
        { provide: 'LeadRepository', useValue: leadRepo },
        { provide: 'NoteRepository', useValue: noteRepo },
        { provide: 'ReminderRepository', useValue: reminderRepo },
        { provide: 'PrismaService', useValue: mockPrisma },
      ],
    }).compile();

    leadService = moduleRef.get<LeadService>(LeadService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('addNoteToLead', () => {
    it('throws NotFoundException when lead does not exist', async () => {
      leadRepo.findById.mockResolvedValue(null);

      await expect(
        leadService.addNoteToLead('non-existent-id', 'Some content'),
      ).rejects.toThrow(NotFoundException);
    });

    it('adds a note to an existing lead', async () => {
      const leadId = 'lead-123';
      const content = 'Important follow-up';

      leadRepo.findById.mockResolvedValue({ id: leadId });
      noteRepo.create.mockResolvedValue({ id: 'note-456', leadId, content, createdAt: new Date(), updatedAt: new Date() });

      const result = await leadService.addNoteToLead(leadId, content);

      expect(noteRepo.create).toHaveBeenCalledWith(expect.objectContaining({ leadId, content }));
      expect(result.getContent()).toBe(content);
      expect(result.getLeadId()).toBe(leadId);
    });
  });

  describe('addReminderToLead', () => {
    it('throws NotFoundException when lead does not exist', async () => {
      leadRepo.findById.mockResolvedValue(null);

      await expect(
        leadService.addReminderToLead('non-existent-id', 'Follow up', 'Call client', new Date()),
      ).rejects.toThrow(NotFoundException);
    });

    it('adds a reminder to an existing lead', async () => {
      const leadId = 'lead-123';
      const title = 'Meeting reminder';
      const message = 'Discuss contract details';
      const remindAt = new Date('2026-01-20T14:00:00Z');

      leadRepo.findById.mockResolvedValue({ id: leadId });
      reminderRepo.create.mockResolvedValue({ id: 'reminder-789', leadId, title, message, remindAt, completed: false, createdAt: new Date(), updatedAt: new Date() });

      const result = await leadService.addReminderToLead(leadId, title, message, remindAt);

      expect(reminderRepo.create).toHaveBeenCalledWith(expect.objectContaining({ leadId, title, message, remindAt }));
      expect(result.getTitle()).toBe(title);
      expect(result.getLeadId()).toBe(leadId);
    });
  });
});

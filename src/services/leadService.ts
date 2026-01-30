import { Injectable, NotFoundException } from "@nestjs/common";
import { LeadRepository } from "src/infrastructure/repositories/leadRepository";
import { LeadFilter } from "./filters/lead.filter";
import { LeadStatus } from "src/domain/lead/leadStatus.enum";
import { Lead } from "src/domain/lead/lead";
import { NoteRepository } from "src/infrastructure/repositories/noteRepository";
import { NoteSnapshot } from "src/domain/note/noteSnapshot";
import { Note } from "src/domain/note/note";
import { ReminderSnapshot } from "src/domain/reminder/reminderSnapshot";
import { Reminder } from "src/domain/reminder/reminder";
import { ReminderRepository } from "src/infrastructure/repositories/reminderRepository";


@Injectable()
export class LeadService {
    constructor(
        private readonly leadRepo: LeadRepository,
        private readonly noteRepo: NoteRepository,
        private readonly reminderRepo: ReminderRepository
    ) { }

    createLead(lead: Lead) {
        return this.leadRepo.save(lead)
    }

    getLead(id: string) {
        return this.leadRepo.findById(id)
    }

    findLeads(params: {
        search?: string        // search bar → email contains
        status?: LeadStatus    // combo box
        createdAfter?: Date
        createdBefore?: Date
    }) {
        const filter: LeadFilter = {}

        // email search
        if (params.search?.trim()) {
            filter.email = { contains: params.search }
        }

        // status filter
        if (params.status) {
            filter.status = params.status
        }

        // createdAt range
        if (params.createdAfter || params.createdBefore) {
            filter.createdAt = {}

            if (params.createdAfter) {
                filter.createdAt.after = params.createdAfter
            }

            if (params.createdBefore) {
                filter.createdAt.before = params.createdBefore
            }
        }

        return this.leadRepo.find(filter)
    }

    async transitionLead(leadId: string, nextStatus: LeadStatus): Promise<Lead> {

        const lead = await this.leadRepo.findById(leadId)
        if (!lead) throw new Error(`Lead with id ${leadId} not found`)

        lead.transitionTo(nextStatus)

        return this.leadRepo.save(lead)
    }

    // --- Notes ---

    // Add a note to a lead
    async addNoteToLead(leadId: string, content: string) {
        // Make sure lead exists
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        // Create note entity
        const note = Note.create(content, leadId);

        // Save via repo
        const saved = await this.noteRepo.create(note.getLeadId(), note.getContent());
        return Note.rehydrate(saved as NoteSnapshot);
    }

    // Get all notes for a lead
    async getNotesForLead(leadId: string) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        const notes = await this.noteRepo.findAll(leadId);
        return notes.map(n => Note.rehydrate(n as NoteSnapshot));
    }

    // Update a note for a lead
    async updateNoteForLead(leadId: string, noteId: string, content: string) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        // Ensure note belongs to lead
        const note = await this.noteRepo.findById(noteId);
        if (!note || note.leadId !== leadId) throw new NotFoundException(`Note ${noteId} not found for this lead`);

        const noteEntity = Note.rehydrate(note as NoteSnapshot);
        noteEntity.updateContent(content);

        const updated = await this.noteRepo.update(noteId, noteEntity.getContent());
        return Note.rehydrate(updated as NoteSnapshot);
    }

    // Delete a note for a lead
    async deleteNoteForLead(leadId: string, noteId: string) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        const note = await this.noteRepo.findById(noteId);
        if (!note || note.leadId !== leadId) throw new NotFoundException(`Note ${noteId} not found for this lead`);

        await this.noteRepo.delete(noteId);
    }


    // --- Reminders ---

    async addReminderToLead(
        leadId: string,
        title: string,
        message: string | null,
        remindAt: Date
    ) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        const reminder = Reminder.create(leadId, title, message, remindAt);
        const saved = await this.reminderRepo.create(
            reminder.getLeadId(),
            reminder.getTitle(),
            reminder.getMessage(),
            reminder.getRemindAt()
        );
        return Reminder.rehydrate(saved as ReminderSnapshot);
    }

    async getRemindersForLead(leadId: string) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        const reminders = await this.reminderRepo.findAll(leadId);
        return reminders.map(r => Reminder.rehydrate(r as ReminderSnapshot));
    }

    async updateReminderForLead(
        leadId: string,
        reminderId: string,
        updates: Partial<{ title: string; message: string | null; remindAt: Date; completed: boolean }>
    ) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        const reminder = await this.reminderRepo.findById(reminderId);
        if (!reminder || reminder.leadId !== leadId) throw new NotFoundException(`Reminder ${reminderId} not found for this lead`);

        const reminderEntity = Reminder.rehydrate(reminder as ReminderSnapshot);

        if (updates.title || updates.message || updates.remindAt) {
            reminderEntity.updateDetails(
                updates.title ?? reminderEntity.getTitle(),
                updates.message ?? reminderEntity.getMessage(),
                updates.remindAt ?? reminderEntity.getRemindAt()
            );
        }

        if (updates.completed !== undefined && updates.completed) {
            reminderEntity.markCompleted();
        }

        const updated = await this.reminderRepo.update(reminderId, updates);
        return Reminder.rehydrate(updated as ReminderSnapshot);
    }

    async deleteReminderForLead(leadId: string, reminderId: string) {
        const lead = await this.leadRepo.findById(leadId);
        if (!lead) throw new NotFoundException(`Lead ${leadId} not found`);

        const reminder = await this.reminderRepo.findById(reminderId);
        if (!reminder || reminder.leadId !== leadId) throw new NotFoundException(`Reminder ${reminderId} not found for this lead`);

        await this.reminderRepo.delete(reminderId);
    }

}
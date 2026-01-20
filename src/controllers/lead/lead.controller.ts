import { BadRequestException, Body, Controller, Delete, Get, HttpCode, NotFoundException, Options, Param, Patch, Post, Put, Query, Res, Response } from '@nestjs/common';
import { emit } from 'process';
import { Lead } from 'src/domain/lead/lead';
import { LeadStatus } from 'src/domain/lead/leadStatus.enum';
import { LeadRepository } from 'src/infrastructure/repositories/leadRepository';
import { LeadService } from 'src/services/leadService';

type CreateLeadProp =
    {
        name: string,
        email: string,
    }

@Controller('lead')
export class LeadController {
    constructor(private readonly leadService: LeadService) { }

    @Post()
    create(@Body() createLeadDto: CreateLeadProp) {
        this.leadService.createLead(Lead.create(createLeadDto.name, createLeadDto.email))
    }

    @Get()
    async find(
        @Query('search') search?: string,
        @Query('status') status?: LeadStatus,
        @Query('createdAfter') createdAfter?: string,
        @Query('createdBefore') createdBefore?: string,
    ) {
        const filterParams = {
            search,
            status: status as LeadStatus | undefined,
            createdAfter: createdAfter ? new Date(createdAfter) : undefined,
            createdBefore: createdBefore ? new Date(createdBefore) : undefined,
        }

        return this.leadService.findLeads(filterParams)
    }

    @Patch(':id/status')
    async transitionLead(
        @Param('id') id: string,
        @Body('status') newStatus: LeadStatus
    ) {
        try {
            const lead = await this.leadService.transitionLead(id, newStatus);
            return lead; // returns updated lead
        } catch (err: any) {
            if (err.message.includes('not found')) {
                throw new NotFoundException(err.message);
            } else if (err.message.includes('Invalid transition')) {
                throw new BadRequestException(err.message);
            }
            throw err;
        }
    }

    @Post(':id/notes')
    async addNote(
        @Param('id') leadId: string,
        @Body() body: { content: string }
    ) {
        return this.leadService.addNoteToLead(leadId, body.content);
    }

    // Get all notes for a lead
    @Get(':id/notes')
    async getNotes(@Param('id') leadId: string) {
        return this.leadService.getNotesForLead(leadId);
    }

    // Update a note
    @Patch(':id/notes/:noteId')
    async updateNote(
        @Param('id') leadId: string,
        @Param('noteId') noteId: string,
        @Body() body: { content: string }
    ) {
        return this.leadService.updateNoteForLead(leadId, noteId, body.content);
    }

    // Delete a note
    @Delete(':id/notes/:noteId')
    async deleteNote(
        @Param('id') leadId: string,
        @Param('noteId') noteId: string
    ) {
        return this.leadService.deleteNoteForLead(leadId, noteId);
    }


    // --- Reminders ---

    @Post(':id/reminders')
    async addReminder(
        @Param('id') leadId: string,
        @Body() body: { title: string; message?: string; remindAt: string }
    ) {
        return this.leadService.addReminderToLead(
            leadId,
            body.title,
            body.message ?? null,
            new Date(body.remindAt)
        );
    }

    @Get(':id/reminders')
    async getReminders(@Param('id') leadId: string) {
        return this.leadService.getRemindersForLead(leadId);
    }

    @Patch(':id/reminders/:reminderId')
    async updateReminder(
        @Param('id') leadId: string,
        @Param('reminderId') reminderId: string,
        @Body() body: Partial<{ title: string; message: string; remindAt: string; completed: boolean }>
    ) {
        const updates = { ...body, remindAt: body.remindAt ? new Date(body.remindAt) : undefined };
        return this.leadService.updateReminderForLead(leadId, reminderId, updates);
    }

    @Delete(':id/reminders/:reminderId')
    async deleteReminder(
        @Param('id') leadId: string,
        @Param('reminderId') reminderId: string
    ) {
        return this.leadService.deleteReminderForLead(leadId, reminderId);
    }

}

import { BadRequestException, Body, Controller, Delete, Get, HttpCode, NotFoundException, Options, Param, Patch, Post, Put, Query, Res, Response, UseGuards } from '@nestjs/common';
import { emit } from 'process';
import { KeycloakAuthGuard } from 'src/auth/keycloak.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolesGuard } from 'src/auth/roles.guard';
import { Lead } from 'src/domain/lead/lead';
import { LeadStatus } from 'src/domain/lead/leadStatus.enum';

import { LeadService } from 'src/services/leadService';

type CreateLeadProp =
    {
        name: string,
        email: string,
    }

@Controller('leads')
export class LeadController {
    constructor(private readonly leadService: LeadService) { }

    // ---------- LEADS ----------

    @Roles('SALES')
    @Post()
    create(@Body() dto: CreateLeadProp) {
        return this.leadService.createLead(
            Lead.create(dto.name, dto.email),
        );
    }

    @Roles('SALES', 'VIEWER')
    @Get()
    async find(
        @Query('search') search?: string,
        @Query('status') status?: LeadStatus,
        @Query('createdAfter') createdAfter?: string,
        @Query('createdBefore') createdBefore?: string,
    ) {
        return this.leadService.findLeads({
            search,
            status,
            createdAfter: createdAfter ? new Date(createdAfter) : undefined,
            createdBefore: createdBefore ? new Date(createdBefore) : undefined,
        });
    }

    @Roles('SALES', 'VIEWER')
    @Get(':id')
    async getLead(@Param('id') id: string) {
        const lead = await this.leadService.getLead(id);
        if (!lead) {
            throw new NotFoundException(`Lead with id ${id} not found`);
        }
        return lead;
    }

    @Roles('SALES')
    @Patch(':id/status')
    async transitionLead(
        @Param('id') id: string,
        @Body('status') newStatus: LeadStatus,
    ) {
        try {
            return await this.leadService.transitionLead(id, newStatus);
        } catch (err: any) {
            if (err.message.includes('not found')) {
                throw new NotFoundException(err.message);
            }
            if (err.message.includes('Invalid transition')) {
                throw new BadRequestException(err.message);
            }
            throw err;
        }
    }

    // ---------- NOTES ----------

    @Roles('SALES')
    @Post(':id/notes')
    addNote(
        @Param('id') leadId: string,
        @Body() body: { content: string },
    ) {
        return this.leadService.addNoteToLead(leadId, body.content);
    }

    @Roles('SALES', 'VIEWER')
    @Get(':id/notes')
    getNotes(@Param('id') leadId: string) {
        return this.leadService.getNotesForLead(leadId);
    }

    @Roles('SALES')
    @Patch(':id/notes/:noteId')
    updateNote(
        @Param('id') leadId: string,
        @Param('noteId') noteId: string,
        @Body() body: { content: string },
    ) {
        return this.leadService.updateNoteForLead(
            leadId,
            noteId,
            body.content,
        );
    }

    @Roles('SALES')
    @Delete(':id/notes/:noteId')
    deleteNote(
        @Param('id') leadId: string,
        @Param('noteId') noteId: string,
    ) {
        return this.leadService.deleteNoteForLead(leadId, noteId);
    }

    // ---------- REMINDERS ----------

    @Roles('SALES')
    @Post(':id/reminders')
    addReminder(
        @Param('id') leadId: string,
        @Body() body: { title: string; message?: string; remindAt: string },
    ) {
        return this.leadService.addReminderToLead(
            leadId,
            body.title,
            body.message ?? null,
            new Date(body.remindAt),
        );
    }

    @Roles('SALES', 'VIEWER')
    @Get(':id/reminders')
    getReminders(@Param('id') leadId: string) {
        return this.leadService.getRemindersForLead(leadId);
    }

    @Roles('SALES')
    @Patch(':id/reminders/:reminderId')
    updateReminder(
        @Param('id') leadId: string,
        @Param('reminderId') reminderId: string,
        @Body()
        body: Partial<{
            title: string;
            message: string;
            remindAt: string;
            completed: boolean;
        }>,
    ) {
        return this.leadService.updateReminderForLead(
            leadId,
            reminderId,
            {
                ...body,
                remindAt: body.remindAt
                    ? new Date(body.remindAt)
                    : undefined,
            },
        );
    }

    @Roles('SALES')
    @Delete(':id/reminders/:reminderId')
    deleteReminder(
        @Param('id') leadId: string,
        @Param('reminderId') reminderId: string,
    ) {
        return this.leadService.deleteReminderForLead(
            leadId,
            reminderId,
        );
    }

}

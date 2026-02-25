import { Controller, Get, Post, Param, Query, Body, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { NotesService } from './notes.service';

@ApiTags('Clinical Notes')
@ApiBearerAuth('JWT')
@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) { }

    @Get()
    @ApiOperation({ summary: 'List all clinical notes for the organization' })
    findAll(@Req() req: any, @Query('patientId') patientId?: string) {
        return this.notesService.findAll(req.user?.organizationId ?? 'org-001', patientId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a clinical note by ID' })
    findOne(@Param('id') id: string) {
        return this.notesService.findOne(id);
    }

    @Post(':id/approve')
    @ApiOperation({ summary: 'Approve a clinical note for signing' })
    approve(@Param('id') id: string, @Req() req: any) {
        return this.notesService.approve(id, req.user?.id ?? 'system');
    }

    @Post(':id/sync-to-ehr')
    @ApiOperation({ summary: 'Push an approved note to the connected EHR system' })
    syncToEhr(@Param('id') id: string) {
        return this.notesService.syncToEhr(id);
    }
}

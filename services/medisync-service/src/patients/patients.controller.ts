import { Controller, Get, Post, Body, Param, Query, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PatientsService } from './patients.service';

@ApiTags('Patients')
@ApiBearerAuth('JWT')
@Controller('patients')
export class PatientsController {
    constructor(private readonly patientsService: PatientsService) { }

    @Get()
    @ApiOperation({ summary: 'List all patients in the organization' })
    findAll(@Req() req: any, @Query('search') search?: string) {
        return this.patientsService.findAll(req.user?.organizationId, search);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a patient by ID with related prior auths and claims' })
    findOne(@Param('id') id: string, @Req() req: any) {
        return this.patientsService.findOne(id, req.user?.organizationId);
    }

    @Post()
    @ApiOperation({ summary: 'Create a new patient record' })
    create(@Req() req: any, @Body() body: any) {
        return this.patientsService.create(req.user?.organizationId, body);
    }
}

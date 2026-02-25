import { Controller, Post, Body, Param, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EhrService } from './ehr.service';

@ApiTags('EHR Integration')
@ApiBearerAuth('JWT')
@Controller('ehr')
export class EhrController {
    constructor(private readonly ehrService: EhrService) { }

    @Post('sync/patient')
    @ApiOperation({ summary: 'Sync patient from EHR (Epic FHIR)' })
    async syncPatient(@Req() req: any, @Body() body: { fhirPatientId: string }) {
        const orgId = req.user?.organizationId;
        return this.ehrService.syncPatientFromEpic(orgId, body.fhirPatientId);
    }

    @Post('sync/note/:id')
    @ApiOperation({ summary: 'Push a signed clinical note to EHR DocumentReference' })
    async pushNoteToEhr(@Param('id') noteId: string) {
        return this.ehrService.pushNoteToEhr(noteId);
    }
}

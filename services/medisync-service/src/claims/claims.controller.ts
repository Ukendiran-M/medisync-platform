import {
    Controller, Get, Post, Body, Param, Query, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ClaimsService } from './claims.service';
import { CreateClaimDto, ClaimFilterDto, UpdateClaimStatusDto, SubmitClaimDto } from './dto/claim.dto';

@ApiTags('MediSync - Claims (India)')
@ApiBearerAuth('JWT')
@Controller('v1/medisync/claims')
export class ClaimsController {
    constructor(private readonly service: ClaimsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new claim (cashless or reimbursement)' })
    async create(@Body() dto: CreateClaimDto) {
        return this.service.create('org-id-placeholder', dto);
    }

    @Get()
    @ApiOperation({ summary: 'List claims with filters' })
    async findAll(@Query() filters: ClaimFilterDto) {
        return this.service.findAll('org-id-placeholder', filters);
    }

    @Get('analytics')
    @ApiOperation({ summary: 'Claims revenue analytics' })
    @ApiQuery({ name: 'period', enum: ['month', 'quarter', 'year'], required: false })
    async analytics(@Query('period') period: 'month' | 'quarter' | 'year' = 'month') {
        return this.service.getAnalytics('org-id-placeholder', period);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get claim details' })
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.findOne('org-id-placeholder', id);
    }

    @Post(':id/submit')
    @ApiOperation({ summary: 'Submit claim to insurer/TPA' })
    @HttpCode(HttpStatus.OK)
    async submit(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: SubmitClaimDto,
    ) {
        return this.service.submit('org-id-placeholder', id, dto.forceSubmit);
    }

    @Post(':id/status')
    @ApiOperation({ summary: 'Update claim status (from payer/TPA callback)' })
    @HttpCode(HttpStatus.OK)
    async updateStatus(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateClaimStatusDto,
    ) {
        return this.service.updateStatus('org-id-placeholder', id, dto);
    }
}

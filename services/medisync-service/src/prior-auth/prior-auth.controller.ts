import {
    Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import {
    ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery, ApiCreatedResponse, ApiOkResponse,
} from '@nestjs/swagger';
import { PriorAuthService } from './prior-auth.service';
import {
    CreatePriorAuthDto, UpdatePriorAuthDto, AppealPriorAuthDto, PriorAuthFilterDto,
} from './dto/prior-auth.dto';

// Simulated org context from request (in real setup: from JWT middleware)
const getOrgId = (req: any) => req?.user?.organizationId || 'dummy-org-id';

@ApiTags('MediSync - Prior Authorization')
@ApiBearerAuth('JWT')
@Controller('v1/medisync/prior-authorizations')
export class PriorAuthController {
    constructor(private readonly service: PriorAuthService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new prior authorization request' })
    @ApiCreatedResponse({ description: 'Prior authorization created successfully' })
    async create(@Body() dto: CreatePriorAuthDto) {
        // TODO: extract org from JWT: @Request() req  → req.user.organizationId
        return this.service.create('org-id-placeholder', dto);
    }

    @Get()
    @ApiOperation({ summary: 'List prior authorizations with optional filters' })
    @ApiOkResponse({ description: 'Paginated list of prior authorizations' })
    async findAll(@Query() filters: PriorAuthFilterDto) {
        return this.service.findAll('org-id-placeholder', filters);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a single prior authorization by ID' })
    @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.findOne('org-id-placeholder', id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update prior authorization details' })
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdatePriorAuthDto,
    ) {
        return this.service.update('org-id-placeholder', id, dto);
    }

    @Post(':id/submit')
    @ApiOperation({ summary: 'Submit prior authorization to payer' })
    @HttpCode(HttpStatus.OK)
    async submit(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.submit('org-id-placeholder', id);
    }

    @Post(':id/appeal')
    @ApiOperation({ summary: 'Appeal a denied prior authorization' })
    @HttpCode(HttpStatus.OK)
    async appeal(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: AppealPriorAuthDto,
    ) {
        return this.service.appeal('org-id-placeholder', id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Soft-delete a prior authorization' })
    @HttpCode(HttpStatus.OK)
    async remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.service.remove('org-id-placeholder', id);
    }
}

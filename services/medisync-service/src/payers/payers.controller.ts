import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PayersService } from './payers.service';

@ApiTags('Payers')
@ApiBearerAuth('JWT')
@Controller('payers')
export class PayersController {
    constructor(private readonly payersService: PayersService) { }

    @Get()
    @ApiOperation({ summary: 'List all insurance payers in the system' })
    findAll() {
        return this.payersService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get payer details and rules' })
    findOne(@Param('id') id: string) {
        return this.payersService.findOne(id);
    }

    @Get(':id/rules')
    @ApiOperation({ summary: 'Get payer rules for a specific procedure code' })
    findRules(@Param('id') id: string, @Query('procedureCode') procedureCode: string) {
        return this.payersService.findRulesForProcedure(id, procedureCode);
    }
}

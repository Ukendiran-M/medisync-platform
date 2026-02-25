import { Controller, Get, Query, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@ApiBearerAuth('JWT')
@Controller('analytics')
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('revenue')
    @ApiOperation({ summary: 'Get revenue cycle dashboard metrics' })
    getRevenueDashboard(@Req() req: any) {
        return this.analyticsService.getRevenueDashboard(req.user?.organizationId);
    }

    @Get('approval-trends')
    @ApiOperation({ summary: 'Get daily approval/denial trend data' })
    getApprovalTrends(@Req() req: any, @Query('days') days: string) {
        return this.analyticsService.getApprovalTrends(
            req.user?.organizationId,
            days ? parseInt(days) : 30,
        );
    }

    @Get('denial-reasons')
    @ApiOperation({ summary: 'Get top denial reasons for the organization' })
    getDenialReasons(@Req() req: any) {
        return this.analyticsService.getDenialReasons(req.user?.organizationId);
    }
}

import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';

@ApiTags('Subscriptions')
@ApiBearerAuth('JWT')
@Controller('subscriptions')
export class SubscriptionController {
    constructor(private readonly subscriptionService: SubscriptionService) { }

    @Get('plans')
    @ApiOperation({ summary: 'Get all available subscription plans with pricing' })
    getPlans() {
        return this.subscriptionService.getPlans();
    }

    @Get('plans/:tier')
    @ApiOperation({ summary: 'Get details for a specific subscription tier' })
    getPlanDetails(@Param('tier') tier: any) {
        return this.subscriptionService.getPlanDetails(tier);
    }

    @Post()
    @ApiOperation({ summary: 'Create or upgrade an organization subscription' })
    createSubscription(@Body() body: { organizationId: string; tier: any; razorpayOrderId?: string }) {
        return this.subscriptionService.createSubscription(body.organizationId, body.tier, body.razorpayOrderId);
    }

    @Get(':organizationId/usage')
    @ApiOperation({ summary: 'Get current billing period usage metrics' })
    getUsage(@Param('organizationId') organizationId: string) {
        return this.subscriptionService.getUsage(organizationId);
    }
}

import { Controller, Get, Req } from '@nestjs/common';
import { BillingService } from './billing.service';

@Controller('billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('subscriptions')
  list(@Req() req: any) {
    const userId = req.user?.sub as string;
    return this.billing.listSubscriptions(userId);
  }
}

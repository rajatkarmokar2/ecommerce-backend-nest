import {
  Body,
  Controller,
  Post,
  RawBody,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { type AuthRequest } from '../../common/guards/auth.guard';
import { ApprovePaymentDto } from './dto/approve.dto';
import { ShippingAddressDto } from './dto/shipping-address.dto';
import { Throttle } from '@nestjs/throttler';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('checkout')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async checkout(
    @Req() req: AuthRequest,
    @Body() body: { shippingAddress: ShippingAddressDto },
  ) {
    return await this.paymentService.checkout(
      req.user._id,
      body.shippingAddress,
    );
  }

  @Post('webhook')
  async webhook(@Req() req: Request, @RawBody() body: Buffer) {
    return await this.paymentService.webhook(req, body);
  }

  @Post('approve')
  async approvePayment(
    @Req() req: AuthRequest,
    @Body() body: ApprovePaymentDto,
  ) {
    return await this.paymentService.approvePayment(req.user._id, body);
  }
}

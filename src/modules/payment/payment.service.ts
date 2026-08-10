import { BadRequestException, Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Stripe, { MetadataParam } from 'stripe';
import { CartService } from '../cart/cart.service';
import { OrderService } from '../orders/orders.service';
import { ApprovePaymentDto } from './dto/approve.dto';
import { ShippingAddressDto } from './dto/shipping-address.dto';

interface StripeMetadata extends MetadataParam {
  cartId: string;
  userId: string;
  shippingAddress: string;
}

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    private cartService: CartService,
    private orderService: OrderService,
  ) {
    let stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      throw new BadRequestException('Stripe secret key is not configured');
    }
    this.stripe = new Stripe(stripeSecretKey);
  }

  async checkout(userId: Types.ObjectId, shippingAddress: ShippingAddressDto) {
    const cart = await this.cartService.getCart(userId);

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const clientUrl = this.configService.get<string>('CLIENT_URL');

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: cart.items.map((item) => ({
        price_data: {
          currency: 'inr',
          product_data: {
            name:
              (item.product as { name?: string })?.name ?? 'Unknown Product',
            images: [
              (item.product as { images?: string[] })?.images?.[0] ??
                'https://via.placeholder.com/150',
            ],
            description:
              (item.product as { description?: string })?.description ??
              'No description available',
            metadata: {
              productId:
                (item.product as { _id?: Types.ObjectId })?._id?.toString() ??
                'Unknown Product ID',
            },
            tax_code: 'txcd_99999999', // Replace with the appropriate tax code for your product
            unit_label: 'unit', // Replace with the appropriate unit label for your product
          },
          unit_amount: item.price * 100,
        },
        quantity: item.quantity,
      })),
      success_url: `${clientUrl}${this.configService.get('CLIENT_SUCCESS_URL')}`,
      cancel_url: `${clientUrl}${this.configService.get('CLIENT_CANCEL_URL')}`,
      metadata: {
        cartId: cart._id.toString(),
        userId: userId.toString(),
        shippingAddress: JSON.stringify(shippingAddress),
      } as StripeMetadata,
    });

    console.log('Stripe Checkout Session:', session);

    return {
      success: true,
      url: session.url,
      id: session.id,
    };
  }

  async webhook(req: Request, rawBody: Buffer) {
    const sig = req.headers['stripe-signature'] as string;

    let event: Stripe.Event;

    event = this.stripe.webhooks.constructEvent(
      rawBody,
      sig,
      this.configService.get('STRIPE_WEBHOOK_SECRET') ?? '',
    );

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      console.log('webhook ', session.metadata);

      const metadata = {
        userId: new Types.ObjectId(session.metadata?.userId),
        shippingAddress: JSON.parse(session.metadata?.shippingAddress ?? '{}'),
      };

      await this.orderService.createOrder(
        metadata.userId,
        metadata.shippingAddress,
      );
    }
    return { received: true };
  }

  async approvePayment(userId: Types.ObjectId, body: ApprovePaymentDto) {
    const { sessionId } = body;

    if (!sessionId) {
      throw new BadRequestException('Session ID is required');
    }

    const session = await this.stripe.checkout.sessions.retrieve(sessionId);

    if (!session) {
      throw new BadRequestException('Invalid session ID');
    }

    if (session.payment_status !== 'paid') {
      throw new BadRequestException('Payment not completed');
    }

    const shippingAddress = JSON.parse(
      session?.metadata?.shippingAddress ?? '{}',
    );

    // Create order and clear cart
    const order = await this.orderService.createOrder(userId, shippingAddress);

    return { success: true, data: order };
  }
}

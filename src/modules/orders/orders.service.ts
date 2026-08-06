import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { Cart, CartDocument } from '../cart/schemas/cart.schema';
import { ORDER_STATUS } from 'src/common/enums/order.enum';
import { PAYMENT_STATUS } from 'src/common/enums/payment.enum';
import { ShippingAddressDto } from '../payment/dto/shipping-address.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,

    @InjectModel(Cart.name)
    private readonly cartModel: Model<CartDocument>,
  ) {}

  async getOrders(userId: string) {
    const data = await this.orderModel
      .find({ user: userId })
      .populate('items.product')
      .sort({ createdAt: -1 });
    return { success: true, data };
  }

  async getOrderById(orderId: string) {
    if (!Types.ObjectId.isValid(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }

    const order = await this.orderModel
      .findById(orderId)
      .populate('items.product');

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return { success: true, data: order };
  }

  async createOrder(
    userId: Types.ObjectId,
    shippingAddress: ShippingAddressDto,
  ) {
    const cart = await this.cartModel.findOne({ user: userId });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // map cart → order items
    const items = cart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      price: item.price,
    }));

    const order = await this.orderModel.create({
      user: new Types.ObjectId(userId),
      items,
      shippingAddress,
      status: ORDER_STATUS.pending,
      paymentStatus: PAYMENT_STATUS.pending,
      totalAmount: cart.totalAmount,
    });

    // clear cart after checkout
    cart.items = [];
    await cart.save();

    return { success: true, data: order };
  }

  async updateOrder({
    orderId,
    body,
  }: {
    orderId: Types.ObjectId;
    body: UpdateOrderDto;
  }) {
    if (!Types.ObjectId.isValid(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }

    const order = await this.orderModel.findById(orderId);

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (body.status) {
      order.status = body.status;
    }

    if (body.paymentStatus) {
      order.paymentStatus = body.paymentStatus;
    }

    await order.save();

    return { success: true, data: order };
  }

  async deleteOrder(orderId: Types.ObjectId) {
    if (!Types.ObjectId.isValid(orderId)) {
      throw new BadRequestException('Invalid order ID');
    }

    const deleted = await this.orderModel.findByIdAndDelete(orderId);

    if (!deleted) {
      throw new NotFoundException('Order not found');
    }

    return { message: 'Order deleted successfully' };
  }
}

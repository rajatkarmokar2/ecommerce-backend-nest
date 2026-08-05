// order.schema.ts

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, HydratedDocument } from 'mongoose';
import { ORDER_STATUS } from 'src/common/enums/order.enum';
import { PAYMENT_STATUS } from 'src/common/enums/payment.enum';

export type OrderDocument = HydratedDocument<Order>;

@Schema({ _id: false })
export class OrderItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  product!: Types.ObjectId;

  @Prop({ required: true, min: 1 })
  quantity!: number;

  @Prop({ required: true })
  price!: number;
}

@Schema({ _id: false })
export class ShippingAddress {
  @Prop({ required: true })
  address!: string;

  @Prop({ required: true })
  city!: string;

  @Prop({ required: true })
  postalCode!: string;

  @Prop({ required: true })
  country!: string;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user!: Types.ObjectId;

  @Prop({ type: [OrderItem], required: true })
  items!: OrderItem[];

  @Prop({ default: 0 })
  totalAmount!: number;

  @Prop({
    type: String,
    enum: Object.values(ORDER_STATUS),
    default: ORDER_STATUS.pending,
  })
  status!: ORDER_STATUS;

  @Prop({
    type: String,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.pending,
  })
  paymentStatus!: PAYMENT_STATUS;

  @Prop({ type: ShippingAddress, required: true })
  shippingAddress!: ShippingAddress;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

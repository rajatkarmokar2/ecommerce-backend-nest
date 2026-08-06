import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { OrderService } from './orders.service';
import { UpdateOrderDto } from './dto/update-order.dto';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  getOrders(@Req() req: any) {
    return this.orderService.getOrders(req.user._id);
  }

  @Get(':id')
  getOrderById(@Param('id') id: string) {
    return this.orderService.getOrderById(id);
  }

  @Post() // checkout
  createOrder(@Req() req: any, @Body() body: any) {
    return this.orderService.createOrder(req.user._id, body.shippingAddress);
  }

  @Patch(':id')
  updateOrder(@Param('id') id: Types.ObjectId, @Body() body: UpdateOrderDto) {
    return this.orderService.updateOrder({ orderId: id, body });
  }

  @Delete(':id')
  deleteOrder(@Param('id') id: Types.ObjectId) {
    return this.orderService.deleteOrder(id);
  }
}

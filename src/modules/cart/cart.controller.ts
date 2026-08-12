import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Req,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { type AuthRequest } from '../../common/guards/auth.guard';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@Req() req: AuthRequest) {
    const userId = req.user._id;

    const cart = await this.cartService.getCart(userId);

    return {
      success: true,
      cart,
    };
  }

  @Post('item')
  async addToCart(@Req() req: AuthRequest, @Body() body: AddToCartDto) {
    const userId = req.user._id;

    const cart = await this.cartService.addToCart({ ...body, userId });

    return {
      success: true,
      cart,
    };
  }

  @Patch('item')
  async updateCart(@Req() req: AuthRequest, @Body() body: AddToCartDto) {
    const userId = req.user._id;

    const cart = await this.cartService.updateCartItem({ ...body, userId });

    return {
      success: true,
      cart,
    };
  }

  @Delete('clear')
  async clearCart(@Req() req: AuthRequest) {
    const userId = req.user._id;

    const cart = await this.cartService.clearCart(userId);

    return {
      success: true,
      cart,
    };
  }
}

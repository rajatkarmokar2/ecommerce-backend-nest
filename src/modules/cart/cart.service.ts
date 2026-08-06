// cart.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart } from './schemas/cart.schema';
import { Product } from '../products/schemas/product.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<Cart>,
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async getCart(userId: Types.ObjectId) {
    const cart = await this.cartModel
      .findOne({ user: userId })
      .populate('items.product');

    return cart;
  }

  async addToCart({
    productId,
    userId,
    quantity,
  }: AddToCartDto & { userId: Types.ObjectId }) {
    const product = await this.productModel.findById(productId);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const cart = await this.cartModel.findOne({ user: userId });

    if (!cart) {
      return this.cartModel.create({
        user: userId,
        items: [
          {
            product: new Types.ObjectId(productId),
            quantity,
            price: product.price,
          },
        ],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: new Types.ObjectId(productId),
        quantity,
        price: product.price,
      });
    }

    await cart.save();
    return cart;
  }

  async updateCartItem({
    userId,
    productId,
    quantity,
  }: AddToCartDto & { userId: Types.ObjectId }) {
    const cart = await this.cartModel.findOne({ user: userId });

    if (!cart) throw new NotFoundException('Cart not found');

    const item = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (!item) throw new NotFoundException('Item not found');

    if (quantity <= 0) {
      cart.items = cart.items.filter(
        (item) => item.product.toString() !== productId,
      );
    } else {
      item.quantity = quantity;
    }

    await cart.save();
    return cart;
  }

  async clearCart(userId: Types.ObjectId) {
    const cart = await this.cartModel.findOne({ user: userId });

    if (!cart) throw new NotFoundException('Cart not found');

    cart.items = [];
    await cart.save();

    return cart;
  }
}

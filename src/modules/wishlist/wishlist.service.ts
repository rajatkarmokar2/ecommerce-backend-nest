import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Wishlist,
  WishlistDocument,
} from '../../schemas/wishlist.schema';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name)
    private readonly wishlistModel: Model<WishlistDocument>,
  ) { }

  async getWishlist(userId: string) {
    const wishlist = await this.wishlistModel
      .findOne({
        user: new Types.ObjectId(userId),
      })
      .populate('products')
      .lean();

    if (!wishlist) {
      return {
        success: true,
        data: [],
      };
    }

    return {
      success: true,
      data: wishlist.products,
    };
  }

  async addToWishlist(
    userId: string,
    productId: string,
  ) {
    const userObjectId =
      new Types.ObjectId(userId);

    const productObjectId =
      new Types.ObjectId(productId);

    let wishlist =
      await this.wishlistModel.findOne({
        user: userObjectId,
      });

    if (!wishlist) {
      wishlist =
        await this.wishlistModel.create({
          user: userObjectId,
          products: [productObjectId],
        });

      return {
        success: true,
        message: 'Product added to wishlist',
        data: wishlist,
      };
    }

    const alreadyExists =
      wishlist.products.some(
        (id) =>
          id.toString() ===
          productId,
      );

    if (alreadyExists) {
      throw new ConflictException(
        'Product already exists in wishlist',
      );
    }

    wishlist.products.push(
      productObjectId,
    );

    await wishlist.save();

    return {
      success: true,
      message: 'Product added to wishlist',
      data: wishlist,
    };
  }

  async removeFromWishlist(
    userId: string,
    productId: string,
  ) {
    const wishlist =
      await this.wishlistModel.findOne({
        user: new Types.ObjectId(userId),
      });

    if (!wishlist) {
      throw new NotFoundException(
        'Wishlist not found',
      );
    }

    const originalLength =
      wishlist.products.length;

    wishlist.products =
      wishlist.products.filter(
        (id) =>
          id.toString() !==
          productId,
      );

    if (
      wishlist.products.length ===
      originalLength
    ) {
      throw new NotFoundException(
        'Product not found in wishlist',
      );
    }

    await wishlist.save();

    return {
      success: true,
      message:
        'Product removed from wishlist',
      data: wishlist,
    };
  }

  async clearWishlist(
    userId: string,
  ) {
    const wishlist =
      await this.wishlistModel.findOne({
        user: new Types.ObjectId(userId),
      });

    if (!wishlist) {
      return {
        success: true,
        message: 'Wishlist already empty',
      };
    }

    wishlist.products = [];

    await wishlist.save();

    return {
      success: true,
      message: 'Wishlist cleared',
      data: wishlist,
    };
  }

  async isInWishlist(
    userId: string,
    productId: string,
  ) {
    const wishlist =
      await this.wishlistModel.findOne({
        user: new Types.ObjectId(userId),
        products: new Types.ObjectId(
          productId,
        ),
      });

    return {
      success: true,
      isWishlisted: !!wishlist,
    };
  }
}
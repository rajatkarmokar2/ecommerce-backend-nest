import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../../schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async create(product: Partial<Product>) {
    const data = await this.productModel.create(product);
    return { success: true, data };
  }

  async findAll(page: number, limit: number, search: string) {
    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.productModel
        .find(query)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.productModel.countDocuments(query),
    ]);

    return {
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    };
  }

  async findOne(id: string) {
    try {
      const data = await this.productModel.findById(id);

      if (!data) {
        throw new NotFoundException('Product not found');
      }

      return { success: true, data };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new NotFoundException('Product not found');
    }
  }

  async update(id: string, product: Partial<Product>) {
    try {
      const data = await this.productModel.findByIdAndUpdate(id, product, {
        new: true,
        runValidators: true,
      });

      if (!data) {
        throw new NotFoundException('Product not found');
      }

      return { success: true, data };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new NotFoundException('Product not found');
    }
  }

  async remove(id: string) {
    try {
      const data = await this.productModel.findByIdAndDelete(id);

      if (!data) {
        throw new NotFoundException('Product not found');
      }

      return { success: true, message: 'Product deleted successfully' };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new NotFoundException('Product not found');
    }
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../../schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
  ) { }

  async create(product: Partial<Product>) {
    const data = await this.productModel.create(product);
    return { success: true, data };
  }

  async findAll({
    page,
    limit,
    search,
    featured,
    category,
    rating,
    minPrice,
    maxPrice,
    sort,
  }: {
    page: number;
    limit: number;
    search?: string;
    featured?: boolean;
    category?: string;
    rating?: number;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }) {
    const query: any = {};

    // Search
    if (search) {
      query.$or = [
        {
          name: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          description: {
            $regex: search,
            $options: 'i',
          },
        },
      ];
    }

    // Featured products
    if (featured !== undefined) {
      query.featured = featured;
    }

    // Category
    if (category) {
      query.category = {
        $regex: category,
        $options: 'i',
      };
    }

    // Rating
    if (rating !== undefined) {
      query.rating = {
        $gte: rating,
      };
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};

      if (minPrice !== undefined) {
        query.price.$gte = minPrice;
      }

      if (maxPrice !== undefined) {
        query.price.$lte = maxPrice;
      }
    }

    // Sorting
    let sortQuery: Record<string, 1 | -1> = {};

    switch (sort) {
      case 'price_asc':
        sortQuery = { price: 1 };
        break;

      case 'price_desc':
        sortQuery = { price: -1 };
        break;

      case 'rating':
        sortQuery = { rating: -1 };
        break;

      case 'newest':
        sortQuery = { createdAt: -1 };
        break;

      case 'relevance':
      default:
        sortQuery = { createdAt: -1 };
        break;
    }

    const [data, total] = await Promise.all([
      this.productModel
        .find(query)
        .sort(sortQuery)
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

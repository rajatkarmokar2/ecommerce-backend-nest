import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { ROLES } from 'src/common/enums/role.enum';

@Controller('products')
@Roles(ROLES.ADMIN, ROLES.USER)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Roles(ROLES.ADMIN)
  @Post()
  createProduct(@Body() body: CreateProductDto) {
    return this.productsService.create(body);
  }

  @Get()
  getProducts(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(
      String(query.page ?? 1),
      String(query.limit ?? 10),
      query.search ?? '',
    );
  }

  @Roles(ROLES.ADMIN)
  @Get(':id')
  getProductById(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Roles(ROLES.ADMIN)
  @Patch(':id')
  updateProduct(@Param('id') id: string, @Body() body: UpdateProductDto) {
    return this.productsService.update(id, body);
  }

  @Roles(ROLES.ADMIN)
  @Delete(':id')
  deleteProduct(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}

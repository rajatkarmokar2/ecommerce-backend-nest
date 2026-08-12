import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { ROLES } from 'src/common/enums/role.enum';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from 'src/config/multer.config';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { ParseObjectIdPipe } from 'src/common/pipes/parse-object-id.pipe';

@ApiTags('Products')
@Controller('products')
@Roles(ROLES.ADMIN, ROLES.USER)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Roles(ROLES.ADMIN)
  @Post()
  createProduct(@Body() body: CreateProductDto) {
    return this.productsService.create(body);
  }

  @Public()
  @Get()
  getProducts(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query.page, query.limit, query.search);
  }
  
  @Public()
  @Get(':id')
  getProductById(@Param('id', ParseObjectIdPipe) id: string) {
    return this.productsService.findOne(id);
  }

  @Roles(ROLES.ADMIN)
  @Patch(':id')
  updateProduct(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateProductDto,
  ) {
    return this.productsService.update(id, body);
  }

  @Roles(ROLES.ADMIN)
  @Delete(':id')
  deleteProduct(@Param('id', ParseObjectIdPipe) id: string) {
    return this.productsService.remove(id);
  }

  @Roles(ROLES.ADMIN)
  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', multerOptions('products')))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return {
      success: true,
      path: `/uploads/products/${file.filename}`,
    };
  }
}

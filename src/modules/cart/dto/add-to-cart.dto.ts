import { IsMongoId, IsInt, Min } from 'class-validator';
import { ApiProperty } from 'node_modules/@nestjs/swagger/dist/decorators/api-property.decorator';

export class AddToCartDto {
  @ApiProperty({ example: '507f1f77c010000000000000' })
  @IsMongoId()
  productId!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(0)
  quantity!: number;
}

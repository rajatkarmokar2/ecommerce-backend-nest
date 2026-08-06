import { IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from 'node_modules/@nestjs/swagger/dist/decorators/api-property.decorator';
import { ORDER_STATUS } from 'src/common/enums/order.enum';
import { PAYMENT_STATUS } from 'src/common/enums/payment.enum';

export class UpdateOrderDto {
  @ApiProperty({ example: 'pending' })
  @IsOptional()
  @IsEnum(ORDER_STATUS)
  status!: ORDER_STATUS;

  @ApiProperty({ example: 'pending' })
  @IsEnum(PAYMENT_STATUS)
  paymentStatus!: PAYMENT_STATUS;
}

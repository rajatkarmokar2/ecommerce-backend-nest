import { IsOptional, IsEnum } from 'class-validator';

export class UpdateOrderDto {
  @IsOptional()
  @IsEnum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsEnum(['pending', 'paid', 'failed'])
  paymentStatus?: string;
}

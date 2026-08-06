import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ApprovePaymentDto {
  @ApiProperty({ example: 'cs_test_a1b2c3d4e5f6g7h8i9j0' })
  @IsString()
  sessionId!: string;
}

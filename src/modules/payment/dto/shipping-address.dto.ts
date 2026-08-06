import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ShippingAddressDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  name!: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  address!: string;

  @ApiProperty({ example: 'Mumbai' })
  @IsString()
  city!: string;

  @ApiProperty({ example: 'MH' })
  @IsString()
  state!: string;

  @ApiProperty({ example: '400001' })
  @IsString()
  postalCode!: string;

  @ApiProperty({ example: 'India' })
  @IsString()
  country!: string;
}

/*
name: user?.name || "",
email: user?.email || "",
address: "123 Main Street",
city: "Mumbai",
postalCode: "400001",
country: "India",
*/

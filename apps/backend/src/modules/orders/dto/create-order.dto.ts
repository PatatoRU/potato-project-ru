import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  IsDateString,
  IsObject,
  IsBoolean,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

// Local enum definitions to replace Prisma client imports
export enum OrderType {
  DELIVERY = 'DELIVERY',
  PICKUP = 'PICKUP',
  TAKEAWAY = 'TAKEAWAY',
}

export enum PaymentMethod {
  CARD = 'CARD',
  SBP = 'SBP',
  CASH = 'CASH',
  BONUS = 'BONUS',
  ONLINE_WALLET = 'ONLINE_WALLET',
}

interface ModifierOption {
  id: string;
  name: string;
  price: number;
  selected: boolean;
}

interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  options: ModifierOption[];
}

class OrderItemDto {
  @ApiProperty()
  @IsString()
  productId: string;

  @ApiProperty()
  @IsNumber()
  quantity: number;

  @ApiProperty()
  @IsNumber()
  price: number;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  modifiers?: ModifierGroup[];
}

export class CreateOrderDto {
  @ApiProperty({ enum: OrderType })
  @IsEnum(OrderType)
  type: OrderType;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deliveryAddress?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  restaurantId?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  deliveryTime?: string;

  @ApiProperty()
  @IsNumber()
  subtotal: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  deliveryFee?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  discount?: number;

  @ApiProperty()
  @IsNumber()
  total: number;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  comment?: string;

  @ApiProperty({ type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}

import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(private customersService: CustomersService) {}

  @Public()
  @Post('find-or-create')
  @ApiOperation({ summary: 'Найти или создать клиента по номеру телефона' })
  async findOrCreateByPhone(@Body('phone') phone: string) {
    return this.customersService.findOrCreateByPhone(phone);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Получить данные клиента' })
  async getCustomer(@Param('id') id: string) {
    return this.customersService.findOrCreateByPhone(''); // TODO: Исправить
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Обновить данные клиента' })
  async updateCustomer(
    @Param('id') id: string,
    @Body() data: { firstName?: string; lastName?: string; email?: string },
  ) {
    return this.customersService.updateCustomer(id, data);
  }
}

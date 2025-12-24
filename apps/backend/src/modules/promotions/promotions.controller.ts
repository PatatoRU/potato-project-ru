import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PromotionsService } from './promotions.service';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('promotions')
@Controller('promotions')
export class PromotionsController {
  constructor(private promotionsService: PromotionsService) {}

  @Public()
  @Get('active')
  @ApiOperation({ summary: 'Получить активные акции' })
  async getActivePromotions() {
    return this.promotionsService.getActivePromotions();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('apply')
  @ApiOperation({ summary: 'Применить акцию к заказу' })
  async applyPromotion(
    @Body('orderTotal') orderTotal: number,
    @Body('promotionCode') promotionCode?: string,
  ) {
    return this.promotionsService.applyPromotion(orderTotal, promotionCode);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('bonus/apply')
  @ApiOperation({ summary: 'Применить списание баллов' })
  async applyBonusPoints(
    @Body('userId') userId: string,
    @Body('pointsToUse') pointsToUse: number,
    @Body('orderTotal') orderTotal: number,
  ) {
    return this.promotionsService.applyBonusPoints(userId, pointsToUse, orderTotal);
  }
}

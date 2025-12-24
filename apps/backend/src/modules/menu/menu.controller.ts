import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('menu')
@Controller('menu')
export class MenuController {
  constructor(private menuService: MenuService) {}

  @Public()
  @Get('categories')
  @ApiOperation({ summary: 'Получить все категории меню' })
  async getCategories() {
    return this.menuService.findAllCategories();
  }

  @Public()
  @Get('groups')
  @ApiOperation({ summary: 'Получить все группы товаров' })
  async getGroups() {
    return this.menuService.findAllGroups();
  }

  @Public()
  @Get('products')
  @ApiOperation({ summary: 'Получить все товары с фильтрами' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'groupId', required: false })
  @ApiQuery({ name: 'isVegetarian', required: false, type: Boolean })
  @ApiQuery({ name: 'isSpicy', required: false, type: Boolean })
  @ApiQuery({ name: 'isNew', required: false, type: Boolean })
  @ApiQuery({ name: 'isPopular', required: false, type: Boolean })
  async getProducts(
    @Query('categoryId') categoryId?: string,
    @Query('groupId') groupId?: string,
    @Query('isVegetarian') isVegetarian?: string,
    @Query('isSpicy') isSpicy?: string,
    @Query('isNew') isNew?: string,
    @Query('isPopular') isPopular?: string,
  ) {
    const filters: any = {};
    if (categoryId) filters.categoryId = categoryId;
    if (groupId) filters.groupId = groupId;
    if (isVegetarian === 'true') filters.isVegetarian = true;
    if (isSpicy === 'true') filters.isSpicy = true;
    if (isNew === 'true') filters.isNew = true;
    if (isPopular === 'true') filters.isPopular = true;

    return this.menuService.findAllProducts(filters);
  }

  @Public()
  @Get('products/:id')
  @ApiOperation({ summary: 'Получить товар по ID' })
  async getProduct(@Param('id') id: string) {
    return this.menuService.findOneProduct(id);
  }
}

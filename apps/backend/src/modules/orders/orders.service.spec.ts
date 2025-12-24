import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RecipesService } from '../recipes/recipes.service';
import { KitchenGateway } from '../kitchen/kitchen.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto, OrderType, PaymentMethod } from './dto/create-order.dto';

describe('OrdersService', () => {
  let service: OrdersService;
  let prismaService: any;
  let recipesService: RecipesService;
  let kitchenGateway: KitchenGateway;
  let notificationsService: NotificationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: PrismaService,
          useValue: {
            order: {
              create: jest.fn(),
              findMany: jest.fn(),
              findFirst: jest.fn(),
            },
          },
        },
        {
          provide: RecipesService,
          useValue: {
            checkIngredientsAvailability: jest.fn(),
            writeOffIngredients: jest.fn(),
          },
        },
        {
          provide: KitchenGateway,
          useValue: {
            notifyNewOrder: jest.fn(),
          },
        },
        {
          provide: NotificationsService,
          useValue: {
            notifyNewOrder: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prismaService = module.get<any>(PrismaService);
    recipesService = module.get<RecipesService>(RecipesService);
    kitchenGateway = module.get<KitchenGateway>(KitchenGateway);
    notificationsService = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an order successfully', async () => {
      const userId = 'user-123';
      const createOrderDto: CreateOrderDto = {
        type: OrderType.DELIVERY,
        deliveryAddress: 'ул. Ленина, 1',
        subtotal: 1000,
        total: 1000,
        paymentMethod: PaymentMethod.CARD,
        items: [
          {
            productId: 'product-1',
            quantity: 1,
            price: 1000,
          },
        ],
      };

      // Mock проверки ингредиентов
      jest.spyOn(recipesService, 'checkIngredientsAvailability').mockResolvedValue({
        available: true,
        missing: [],
      });

      // Mock создания заказа
      const mockOrder = {
        id: 'order-1',
        userId,
        orderNumber: 'ORD-123456789',
        type: createOrderDto.type,
        status: 'CONFIRMED' as any,
        deliveryAddress: createOrderDto.deliveryAddress || null,
        restaurantId: null,
        deliveryTime: null,
        readyAt: null,
        deliveredAt: null,
        subtotal: createOrderDto.subtotal as any,
        deliveryFee: 0 as any,
        discount: 0 as any,
        bonusPointsUsed: 0,
        bonusPointsEarned: 0,
        total: createOrderDto.total as any,
        paymentMethod: createOrderDto.paymentMethod,
        paymentStatus: 'PAID' as any,
        paymentId: null,
        comment: null,
        adminComment: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        items: [
          {
            productId: 'product-1',
            quantity: 1,
            price: 1000,
            product: {
              id: 'product-1',
              name: 'Бургер',
            },
          },
        ],
      };

      jest.spyOn(prismaService.order, 'create').mockResolvedValue(mockOrder);

      // Mock списания ингредиентов
      jest.spyOn(recipesService, 'writeOffIngredients').mockResolvedValue(true);

      const result = await service.create(userId, createOrderDto);

      expect(result).toEqual(mockOrder);
      expect(recipesService.checkIngredientsAvailability).toHaveBeenCalled();
      expect(prismaService.order.create).toHaveBeenCalled();
      expect(recipesService.writeOffIngredients).toHaveBeenCalled();
      expect(kitchenGateway.notifyNewOrder).toHaveBeenCalledWith(mockOrder);
      expect(notificationsService.notifyNewOrder).toHaveBeenCalledWith(mockOrder);
    });

    it('should throw error when ingredients are not available', async () => {
      const userId = 'user-123';
      const createOrderDto: CreateOrderDto = {
        type: OrderType.DELIVERY,
        subtotal: 1000,
        total: 1000,
        paymentMethod: PaymentMethod.CARD,
        items: [
          {
            productId: 'product-1',
            quantity: 1,
            price: 1000,
          },
        ],
      };

      // Mock проверки ингредиентов - недостаточно
      jest.spyOn(recipesService, 'checkIngredientsAvailability').mockResolvedValue({
        available: false,
        missing: [
          {
            ingredient: 'Булочка',
            required: 1,
            available: 0,
          },
        ],
      });

      await expect(service.create(userId, createOrderDto)).rejects.toThrow(
        'Недостаточно ингредиентов',
      );
    });
  });

  describe('findAll', () => {
    it('should return all orders for a user', async () => {
      const userId = 'user-123';
      const mockOrders = [
        {
          id: 'order-1',
          userId,
          orderNumber: 'ORD-123',
          type: OrderType.DELIVERY,
          status: 'CONFIRMED' as any,
          deliveryAddress: null,
          restaurantId: null,
          deliveryTime: null,
          readyAt: null,
          deliveredAt: null,
          subtotal: 1000 as any,
          deliveryFee: 0 as any,
          discount: 0 as any,
          bonusPointsUsed: 0,
          bonusPointsEarned: 0,
          total: 1000 as any,
          paymentMethod: PaymentMethod.CARD,
          paymentStatus: 'PAID' as any,
          paymentId: null,
          comment: null,
          adminComment: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      jest.spyOn(prismaService.order, 'findMany').mockResolvedValue(mockOrders);

      const result = await service.findAll(userId);

      expect(result).toEqual(mockOrders);
      expect(prismaService.order.findMany).toHaveBeenCalledWith({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });

  describe('findOne', () => {
    it('should return a single order by id', async () => {
      const userId = 'user-123';
      const orderId = 'order-123';
      const mockOrder = {
        id: orderId,
        userId,
        orderNumber: 'ORD-123',
        type: OrderType.DELIVERY,
        status: 'CONFIRMED' as any,
        deliveryAddress: null,
        restaurantId: null,
        deliveryTime: null,
        readyAt: null,
        deliveredAt: null,
        subtotal: 1000 as any,
        deliveryFee: 0 as any,
        discount: 0 as any,
        bonusPointsUsed: 0,
        bonusPointsEarned: 0,
        total: 1000 as any,
        paymentMethod: PaymentMethod.CARD,
        paymentStatus: 'PAID' as any,
        paymentId: null,
        comment: null,
        adminComment: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prismaService.order, 'findFirst').mockResolvedValue(mockOrder);

      const result = await service.findOne(orderId, userId);

      expect(result).toEqual(mockOrder);
      expect(prismaService.order.findFirst).toHaveBeenCalledWith({
        where: { id: orderId, userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });
  });
});

import { Injectable } from '@nestjs/common';

export enum Permission {
  // Товары
  PRODUCT_VIEW = 'product:view',
  PRODUCT_CREATE = 'product:create',
  PRODUCT_EDIT = 'product:edit',
  PRODUCT_DELETE = 'product:delete',
  
  // Заказы
  ORDER_VIEW = 'order:view',
  ORDER_CREATE = 'order:create',
  ORDER_EDIT = 'order:edit',
  ORDER_CANCEL = 'order:cancel',
  
  // Склад
  WAREHOUSE_VIEW = 'warehouse:view',
  WAREHOUSE_EDIT = 'warehouse:edit',
  
  // Касса
  CASHIER_OPERATE = 'cashier:operate',
  CASHIER_SHIFT = 'cashier:shift',
  
  // Кухня
  KITCHEN_VIEW = 'kitchen:view',
  KITCHEN_UPDATE_STATUS = 'kitchen:update_status',
  
  // Отчеты
  REPORT_VIEW = 'report:view',
  REPORT_EXPORT = 'report:export',
  
  // Настройки
  SETTINGS_VIEW = 'settings:view',
  SETTINGS_EDIT = 'settings:edit',
  
  // Пользователи
  USER_VIEW = 'user:view',
  USER_CREATE = 'user:create',
  USER_EDIT = 'user:edit',
  USER_DELETE = 'user:delete',
}

// Права для каждой роли
const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  ADMIN: Object.values(Permission), // Все права
  MANAGER: [
    Permission.PRODUCT_VIEW,
    Permission.PRODUCT_CREATE,
    Permission.PRODUCT_EDIT,
    Permission.ORDER_VIEW,
    Permission.ORDER_CREATE,
    Permission.ORDER_EDIT,
    Permission.ORDER_CANCEL,
    Permission.WAREHOUSE_VIEW,
    Permission.WAREHOUSE_EDIT,
    Permission.CASHIER_OPERATE,
    Permission.CASHIER_SHIFT,
    Permission.KITCHEN_VIEW,
    Permission.REPORT_VIEW,
    Permission.USER_VIEW,
    Permission.USER_CREATE,
    Permission.USER_EDIT,
  ],
  CHEF: [
    Permission.PRODUCT_VIEW,
    Permission.ORDER_VIEW,
    Permission.KITCHEN_VIEW,
    Permission.KITCHEN_UPDATE_STATUS,
    Permission.WAREHOUSE_VIEW,
  ],
  CASHIER: [
    Permission.PRODUCT_VIEW,
    Permission.ORDER_VIEW,
    Permission.ORDER_CREATE,
    Permission.CASHIER_OPERATE,
    Permission.KITCHEN_VIEW,
  ],
  CUSTOMER: [
    Permission.PRODUCT_VIEW,
    Permission.ORDER_VIEW,
    Permission.ORDER_CREATE,
  ],
};

@Injectable()
export class PermissionsService {
  /**
   * Проверить, есть ли у пользователя право
   */
  hasPermission(userRole: string, permission: Permission): boolean {
    const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
    return rolePermissions.includes(permission);
  }

  /**
   * Получить все права роли
   */
  getRolePermissions(role: string): Permission[] {
    return ROLE_PERMISSIONS[role] || [];
  }

  /**
   * Проверить несколько прав
   */
  hasAnyPermission(userRole: string, permissions: Permission[]): boolean {
    return permissions.some((permission) => this.hasPermission(userRole, permission));
  }

  /**
   * Проверить все права
   */
  hasAllPermissions(userRole: string, permissions: Permission[]): boolean {
    return permissions.every((permission) => this.hasPermission(userRole, permission));
  }
}

import { useState } from 'react';

interface CustomerSelectorProps {
  phone: string;
  onPhoneChange: (phone: string) => void;
  customer?: {
    id: string;
    phone: string;
    firstName?: string;
    lastName?: string;
    bonusPoints: number;
  } | null;
}

export function CustomerSelector({ phone, onPhoneChange, customer }: CustomerSelectorProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-xl font-bold mb-4">Клиент</h2>
      <input
        type="tel"
        value={phone}
        onChange={(e) => onPhoneChange(e.target.value)}
        placeholder="Номер телефона"
        className="w-full input mb-4"
      />
      {customer && (
        <div className="p-3 bg-gray-50 rounded">
          <div className="font-medium">
            {customer.firstName} {customer.lastName}
          </div>
          <div className="text-sm text-gray-600">{customer.phone}</div>
          <div className="text-sm text-primary font-medium mt-1">
            Баллов: {customer.bonusPoints}
          </div>
        </div>
      )}
    </div>
  );
}

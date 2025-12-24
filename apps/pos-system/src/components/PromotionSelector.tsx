interface PromotionSelectorProps {
  promotionCode: string;
  onPromotionCodeChange: (code: string) => void;
  bonusPointsToUse: number;
  onBonusPointsChange: (points: number) => void;
  customerBonusPoints: number;
}

export function PromotionSelector({
  promotionCode,
  onPromotionCodeChange,
  bonusPointsToUse,
  onBonusPointsChange,
  customerBonusPoints,
}: PromotionSelectorProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-xl font-bold mb-4">Акции и скидки</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Промокод:</label>
          <input
            type="text"
            value={promotionCode}
            onChange={(e) => onPromotionCodeChange(e.target.value)}
            placeholder="Введите промокод"
            className="w-full input"
          />
        </div>

        {customerBonusPoints > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">
              Списать баллов (доступно: {customerBonusPoints}):
            </label>
            <input
              type="number"
              value={bonusPointsToUse}
              onChange={(e) => onBonusPointsChange(parseInt(e.target.value) || 0)}
              min={0}
              max={customerBonusPoints}
              className="w-full input"
            />
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
}

export function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (!isListening) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      // Если нажата Enter, значит штрих-код отсканирован
      if (e.key === 'Enter') {
        const barcode = (e.target as HTMLInputElement)?.value;
        if (barcode) {
          onScan(barcode);
          (e.target as HTMLInputElement).value = '';
        }
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [isListening, onScan]);

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center gap-4">
        <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
        <span className="font-medium">
          {isListening ? 'Сканер активен' : 'Сканер неактивен'}
        </span>
        <button
          onClick={() => setIsListening(!isListening)}
          className="ml-auto px-4 py-2 bg-primary text-white rounded hover:bg-opacity-90"
        >
          {isListening ? 'Остановить' : 'Запустить'}
        </button>
      </div>
      <input
        type="text"
        className="w-full mt-2 input"
        placeholder="Отсканируйте штрих-код или введите вручную"
        autoFocus
      />
    </div>
  );
}

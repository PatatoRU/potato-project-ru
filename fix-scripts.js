const fs = require('fs');
const path = require('path');

const baseScripts = {
  'dev': 'next dev', // или 'nodemon src/index.ts' для бэкенда
  'build': 'next build',
  'start': 'next start',
  'lint': 'eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0',
  'type-check': 'tsc --noEmit'
};

// Находим все package.json
const packageFiles = [
  'apps/admin-dashboard/package.json',
  'apps/backend/package.json',
  'apps/courier-app/package.json',
  'apps/kds/package.json',
  'apps/mobile-client/package.json',
  'apps/owner-dashboard/package.json',
  'apps/pos-system/package.json',
  'apps/web-client/package.json',
  'packages/shared-types/package.json',
  'package.json'
];

packageFiles.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    const pkg = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    if (!pkg.scripts) pkg.scripts = {};

    // Добавляем недостающие скрипты
    Object.keys(baseScripts).forEach(script => {
      if (!pkg.scripts[script]) {
        pkg.scripts[script] = baseScripts[script];
        console.log(`✓ Добавлен скрипт '${script}' в ${filePath}`);
      }
    });

    // Сохраняем обратно
    fs.writeFileSync(filePath, JSON.stringify(pkg, null, 2));
  }
});

console.log('✅ Все скрипты обновлены!');

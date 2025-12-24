// analyze-full.js - Полный скрипт анализа для Windows
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { promisify } = require('util');

const readFile = promisify(fs.readFile);
const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

// Конфигурация
const PROJECT_ROOT = process.cwd();
const IGNORE_DIRS = ['node_modules', '.git', '.next', '.nuxt', 'dist', 'build', '.output'];
const IS_WINDOWS = process.platform === 'win32';

// Цвета для консоли
const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

function colorize(text, color) {
  return `${COLORS[color]}${text}${COLORS.reset}`;
}

async function analyzeProject() {
  console.log(colorize('🔍 Анализ проекта "Картошкару"...\n', 'cyan'));
  console.log(colorize(`📁 Корневая директория: ${PROJECT_ROOT}\n`, 'gray'));
  
  const results = {
    errors: [],
    warnings: [],
    info: []
  };

  // Выполняем проверки последовательно
  await checkProjectStructure(results);
  await checkPackageFiles(results);
  await checkDependenciesSimple(results);
  await checkPrisma(results);
  await checkReactVersions(results);
  await checkNetworkIssues(results);
  await checkConfigs(results);
  
  // Вывод результатов
  printResults(results);
}

async function checkProjectStructure(results) {
  console.log(colorize('📂 Проверка структуры проекта...', 'blue'));
  
  try {
    const items = await readdir(PROJECT_ROOT);
    
    // Проверяем наличие ключевых файлов
    const requiredFiles = ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml'];
    const missingFiles = [];
    
    for (const file of requiredFiles) {
      if (!items.includes(file)) {
        missingFiles.push(file);
      }
    }
    
    if (missingFiles.length > 0) {
      results.warnings.push({
        type: 'СТРУКТУРА',
        message: `Отсутствуют важные файлы: ${missingFiles.join(', ')}`,
        file: PROJECT_ROOT,
        severity: 'medium'
      });
    }
    
    // Проверяем наличие apps директории
    if (items.includes('apps')) {
      console.log(colorize('  ✓ Найдена директория apps', 'green'));
    } else {
      results.errors.push({
        type: 'СТРУКТУРА',
        message: 'Отсутствует директория apps',
        file: path.join(PROJECT_ROOT, 'apps'),
        severity: 'high'
      });
    }
    
    // Проверяем наличие backend
    const backendPath = path.join(PROJECT_ROOT, 'apps', 'backend');
    if (fs.existsSync(backendPath)) {
      console.log(colorize('  ✓ Найден backend', 'green'));
    }
    
  } catch (error) {
    results.errors.push({
      type: 'ОШИБКА СИСТЕМЫ',
      message: `Не удалось прочитать директорию: ${error.message}`,
      file: PROJECT_ROOT,
      severity: 'high'
    });
  }
}

async function checkPackageFiles(results) {
  console.log(colorize('📦 Проверка package.json файлов...', 'blue'));
  
  try {
    const packageFiles = await findFiles(PROJECT_ROOT, 'package.json');
    console.log(colorize(`  ✓ Найдено ${packageFiles.length} package.json файлов`, 'green'));
    
    for (const pkgFile of packageFiles) {
      try {
        const content = await readFile(pkgFile, 'utf8');
        const pkg = JSON.parse(content);
        const relativePath = path.relative(PROJECT_ROOT, pkgFile);
        
        // Базовые проверки
        if (!pkg.name) {
          results.warnings.push({
            type: 'PACKAGE_JSON',
            message: 'Отсутствует поле "name"',
            file: relativePath,
            severity: 'low'
          });
        }
        
        if (!pkg.version) {
          results.warnings.push({
            type: 'PACKAGE_JSON',
            message: 'Отсутствует поле "version"',
            file: relativePath,
            severity: 'low'
          });
        }
        
        // Проверка скриптов
        if (pkg.scripts) {
          const requiredScripts = ['dev', 'build', 'start'];
          const missingScripts = requiredScripts.filter(script => !pkg.scripts[script]);
          
          if (missingScripts.length > 0) {
            results.info.push({
              type: 'PACKAGE_JSON',
              message: `Отсутствуют скрипты: ${missingScripts.join(', ')}`,
              file: relativePath,
              severity: 'info'
            });
          }
        }
        
      } catch (parseError) {
        results.errors.push({
          type: 'СИНТАКСИС',
          message: `Ошибка парсинга JSON: ${parseError.message}`,
          file: pkgFile,
          severity: 'high'
        });
      }
    }
    
  } catch (error) {
    results.errors.push({
      type: 'ОШИБКА СИСТЕМЫ',
      message: `Ошибка проверки package.json: ${error.message}`,
      file: 'package.json',
      severity: 'high'
    });
  }
}

async function checkDependenciesSimple(results) {
  console.log(colorize('🔗 Проверка зависимостей...', 'blue'));
  
  try {
    // Проверяем lock файл
    const lockFile = path.join(PROJECT_ROOT, 'pnpm-lock.yaml');
    if (fs.existsSync(lockFile)) {
      console.log(colorize('  ✓ Найден pnpm-lock.yaml', 'green'));
      
      // Известные проблемные зависимости из вашего лога
      const problematicDeps = [
        { name: 'eslint', version: '8.57.1', reason: 'устаревшая версия' },
        { name: 'supertest', version: '6.3.4', reason: 'устаревшая версия' },
        { name: '@xmldom/xmldom', reason: 'устаревшая библиотека' },
        { name: 'rimraf@2', reason: 'устаревшая мажорная версия' },
        { name: 'rimraf@3', reason: 'устаревшая мажорная версия' }
      ];
      
      const lockContent = await readFile(lockFile, 'utf8');
      
      problematicDeps.forEach(dep => {
        const searchPattern = dep.version ? `${dep.name}@${dep.version}` : dep.name;
        if (lockContent.includes(searchPattern)) {
          results.warnings.push({
            type: 'УСТАРЕВШАЯ ЗАВИСИМОСТЬ',
            message: `${dep.name}: ${dep.reason}`,
            file: 'pnpm-lock.yaml',
            severity: 'medium',
            fix: `pnpm update ${dep.name}`
          });
        }
      });
    } else {
      results.warnings.push({
        type: 'ЗАВИСИМОСТИ',
        message: 'Отсутствует pnpm-lock.yaml',
        file: 'pnpm-lock.yaml',
        severity: 'medium'
      });
    }
    
  } catch (error) {
    console.log(colorize(`  ⚠️ Ошибка проверки зависимостей: ${error.message}`, 'yellow'));
  }
}

async function checkPrisma(results) {
  console.log(colorize('🗄️ Проверка Prisma...', 'blue'));
  
  // Ищем schema.prisma
  const prismaFiles = await findFiles(PROJECT_ROOT, 'schema.prisma');
  
  if (prismaFiles.length === 0) {
    results.info.push({
      type: 'PRISMA',
      message: 'Не найден schema.prisma',
      file: 'prisma/schema.prisma',
      severity: 'info'
    });
    return;
  }
  
  console.log(colorize(`  ✓ Найдено ${prismaFiles.length} Prisma схем`, 'green'));
  
  for (const prismaFile of prismaFiles) {
    const relativePath = path.relative(PROJECT_ROOT, prismaFile);
    const prismaDir = path.dirname(prismaFile);
    
    // Проверяем .env
    const envPath = path.join(prismaDir, '.env');
    const rootEnvPath = path.join(PROJECT_ROOT, '.env');
    
    let hasEnv = false;
    let hasDbUrl = false;
    
    if (fs.existsSync(envPath) || fs.existsSync(rootEnvPath)) {
      hasEnv = true;
      
      try {
        const envFile = fs.existsSync(envPath) ? envPath : rootEnvPath;
        const envContent = await readFile(envFile, 'utf8');
        hasDbUrl = envContent.includes('DATABASE_URL=');
        
        if (!hasDbUrl) {
          results.warnings.push({
            type: 'PRISMA',
            message: 'В .env не найдена DATABASE_URL',
            file: path.relative(PROJECT_ROOT, envFile),
            severity: 'high',
            fix: 'Добавьте DATABASE_URL=postgresql://... в .env'
          });
        }
      } catch (error) {
        // Не удалось прочитать .env
      }
    } else {
      results.errors.push({
        type: 'PRISMA',
        message: 'Отсутствует .env файл',
        file: '.env',
        severity: 'high',
        fix: 'Создайте .env файл с DATABASE_URL'
      });
    }
    
    // Проверяем сгенерированный клиент
    const possibleClientPaths = [
      path.join(PROJECT_ROOT, 'node_modules', '@prisma', 'client', 'index.js'),
      path.join(PROJECT_ROOT, 'node_modules', '.pnpm', '@prisma+client@*', 'node_modules', '@prisma', 'client', 'index.js'),
      path.join(prismaDir, '..', 'node_modules', '@prisma', 'client', 'index.js')
    ];
    
    let clientFound = false;
    for (const clientPath of possibleClientPaths) {
      if (fs.existsSync(clientPath)) {
        clientFound = true;
        break;
      }
    }
    
    if (!clientFound) {
      results.errors.push({
        type: 'PRISMA',
        message: 'Prisma Client не сгенерирован',
        file: relativePath,
        severity: 'high',
        fix: 'Выполните: pnpm exec prisma generate'
      });
    } else {
      console.log(colorize('  ✓ Prisma Client сгенерирован', 'green'));
    }
  }
}

async function checkReactVersions(results) {
  console.log(colorize('⚛️ Проверка версий React...', 'blue'));
  
  try {
    const appsDir = path.join(PROJECT_ROOT, 'apps');
    if (!fs.existsSync(appsDir)) {
      return;
    }
    
    const appDirs = await readdir(appsDir);
    let problemCount = 0;
    
    for (const appDir of appDirs) {
      const appPath = path.join(appsDir, appDir);
      const statInfo = await stat(appPath);
      
      if (statInfo.isDirectory()) {
        const pkgPath = path.join(appPath, 'package.json');
        
        if (fs.existsSync(pkgPath)) {
          try {
            const content = await readFile(pkgPath, 'utf8');
            const pkg = JSON.parse(content);
            
            if (pkg.dependencies && pkg.dependencies.react && pkg.dependencies['react-dom']) {
              const reactVersion = pkg.dependencies.react.replace(/[\^~]/, '');
              const reactDomVersion = pkg.dependencies['react-dom'].replace(/[\^~]/, '');
              
              // Проверяем конкретную проблему: react@18.2.0 с react-dom@18.3.x
              if (reactVersion === '18.2.0' && reactDomVersion.startsWith('18.3')) {
                problemCount++;
                results.errors.push({
                  type: 'НЕСООТВЕТСТВИЕ REACT',
                  message: `${appDir}: react@${reactVersion} несовместим с react-dom@${reactDomVersion}`,
                  file: path.relative(PROJECT_ROOT, pkgPath),
                  severity: 'high',
                  fix: `Обновите react до ^18.3.1 в ${appDir}`
                });
              }
            }
          } catch (error) {
            // Пропускаем ошибки парсинга
          }
        }
      }
    }
    
    if (problemCount === 0) {
      console.log(colorize('  ✓ Проблем с версиями React не обнаружено', 'green'));
    } else {
      console.log(colorize(`  ⚠️ Найдено ${problemCount} проблем с React`, 'yellow'));
    }
    
  } catch (error) {
    console.log(colorize(`  ⚠️ Ошибка проверки React: ${error.message}`, 'yellow'));
  }
}

async function checkNetworkIssues(results) {
  console.log(colorize('🌐 Проверка сетевых проблем...', 'blue'));
  
  // Ищем признаки сетевых проблем в логах
  const logFiles = [
    path.join(PROJECT_ROOT, 'pnpm-debug.log'),
    path.join(PROJECT_ROOT, 'npm-debug.log'),
    path.join(process.env.HOME || process.env.USERPROFILE, '.npm/_logs')
  ];
  
  const networkErrors = ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'aborted', '502', '503', '504'];
  let foundNetworkIssues = false;
  
  for (const logFile of logFiles) {
    if (fs.existsSync(logFile)) {
      try {
        const content = await readFile(logFile, 'utf8');
        
        for (const errorType of networkErrors) {
          if (content.includes(errorType)) {
            foundNetworkIssues = true;
            results.warnings.push({
              type: 'СЕТЕВАЯ ПРОБЛЕМА',
              message: `Обнаружена сетевая ошибка: ${errorType}`,
              file: path.relative(PROJECT_ROOT, logFile),
              severity: 'medium',
              fix: 'Проверьте подключение к интернету, VPN и брандмауэр'
            });
            break;
          }
        }
      } catch (error) {
        // Не удалось прочитать файл
      }
    }
  }
  
  if (!foundNetworkIssues) {
    console.log(colorize('  ✓ Сетевых проблем не обнаружено', 'green'));
  }
}

async function checkConfigs(results) {
  console.log(colorize('⚙️ Проверка конфигураций...', 'blue'));
  
  const configsToCheck = [
    { name: '.env', required: false },
    { name: '.env.example', required: false },
    { name: '.gitignore', required: false },
    { name: 'tsconfig.json', required: false },
    { name: 'docker-compose.yml', required: false }
  ];
  
  for (const config of configsToCheck) {
    const configPath = path.join(PROJECT_ROOT, config.name);
    
    if (fs.existsSync(configPath)) {
      console.log(colorize(`  ✓ ${config.name} найден`, 'green'));
      
      // Проверка содержания .env
      if (config.name === '.env') {
        try {
          const content = await readFile(configPath, 'utf8');
          if (!content.includes('DATABASE_URL') && !content.includes('NODE_ENV')) {
            results.warnings.push({
              type: 'КОНФИГУРАЦИЯ',
              message: '.env не содержит основных переменных',
              file: '.env',
              severity: 'medium'
            });
          }
        } catch (error) {
          // Не удалось прочитать файл
        }
      }
    } else if (config.required) {
      results.warnings.push({
        type: 'КОНФИГУРАЦИЯ',
        message: `Отсутствует файл: ${config.name}`,
        file: config.name,
        severity: 'low'
      });
    }
  }
}

// Вспомогательная функция для поиска файлов
async function findFiles(dir, filename, found = []) {
  try {
    const items = await readdir(dir);
    
    for (const item of items) {
      if (IGNORE_DIRS.includes(item)) continue;
      
      const itemPath = path.join(dir, item);
      
      try {
        const itemStat = await stat(itemPath);
        
        if (itemStat.isDirectory()) {
          await findFiles(itemPath, filename, found);
        } else if (item === filename) {
          found.push(itemPath);
        }
      } catch (error) {
        // Пропускаем ошибки доступа
      }
    }
  } catch (error) {
    // Пропускаем ошибки доступа к директории
  }
  
  return found;
}

function printResults(results) {
  console.log('\n' + colorize('='.repeat(70), 'cyan'));
  console.log(colorize('📊 РЕЗУЛЬТАТЫ АНАЛИЗА', 'cyan'));
  console.log(colorize('='.repeat(70), 'cyan'));
  
  // Группируем по типу
  const grouped = {
    high: [],
    medium: [],
    low: [],
    info: []
  };
  
  [...results.errors, ...results.warnings, ...results.info].forEach(item => {
    grouped[item.severity || 'medium'].push(item);
  });
  
  // Выводим ошибки (high severity)
  if (grouped.high.length > 0) {
    console.log('\n' + colorize('❌ КРИТИЧЕСКИЕ ОШИБКИ:', 'red'));
    grouped.high.forEach((item, i) => {
      console.log(colorize(`\n  ${i + 1}. [${item.type}]`, 'red'));
      console.log(`     📍 ${colorize(item.file, 'gray')}`);
      console.log(`     📝 ${item.message}`);
      if (item.fix) console.log(`     🔧 ${colorize(item.fix, 'green')}`);
    });
  }
  
  // Выводим предупреждения (medium severity)
  if (grouped.medium.length > 0) {
    console.log('\n' + colorize('⚠️ ВАЖНЫЕ ПРЕДУПРЕЖДЕНИЯ:', 'yellow'));
    grouped.medium.forEach((item, i) => {
      console.log(colorize(`\n  ${i + 1}. [${item.type}]`, 'yellow'));
      console.log(`     📍 ${colorize(item.file, 'gray')}`);
      console.log(`     📝 ${item.message}`);
      if (item.fix) console.log(`     🔧 ${colorize(item.fix, 'green')}`);
    });
  }
  
  // Выводим информацию (low severity)
  if (grouped.low.length > 0 || grouped.info.length > 0) {
    console.log('\n' + colorize('ℹ️ ИНФОРМАЦИЯ:', 'blue'));
    [...grouped.low, ...grouped.info].forEach((item, i) => {
      console.log(colorize(`\n  ${i + 1}. [${item.type}]`, 'blue'));
      console.log(`     📍 ${colorize(item.file, 'gray')}`);
      console.log(`     📝 ${item.message}`);
      if (item.fix) console.log(`     💡 ${colorize(item.fix, 'cyan')}`);
    });
  }
  
  // Статистика
  console.log('\n' + colorize('='.repeat(70), 'cyan'));
  console.log(colorize('📈 СТАТИСТИКА:', 'cyan'));
  console.log(colorize('='.repeat(70), 'cyan'));
  
  const totalErrors = grouped.high.length;
  const totalWarnings = grouped.medium.length;
  const totalInfo = grouped.low.length + grouped.info.length;
  
  console.log(`\n   ${colorize('Ошибки:', 'red')} ${totalErrors}`);
  console.log(`   ${colorize('Предупреждения:', 'yellow')} ${totalWarnings}`);
  console.log(`   ${colorize('Рекомендации:', 'blue')} ${totalInfo}`);
  
  if (totalErrors === 0 && totalWarnings === 0) {
    console.log(colorize('\n✅ Проект в отличном состоянии!', 'green'));
  } else if (totalErrors === 0) {
    console.log(colorize('\n⚠️ Есть предупреждения, но критических ошибок нет.', 'yellow'));
  } else {
    console.log(colorize('\n❌ Требуется исправить критические ошибки перед запуском.', 'red'));
  }
  
  // Рекомендации по исправлению
  if (totalErrors > 0 || totalWarnings > 0) {
    console.log(colorize('\n🔧 РЕКОМЕНДАЦИИ ПО ИСПРАВЛЕНИЮ:', 'cyan'));
    console.log(colorize('='.repeat(50), 'gray'));
    
    const fixes = new Set();
    
    // Собираем уникальные исправления
    [...grouped.high, ...grouped.medium].forEach(item => {
      if (item.fix) {
        fixes.add(item.fix);
      }
    });
    
    if (fixes.size > 0) {
      Array.from(fixes).forEach((fix, i) => {
        console.log(`\n  ${i + 1}. ${colorize(fix, 'green')}`);
      });
    }
    
    // Общие рекомендации
    console.log(colorize('\n📋 ОБЩИЕ ДЕЙСТВИЯ:', 'cyan'));
    console.log('   1. Исправьте ошибки React (самое важное)');
    console.log('   2. Обновите устаревшие зависимости: pnpm update');
    console.log('   3. Проверьте Prisma: pnpm exec prisma generate');
    console.log('   4. Запустите тесты: pnpm test');
  }
  
  console.log(colorize('\n' + '='.repeat(70), 'cyan'));
}

// Запуск анализа
analyzeProject().catch(error => {
  console.error(colorize('❌ Ошибка при анализе проекта:', 'red'), error.message);
  process.exit(1);
});
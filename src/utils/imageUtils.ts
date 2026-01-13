/**
 * Нормализует название для использования в имени файла
 * Убирает пробелы, спецсимволы, приводит к нижнему регистру
 */
function normalizeFileName(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Заменяем пробелы на дефисы
    .replace(/[^a-z0-9-]/g, '') // Убираем все спецсимволы кроме дефисов
    .replace(/-+/g, '-') // Убираем множественные дефисы
    .replace(/^-|-$/g, ''); // Убираем дефисы в начале и конце
}

/**
 * Генерирует цвет на основе строки (для SVG fallback)
 * Использует зелёную гамму с вариациями
 */
function stringToHexColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Генерируем цвет в зелёной гамме
  const baseR = 22;
  const baseG = 163;
  const baseB = 74;
  
  const r = Math.max(0, Math.min(255, baseR + (hash % 61) - 30));
  const g = Math.max(0, Math.min(255, baseG + ((hash >> 8) % 61) - 30));
  const b = Math.max(0, Math.min(255, baseB + ((hash >> 16) % 61) - 30));
  
  return `#${[r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('')}`;
}

/**
 * Генерирует возможные пути к изображению автомобиля
 * Возвращает массив путей с разными расширениями в порядке приоритета
 */
export function getCarImageUrls(brand: string, model: string): string[] {
  // Нормализуем название модели для имени файла
  const normalizedModel = normalizeFileName(`${brand}-${model}`);
  
  // Поддерживаемые расширения (в порядке приоритета)
  const extensions = ['jpg', 'jpeg', 'png', 'webp'];
  
  return extensions.map(ext => `/img/${normalizedModel}.${ext}`);
}

/**
 * Генерирует URL изображения автомобиля на основе бренда и модели
 * Возвращает путь с jpg (основной формат), но компонент будет пробовать другие форматы при ошибке
 */
export function getCarImageUrl(brand: string, model: string): string {
  // Нормализуем название модели для имени файла
  const normalizedModel = normalizeFileName(`${brand}-${model}`);
  
  // Пробуем сначала jpg, затем png, затем другие форматы
  // Компонент будет переключаться на другие форматы при ошибке загрузки
  return `/img/${normalizedModel}.jpg`;
}

/**
 * Генерирует SVG placeholder как fallback
 * Используется если локальный файл не найден
 */
export function getCarSvgPlaceholder(brand: string, model: string): string {
  const carName = `${brand} ${model}`.trim();
  const bgColor = stringToHexColor(carName);
  
  // Создаём data URI для SVG
  const svg = `
    <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
      <rect width="800" height="600" fill="${bgColor}"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="32" fill="white" text-anchor="middle" dominant-baseline="middle">
        ${carName}
      </text>
    </svg>
  `.trim();
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}


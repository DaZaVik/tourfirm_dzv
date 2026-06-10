// Утилиты форматирования для русской локали.

export function formatPrice(value) {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  return num.toLocaleString("ru-RU", { maximumFractionDigits: 0 }) + " ₽";
}

// Парсит "YYYY-MM-DD" как локальную дату (а не UTC-полночь), иначе в поясах
// западнее Гринвича дата уезжает на день назад. Datetime-строки — как есть.
function parseLocalDate(value) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

export function formatDate(value) {
  if (!value) return "—";
  const d = parseLocalDate(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateShort(value) {
  if (!value) return "—";
  const d = parseLocalDate(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function plural(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

export function initials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

// Запасное изображение, если ссылка на фото тура не загрузилась.
export const FALLBACK_IMG =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#2563eb'/><stop offset='1' stop-color='#06b6d4'/>
      </linearGradient></defs>
      <rect width='600' height='400' fill='url(#g)'/>
      <text x='50%' y='50%' fill='white' font-family='sans-serif' font-size='28'
        text-anchor='middle' dominant-baseline='middle' opacity='0.85'>✈ Travel CRM</text>
    </svg>`
  );

export function onImgError(e) {
  if (e.target.src !== FALLBACK_IMG) e.target.src = FALLBACK_IMG;
}

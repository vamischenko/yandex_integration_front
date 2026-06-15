// Принимаем ссылки вида:
//   https://yandex.ru/maps/org/<slug>/<id>/
//   https://yandex.com/maps/org/<slug>/<id>/
//   https://maps.yandex.ru/org/<slug>/<id>/
// и короткие редиректы yandex.ru/maps/-/<hash>
const YANDEX_MAPS_URL_RE =
  /^https?:\/\/(yandex\.(ru|com|by|kz|uz)|maps\.yandex\.(ru|com))(\/maps\/(org\/[^/?#]+\/\d+|-\/[^/?#]+)|\/org\/[^/?#]+\/\d+)/i

export function isYandexMapsUrl(url: string): boolean {
  return YANDEX_MAPS_URL_RE.test(url.trim())
}

export const YANDEX_MAPS_URL_ERROR =
  'Укажите ссылку на карточку организации в Яндекс.Картах (например: https://yandex.ru/maps/org/название/1234567890/).'

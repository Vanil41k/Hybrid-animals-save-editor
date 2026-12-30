// Спрайты берутся из таблицы на вики во время работы сайта (нужен интернет)
const API = 'https://hybridanimals.fandom.com/api.php?action=parse&page=Creatures&prop=text&format=json&formatversion=2&origin=*'
const norm = text => text.toLowerCase().replace(/[^a-z]/g, '')

async function load() {
  const response = await fetch(API)
  const json = await response.json()
  const page = new DOMParser().parseFromString(json.parse.text, 'text/html')
  const map = new Map()
  for (const row of page.querySelectorAll('tr')) {
    const cells = row.querySelectorAll('td')
    if (cells.length < 2) continue
    const img = cells[cells.length - 1].querySelector('img')
    const url = img?.getAttribute('data-src') || img?.getAttribute('src')
    if (url?.startsWith('https://')) map.set(norm(cells[0].textContent), url)
  }
  return map
}

let cache
export function setSprite(element, name) {
  element.textContent = name // остаётся, если спрайта нет
  cache ??= load().catch(() => new Map())
  cache.then(map => {
    const url = map.get(norm(name))
    if (!url) return
    const img = new Image()
    img.referrerPolicy = 'no-referrer'
    img.alt = name
    img.onload = () => element.replaceChildren(img)
    img.src = url
  })
}

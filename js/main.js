import formats from './saves/index.js'
import { createEditor } from './ui.js'

const $ = id => document.getElementById(id)
const state = { directory: null, saves: new Map() } // имя файла -> { format, data }

async function scanFolder(directory) {
  const files = new Map()
  const zones = new Set(['overworld'])
  let count = 0
  for await (const entry of directory.values()) {
    $('progressSpan').textContent = `${entry.name} (${++count})`
    if (entry.kind !== 'file') continue
    files.set(entry.name, entry)
    const shack = entry.name.match(/shack\d+/)
    if (shack && !/chunk|biome/i.test(entry.name)) zones.add(shack[0])
  }
  const sorted = [...zones].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  return { files, zones: sorted }
}

async function openFolder() {
  const directory = await window.showDirectoryPicker()
  $('loadScreen').classList.add('active')
  state.directory = directory
  state.saves.clear()
  $('buttons').replaceChildren()
  $('save').classList.remove('active')

  const errors = []
  try {
    const { files, zones } = await scanFolder(directory)
    for (const format of formats) {
      const handle = files.get(format.file)
      if (!handle) {
        errors.push(`${format.file}: файл не найден`)
        continue
      }
      try {
        const file = await handle.getFile()
        const save = { format, data: format.parse(await file.arrayBuffer()) }
        state.saves.set(format.file, save)
        createEditor($('buttons'), format, save.data, zones, data => { save.data = data })
      } catch (err) {
        errors.push(`${format.file}: ${err.message}`)
      }
    }
  } finally {
    $('loadScreen').classList.remove('active')
  }
  $('save').classList.toggle('active', state.saves.size > 0)
  if (errors.length) alert(errors.join('\n'))
}

async function apply() {
  try {
    for (const [name, { format, data }] of state.saves) {
      const handle = await state.directory.getFileHandle(name)
      const writable = await handle.createWritable()
      await writable.write(format.serialize(data))
      await writable.close()
    }
    alert('Сохранено')
  } catch (err) {
    alert(`Ошибка записи: ${err.message}`)
  }
}

$('btn').addEventListener('click', () => openFolder().catch(err => {
  if (err.name !== 'AbortError') alert(err.message)
}))
$('save').addEventListener('click', apply)

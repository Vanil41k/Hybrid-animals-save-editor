import { BinaryReader, BinaryWriter } from '../binary.js'

// Единственное место, где описан файл general
const stats = ['Mining', 'Health Recharge', 'Health', 'Attack', 'Accuracy', 'Crafting', 'Power Recharge', 'Dodge']
  .map((label, i) => ({ key: `stat${i}`, label, type: 'int', min: 0, max: 32767, group: 'Stats' }))

// счётчики из секции int16
const counters = [['currentEXP', 'Current Exp'], ['skillPointsSpendable', 'Skill Points']]
  .map(([key, label]) => ({ key, label, type: 'int', min: 0, max: 32767 }))

// локации: открыта = 1, закрытая не записывается
const locations = ['Yandi', 'Heartwood', 'Shindo', 'Muckwood', 'Bloom Town', 'Dustville',
  ...[250, 350, 450, 550, 650, 750, 850, 950].map(m => `Outpost ${m}m`)]
  .map(name => ({ key: `discovered_${name}`, label: name, type: 'check', group: 'Locations' }))

// нулевые значения игра не записывает: запись удаляется
function setOrDelete(entries, key, value) {
  if (value) entries.set(key, value)
  else entries.delete(key)
}

const fields = [
  { key: 'creatureName', label: 'Creature Name', type: 'string' },
  { key: 'creatures', label: 'Creatures', type: 'list' },
  { key: 'new_playerLevel', label: 'Level', type: 'int', min: 0, max: 2147483647 },
  ...counters,
  ...stats,
  ...locations
]

// Три секции идут подряд: int16, строки, int32
const sections = [
  { read: r => r.i16(), write: (w, v) => w.i16(v) },
  { read: r => r.string(), write: (w, v) => w.string(v) },
  { read: r => r.u32(), write: (w, v) => w.u32(v) }
]

const isParent = key => /^parent\d+$/.test(key)

function parse(buffer) {
  const reader = new BinaryReader(buffer)
  const header = [reader.u8(), reader.u16(), reader.string(), reader.u8()]
  if (header.join() !== '3,1,default,1') throw new Error('Неизвестный заголовок general')

  // сохраняются все записи и их порядок, в том числе не редактируемые
  const raw = sections.map(({ read }) => {
    const entries = new Map()
    const count = reader.u32()
    for (let i = 0; i < count; i++) entries.set(reader.string(), read(reader))
    return entries
  })
  const tail = new Uint8Array(buffer.slice(reader.offset))
  if (tail.length !== 2 || !reader.restIsZero()) throw new Error('В конце файла есть неизвестные данные')

  return {
    creatureName: raw[1].get('creatureName') ?? '',
    creatures: [...raw[1]].filter(([key]) => isParent(key))
      .sort(([a], [b]) => a.slice(6) - b.slice(6)).map(([, id]) => id),
    new_playerLevel: raw[2].get('new_playerLevel') ?? 0,
    ...Object.fromEntries([...counters, ...stats].map(({ key }) => [key, raw[0].get(key) ?? 0])),
    ...Object.fromEntries(locations.map(({ key }) => [key, Boolean(raw[0].get(key))])),
    raw
  }
}

function serialize(data) {
  const raw = data.raw.map(entries => new Map(entries))
  const [shorts, strings] = raw

  setOrDelete(strings, 'creatureName', data.creatureName)
  setOrDelete(raw[2], 'new_playerLevel', data.new_playerLevel)
  for (const { key } of [...counters, ...stats]) setOrDelete(shorts, key, data[key])

  // parent0..N переписываются на прежнем месте, счётчик равен длине списка
  const entries = [...strings]
  const found = entries.findIndex(([key]) => isParent(key))
  const others = entries.filter(([key]) => !isParent(key))
  others.splice(Math.max(found, 0), 0, ...data.creatures.map((id, i) => [`parent${i}`, id]))
  raw[1] = new Map(others)
  if (shorts.has('n_morphed_creatures') || data.creatures.length) shorts.set('n_morphed_creatures', data.creatures.length)

  for (const { key } of locations) {
    if (Boolean(shorts.get(key)) !== data[key]) setOrDelete(shorts, key, Number(data[key]))
  }

  const writer = new BinaryWriter()
  writer.u8(3)
  writer.u16(1)
  writer.string('default')
  writer.u8(1)
  raw.forEach((entries, i) => {
    writer.u32(entries.size)
    for (const [key, value] of entries) {
      writer.string(key) // перед символами пишется длина в байтах
      sections[i].write(writer, value)
    }
  })
  writer.zeros(2)
  return writer.toUint8Array()
}

export default { file: 'general', label: 'General', fields, parse, serialize }

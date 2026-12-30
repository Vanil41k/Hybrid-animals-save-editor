import { BinaryReader, BinaryWriter } from '../binary.js'

// Единственное место, где описан файл playerpos
const fields = [
  { key: 'player_chunk_x', label: 'Chunk X', type: 'int' },
  { key: 'player_chunk_z', label: 'Chunk Z', type: 'int' },
  { key: 'player_inner_x', label: 'Inner Chunk X', type: 'int' },
  { key: 'player_inner_z', label: 'Inner Chunk Z', type: 'int' },
  { key: 'player_zone', label: 'Select Zone', type: 'zone' }
]
const coords = fields.filter(field => field.type === 'int')

function parse(buffer) {
  const reader = new BinaryReader(buffer)
  const header = [reader.u8(), reader.u16(), reader.string(), reader.u8()]
  if (header.join() !== '3,1,default,1') throw new Error('Неизвестный заголовок playerpos')

  // отсутствующая в файле координата равна 0
  const data = Object.fromEntries(coords.map(field => [field.key, 0]))
  const count = reader.u32()
  for (let i = 0; i < count; i++) {
    const key = reader.string()
    if (!(key in data)) throw new Error(`Неизвестное поле: ${key}`)
    data[key] = reader.i16()
  }

  if (reader.u32() !== 1 || reader.string() !== 'player_zone') throw new Error('Не найден блок зоны')
  data.player_zone = reader.string()
  if (!reader.restIsZero()) throw new Error('В конце файла есть неизвестные данные')
  return data
}

function serialize(data) {
  const writer = new BinaryWriter()
  writer.u8(3)
  writer.u16(1)
  writer.string('default')
  writer.u8(1)

  const present = coords.filter(field => data[field.key] !== 0)
  writer.u32(present.length)
  for (const { key } of present) {
    writer.string(key)
    writer.i16(data[key])
  }

  writer.u32(1)
  writer.string('player_zone')
  writer.string(data.player_zone)
  writer.zeros(6)
  return writer.toUint8Array()
}

export default { file: 'playerpos', label: 'Playerpos', fields, parse, serialize }

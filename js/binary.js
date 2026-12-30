// Чтение и запись примитивов сейва (little-endian, строки UTF-16LE)

export class BinaryReader {
  constructor(buffer) {
    this.view = new DataView(buffer)
    this.offset = 0
  }
  #take(size) {
    const at = this.offset
    if (at + size > this.view.byteLength) throw new Error('Файл короче, чем ожидалось')
    this.offset += size
    return at
  }
  u8() { return this.view.getUint8(this.#take(1)) }
  u16() { return this.view.getUint16(this.#take(2), true) }
  i16() { return this.view.getInt16(this.#take(2), true) }
  u32() { return this.view.getUint32(this.#take(4), true) }
  // длина строки в байтах, затем сами символы
  string() {
    const length = this.u16() / 2
    let text = ''
    for (let i = 0; i < length; i++) text += String.fromCharCode(this.u16())
    return text
  }
  restIsZero() {
    return new Uint8Array(this.view.buffer, this.offset).every(byte => byte === 0)
  }
}

export class BinaryWriter {
  bytes = []
  u8(value) { this.bytes.push(value & 0xFF) }
  u16(value) { this.u8(value); this.u8(value >> 8) }
  i16(value) { this.u16(value) }
  u32(value) { this.u16(value); this.u16(value >>> 16) }
  string(text) {
    this.u16(text.length * 2)
    for (let i = 0; i < text.length; i++) this.u16(text.charCodeAt(i))
  }
  zeros(count) { for (let i = 0; i < count; i++) this.u8(0) }
  toUint8Array() { return new Uint8Array(this.bytes) }
}

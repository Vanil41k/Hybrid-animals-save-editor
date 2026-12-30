import { buttonConfigs } from './Configs.js'

console.log(buttonConfigs)
const btn = document.getElementById("btn")
const text = document.getElementById("text")
const buttons = document.getElementById("buttons")
class playerPosClass {
  constructor(playerPosChunkX, playerPosChunkZ, playerPosInnerX, playerPosInnerZ, playerPosZone) {
    this.playerPosChunkX = playerPosChunkX;
    this.playerPosChunkZ = playerPosChunkZ;
    this.playerPosInnerX = playerPosInnerX;
    this.playerPosInnerZ = playerPosInnerZ;
    this.playerPosZone = playerPosZone;
  }
  clear() {
    this.playerPosChunkX = 0;
    this.playerPosChunkZ = 0;
    this.playerPosInnerX = 0;
    this.playerPosInnerZ = 0;
    this.playerPosZone = '';
  }
}

let state = {
  pp: new playerPosClass(0, 0, 0, 0, ''), // теперь pp живёт внутри стейта
  playerPosData: [],
  zones: ['overworld'], //массив для всех зон в которых игрок может находится
  directoryHandle: null, //здесь будет храниться доступ к папке
  objectsNum: 0, //количество объектов в папке
  parsedObjects: 0 //обработанные объекты в папке
}

document.body.addEventListener('click', (event) => {
  if (event.target.classList.contains('b')) {
    const file = event.target.dataset.file
    document.getElementById(`modal-${file}`).classList.add('active')
  }

  if (event.target.classList.contains('modal-close')) {
    event.target.closest('.modal').classList.remove('active')
  }
  if (event.target.id == 'ppButton') {
    const content = event.target.closest(".modal-content")
    const inputs = content.querySelectorAll(".inputText input")
    const span = content.querySelector("#ppError")
    let hasNonInteger = false;
    let hasOutOfRange = false;
    for (const input of inputs) {
      const val = Number(input.value);
      if (input.value.trim() === '' || !Number.isInteger(val)) {
        hasNonInteger = true;
        break;
      }
    }
    if (!hasNonInteger) {
      for (const input of inputs) {
        const val = Number(input.value);
        if (val <= -32768 || val >= 32768) {
          hasOutOfRange = true;
          break;
        }
      }
    }
    if (hasNonInteger) {
      span.innerText = 'You can only enter integers'
      return
    } else if (hasOutOfRange) {
      span.innerText = 'You can only enter numbers from -32767 to 32767'
      return
    } else {
      span.innerText = ''
    }
    state.pp.playerPosChunkX = Number(inputs[0].value)
    state.pp.playerPosChunkZ = Number(inputs[1].value)
    state.pp.playerPosInnerX = Number(inputs[2].value)
    state.pp.playerPosInnerZ = Number(inputs[3].value)
    state.pp.playerPosZone = content.querySelector("#ppSelectedZone").value
    event.target.closest('.modal').classList.remove('active')
  }
});

document.getElementById('save').addEventListener('click', (event) => {
  createBufferPP()
})

function encodeUTF16LE(str) {
  const words = []
  for (let i = 0; i < str.length; i++) {
    words.push(str.charCodeAt(i))
  }
  return words
}

function getShackName(file) { //функция находит все помещения в которых можно находится по именам файлов
  if (!file.includes('shack')) return null; //если нету слова shack то можно не проверять
  const match = file.match(/shack\d+/); //проверка и получение номера shack
  if (match) state.zones.push(match[0]);
  state.zones = [...new Set(state.zones)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function createButton(file) {
  const config = buttonConfigs[file]
  if (!config) return

  // Если кнопка уже есть — только обновляем содержимое модалки
  const existing = document.getElementById(`modal-${file}`)
  if (existing) {
    existing.querySelector('.modal-content').innerHTML = config.buildContent(state)
    return
  }
  
  const btn = document.createElement('button')
  btn.className = 'b'
  btn.textContent = config.label
  btn.dataset.file = file
  buttons.appendChild(btn)

  // модальное окно
  const modal = document.createElement('div')
  modal.className = 'modal'
  modal.id = `modal-${file}`
  modal.innerHTML = `
    <span class="modal-header">${config.label}</span>
    <div class="modal-box">
      <div class="modal-content">
        ${config.buildContent(state)}
      </div>
    </div>
    <button class="modal-close">< BACK</button>
  `
  document.body.appendChild(modal)
}

function getData(dataView, data) { //получает массив содержимого файла в виде hex
  data.length = 0
  for (let i = 0; i*2 < dataView.byteLength; i++) {
    data.push(dataView.getUint16(i*2, true).toString(16).padStart(4, '0'))
  }
}

function playerPosParser(data) { //парсит все значение в файле playerpos и присваивает их к объекту state.pp
  const entries = parseInt(data[10], 16)
  let nextLength = 14
  let current = 13
  let entry = ''
  state.pp.clear()
  for (let i=0; i<entries; i++) {
    entry = data.slice(current, current+nextLength).map(hex => parseInt(hex, 16)).map(code => String.fromCharCode(code)).join('')
    current+=nextLength-1
    current++
    if (entry == 'player_chunk_x') {
      state.pp.playerPosChunkX = parseInt(data[current], 16)
      state.pp.playerPosChunkX = (state.pp.playerPosChunkX > 32767) ? state.pp.playerPosChunkX - 65536 : state.pp.playerPosChunkX
    } else if (entry == 'player_chunk_z') {
      state.pp.playerPosChunkZ = parseInt(data[current], 16)
      state.pp.playerPosChunkZ = (state.pp.playerPosChunkZ > 32767) ? state.pp.playerPosChunkZ - 65536 : state.pp.playerPosChunkZ
    } else if (entry == 'player_inner_x') {
      state.pp.playerPosInnerX = parseInt(data[current], 16)
      state.pp.playerPosInnerX = (state.pp.playerPosInnerX > 32767) ? state.pp.playerPosInnerX - 65536 : state.pp.playerPosInnerX
    } else if (entry == 'player_inner_z') {
      state.pp.playerPosInnerZ = parseInt(data[current], 16)
      state.pp.playerPosInnerZ = (state.pp.playerPosInnerZ > 32767) ? state.pp.playerPosInnerZ - 65536 : state.pp.playerPosInnerZ
    }
    current+=2
    console.log(state.pp, entry, current)
    entry = ''
  }
  current+=13
  nextLength = parseInt(data[current], 16)/2
  console.log(current, nextLength)
  current++
  state.pp.playerPosZone = data.slice(current, current+nextLength).map(hex => parseInt(hex, 16)).map(code => String.fromCharCode(code)).join('')
  console.log(entries, entry, state.pp)
}

async function createBufferPP() {
  const chunkX = state.pp.playerPosChunkX
  const chunkZ = state.pp.playerPosChunkZ
  const innerX = state.pp.playerPosInnerX
  const innerZ = state.pp.playerPosInnerZ
  const zone = state.pp.playerPosZone
  const zoneWords = []
  for (let i = 0; i < zone.length; i++) {
    let charCode = zone.charCodeAt(i)
    let swapped = ((charCode & 0xFF) << 8) | ((charCode >> 8) & 0xFF)
    zoneWords.push(swapped)
  }
  let entries = 0
  let chunkXB = []
  let chunkZB = []
  let innerXB = []
  let innerZB = []
  if (chunkX != 0) {
    chunkXB = [0x1c00, 0x7000, 0x6c00, 0x6100, 0x7900, 0x6500, 0x7200, 0x5f00, 0x6300, 0x6800, 0x7500, 0x6e00, 0x6b00, 0x5f00, 0x7800, ((chunkX & 0xFF) << 8) | ((chunkX >> 8) & 0xFF)]
    entries++
  }
  if (chunkZ != 0) {
    chunkZB = [0x1c00, 0x7000, 0x6c00, 0x6100, 0x7900, 0x6500, 0x7200, 0x5f00, 0x6300, 0x6800, 0x7500, 0x6e00, 0x6b00, 0x5f00, 0x7a00, ((chunkZ & 0xFF) << 8) | ((chunkZ >> 8) & 0xFF)]
    entries++
  }
  if (innerX != 0) {
    innerXB = [0x1c00, 0x7000, 0x6c00, 0x6100, 0x7900, 0x6500, 0x7200, 0x5f00, 0x6900, 0x6e00, 0x6e00, 0x6500, 0x7200, 0x5f00, 0x7800, ((innerX & 0xFF) << 8) | ((innerX >> 8) & 0xFF)]
    entries++
  }
  if (innerZ != 0) {
    innerZB = [0x1c00, 0x7000, 0x6c00, 0x6100, 0x7900, 0x6500, 0x7200, 0x5f00, 0x6900, 0x6e00, 0x6e00, 0x6500, 0x7200, 0x5f00, 0x7a00, ((innerZ & 0xFF) << 8) | ((innerZ >> 8) & 0xFF)]
    entries++
  }
  let zoneB = [0x0100, 0x0000, 0x1600, 0x7000, 0x6c00, 0x6100, 0x7900, 0x6500, 0x7200, 0x5f00, 0x7a00, 0x6f00, 0x6e00, 0x6500, ((zoneWords.length*2 & 0xFF) << 8) | ((zoneWords.length*2 >> 8) & 0xFF), ...zoneWords, 0x0000, 0x0000, 0x0000]
  const staticPart = [0x0301, 0x000e, 0x0064, 0x0065, 0x0066, 0x0061, 0x0075, 0x006c, 0x0074, 0x0001, ((entries & 0xFF) << 8) | ((entries >> 8) & 0xFF), 0x0000]
  const binaryArray = [...staticPart, ...chunkXB, ...chunkZB, ...innerXB, ...innerZB, ...zoneB]
  const finalBuffer = new ArrayBuffer(binaryArray.length * 2);
  const finalView = new DataView(finalBuffer);
  for (let i = 0; i < binaryArray.length; i++) {
    finalView.setUint16(i * 2, binaryArray[i], false);
  }
  
  try {
    const fileHandle = await state.directoryHandle.getFileHandle('playerpos', { create: false })
    const writable = await fileHandle.createWritable()
    await writable.write(finalBuffer)
    await writable.close()
    console.log("File 'playerpos' successfully updated on disk!")
  } catch (err) {
    console.error("Save error:", err)
  }
}

btn.addEventListener("click", async () => {
  state.directoryHandle = await window.showDirectoryPicker()
  let isFirst = true
  let playerPosView = null
  let loading = document.getElementById('loadScreen')
  let progress = document.getElementById('progressBar')
  let progressSpan = document.getElementById('progressSpan')
  state.objectsNum = 0
  state.parsedObjects = 0

  for await (const entry of state.directoryHandle.values()) {
    state.objectsNum++
  }
  progress.max = state.objectsNum
  loading.classList.add('active')
  for await (const entry of state.directoryHandle.values()) {
    state.parsedObjects++
    progress.value = state.parsedObjects
    if (isFirst == true) { state.zones = ['overworld']; isFirst = false; }
    if (entry.kind !== 'file') continue

    var file = await entry.getFile()
    progressSpan.textContent = `${file.name} ${state.parsedObjects}/${state.objectsNum}`
    if (file.name.toLowerCase().includes('chunk') || file.name.includes('biome')) continue
    const buffer = await file.arrayBuffer()
    const view = new DataView(buffer)
    
    getShackName(file.name)
    if (file.name == 'playerpos') {
      playerPosView = view
    }
  }
  console.log(playerPosView)
  if (playerPosView) {
    getData(playerPosView, state.playerPosData)
    playerPosParser(state.playerPosData)
    createButton('playerpos')
  }
  document.getElementById('save').classList.add('active')
  loading.classList.remove('active')
});

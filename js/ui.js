// Кнопки и модальные окна, строятся по описанию полей

function createControl(field, value, zones) {
  const isZone = field.type === 'zone'
  const wrapper = document.createElement('div')
  wrapper.className = isZone ? 'inputSelect' : 'inputText'

  const label = document.createElement('label')
  label.textContent = field.label

  const control = document.createElement(isZone ? 'select' : 'input')
  control.name = field.key
  if (isZone) {
    for (const zone of new Set([...zones, value])) control.add(new Option(zone, zone))
  } else {
    control.type = 'text'
  }
  control.value = value

  wrapper.append(label, control)
  return wrapper
}

function readForm(format, form) {
  const data = {}
  for (const field of format.fields) {
    const raw = form.elements[field.key].value
    if (field.type === 'zone') {
      data[field.key] = raw
      continue
    }
    const number = Number(raw)
    if (raw.trim() === '' || !Number.isInteger(number)) throw new Error('You can only enter integers')
    if (Math.abs(number) > 32767) throw new Error('You can only enter numbers from -32767 to 32767')
    data[field.key] = number
  }
  return data
}

export function createEditor(container, format, data, zones, onSave) {
  const openButton = document.createElement('button')
  openButton.className = 'b'
  openButton.textContent = format.label

  const modal = document.createElement('div')
  modal.className = 'modal'
  modal.innerHTML = `
    <span class="modal-header"></span>
    <div class="modal-box"><form class="modal-content" novalidate></form></div>
    <button type="button" class="modal-close">&lt; BACK</button>
  `
  modal.querySelector('.modal-header').textContent = format.label

  const form = modal.querySelector('form')
  const error = document.createElement('span')
  error.className = 'formError'
  const saveButton = document.createElement('button')
  saveButton.className = 'ddButton'
  saveButton.textContent = 'Save'
  form.append(...format.fields.map(field => createControl(field, data[field.key], zones)), error, saveButton)

  openButton.addEventListener('click', () => modal.classList.add('active'))
  modal.querySelector('.modal-close').addEventListener('click', () => modal.classList.remove('active'))
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      onSave(readForm(format, form))
      error.textContent = ''
      modal.classList.remove('active')
    } catch (err) {
      error.textContent = err.message
    }
  })

  // окно живёт внутри контейнера, поэтому очищается вместе с кнопкой
  container.append(openButton, modal)
}

// Кнопки и модальные окна, строятся по описанию полей

import { createList } from './list.js'

function createControl(field, value, zones) {
  if (field.type === 'list') return createList(field, value)
  if (field.type === 'check') {
    const row = document.createElement('label')
    row.className = 'checkRow'
    const box = document.createElement('input')
    box.type = 'checkbox'
    box.name = field.key
    box.checked = value
    row.append(field.label, box)
    return row
  }
  const isZone = field.type === 'zone'
  const isSelect = isZone
  const wrapper = document.createElement('div')
  wrapper.className = isSelect ? 'inputSelect' : 'inputText'

  const label = document.createElement('label')
  label.textContent = field.label

  const control = document.createElement(isSelect ? 'select' : 'input')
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
    if (field.type === 'check') {
      data[field.key] = form.elements[field.key].checked
      continue
    }
    const raw = form.elements[field.key].value
    if (field.type === 'list') {
      data[field.key] = JSON.parse(raw)
      if (!data[field.key].length) throw new Error('Add at least one creature')
      continue
    }
    if (field.type === 'string') {
      if (raw.length > 32767) throw new Error('The string is too long')
      data[field.key] = raw
      continue
    }
    if (field.type === 'zone') {
      data[field.key] = raw
      continue
    }
    const number = Number(raw)
    if (raw.trim() === '' || !Number.isInteger(number)) throw new Error('You can only enter integers')
    const { min = -32767, max = 32767 } = field
    if (number < min || number > max) throw new Error(`${field.label}: from ${min} to ${max}`)
    data[field.key] = number
  }
  return data
}

// поля с group собираются в общий тёмный блок
function createControls(fields, data, zones) {
  const groups = new Map()
  const result = []
  for (const field of fields) {
    const control = createControl(field, data[field.key], zones)
    if (!field.group) {
      result.push(control)
      continue
    }
    if (!groups.has(field.group)) {
      const dropdown = document.createElement('details')
      dropdown.className = 'dropdown'
      const title = document.createElement('summary')
      title.textContent = field.group
      const box = document.createElement('div')
      box.className = 'group'
      groups.set(field.group, box)
      dropdown.append(title, box)
      result.push(dropdown)
    }
    groups.get(field.group).append(control)
  }
  return result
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
  form.append(...createControls(format.fields, data, zones), error, saveButton)

  openButton.addEventListener('click', () => modal.classList.add('active'))
  modal.querySelector('.modal-close').addEventListener('click', () => modal.classList.remove('active'))
  form.addEventListener('submit', event => {
    event.preventDefault()
    try {
      onSave({ ...data, ...readForm(format, form) })
      error.textContent = ''
      modal.classList.remove('active')
    } catch (err) {
      error.textContent = err.message
    }
  })

  // окно живёт внутри контейнера, поэтому очищается вместе с кнопкой
  container.append(openButton, modal)
}

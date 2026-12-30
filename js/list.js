import animals from './saves/animals.js'
import { setSprite } from './sprites.js'

const nameOf = id => animals.find(animal => animal.id === id)?.name ?? id

function circle(name, onClick) {
  const el = button('', 'circle', onClick)
  el.title = name
  setSprite(el, name)
  return el
}

function button(text, className, onClick) {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = className
  el.textContent = text
  el.addEventListener('click', onClick)
  return el
}

// Список существ: значение хранится в скрытом поле формы как JSON
export function createList(field, value) {
  const wrapper = document.createElement('details')
  wrapper.className = 'dropdown'
  const label = document.createElement('summary')
  label.textContent = field.label
  const store = document.createElement('input')
  store.type = 'hidden'
  store.name = field.key
  const rows = document.createElement('div')
  rows.className = 'grid'
  const picker = document.createElement('div')
  picker.className = 'picker'
  picker.hidden = true
  const search = document.createElement('input')
  search.placeholder = 'Search'
  const options = document.createElement('div')
  options.className = 'grid pickerOptions'

  let items = [...value]
  const add = button('+', 'circle add', () => { picker.hidden = false; search.value = ''; renderOptions() })
  function render() {
    store.value = JSON.stringify(items)
    rows.replaceChildren(...items.map((id, index) => {
      const cell = document.createElement('div')
      cell.className = 'cell'
      const remove = button('×', 'remove', () => { items.splice(index, 1); render() })
      cell.append(circle(nameOf(id)), remove)
      return cell
    }), add)
  }
  function renderOptions() {
    const query = search.value.trim().toLowerCase()
    options.replaceChildren(...animals
      .filter(animal => animal.name.toLowerCase().includes(query))
      .map(animal => circle(animal.name, () => {
        items.push(animal.id)
        picker.hidden = true
        render()
      })))
  }
  search.addEventListener('input', renderOptions)
  search.addEventListener('keydown', event => { if (event.key === 'Enter') event.preventDefault() })
  picker.append(search, options, button('Cancel', 'listBtn', () => { picker.hidden = true }))

  render()
  wrapper.append(label, store, rows, picker)
  return wrapper
}

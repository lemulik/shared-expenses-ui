import { expense, serverAddress } from './model.js'

const el = id => document.getElementById(id)
const money = n => (n / 100).toLocaleString('ru-RU', {style:'currency', currency:'RUB'})
let server = ''
let busy = false
el('address').value = localStorage.getItem('expense-server') || ''
function list(id, rows, empty) {
  el(id).replaceChildren(...(rows.length ? rows : [empty]).map(text => {
    const li = document.createElement('li')
    li.textContent = text
    return li
  }))
}
async function refresh() {
  const response = await fetch(server + '/expenses')
  if (!response.ok) throw Error('Ошибка сервера ' + response.status)
  const data = await response.json()
  list('transfers', data.transfers.map(t => t.from + ' → ' + t.to + ' · ' + money(t.kopecks)), 'Переводы не требуются')
  list('balances', Object.entries(data.balances).map(([name,n]) => name + ' · ' + money(n)), 'Пока нет участников')
  list('expenses', data.expenses.map(e => e.title + ' · ' + money(e.kopecks) + ' · оплатил(а) ' + e.payer), 'Пока нет расходов')
}
async function run(action) {
  if (busy) return
  busy = true
  el('save').disabled = true
  try { await action() } catch (e) { el('status').textContent = e.message }
  finally { busy = false; el('save').disabled = !server }
}
el('connection').onsubmit = event => {
  event.preventDefault()
  run(async () => {
    server = ''
    for (const id of ['expenses','balances','transfers']) el(id).replaceChildren()
    const address = serverAddress(el('address').value.trim())
    server = address
    try { await refresh() } catch (e) { server = ''; throw e }
    localStorage.setItem('expense-server', address)
    el('status').textContent = 'Подключено к ' + address
  })
}
el('purchase').onsubmit = event => {
  event.preventDefault()
  run(async () => {
    const form = el('purchase')
    const data = new FormData(form)
    const body = expense(...['title','amount','payer','members'].map(k => data.get(k)))
    const response = await fetch(server + '/expenses', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)})
    if (!response.ok) throw Error((await response.json()).error || 'Ошибка сохранения')
    form.reset()
    el('status').textContent = 'Расход сохранён'
    await refresh()
  })
}
if (el('address').value) el('connection').requestSubmit()

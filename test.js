import test from 'node:test'
import assert from 'node:assert/strict'
import { expense, serverAddress } from './src/model.js'
test('адрес сохраняет порт', () => assert.equal(serverAddress('localhost:8000'), 'http://localhost:8000'))
test('адрес без пути и пароля', () => {
  for (const url of ['ftp://localhost', 'https://x/y', 'https://a:b@x']) assert.throws(() => serverAddress(url))
})
test('точная сумма и имена', () => assert.deepEqual(expense(' Еда ', '10,05', 'Лена', 'Лена, Иван'), {title:'Еда', kopecks:1005, payer:'Лена', people:['Лена','Иван']}))
test('ошибки суммы и участников', () => {
  for (const amount of ['0','2.001','-1']) assert.throws(() => expense('Еда',amount,'А','А'))
  assert.throws(() => expense('Еда','1','А','Б, Б'))
})

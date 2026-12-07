export function serverAddress(value) {
  const url = new URL(value.includes('://') ? value : 'http://' + value)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw Error('Введите адрес сервера и порт')
  }
  return url.origin
}

export function expense(title, amount, payer, members) {
  const people = members.split(',').map(s => s.trim())
  if (people.some(p => !p) || !people.includes(payer.trim()) || new Set(people).size !== people.length)
    throw Error('Перечислите участников без повторов и включите плательщика')
  if (!/^\d+([.,]\d{1,2})?$/.test(amount)) throw Error('Укажите сумму с точностью до копеек')
  const [whole, fraction = ''] = amount.replace(',', '.').split('.')
  const kopecks = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (kopecks < 1 || kopecks > 10000000000) throw Error('Сумма вне диапазона')
  return { title: title.trim(), kopecks, payer: payer.trim(), people }
}

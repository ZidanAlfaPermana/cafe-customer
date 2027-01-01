const BASE = 'http://localhost:3000/api/v1'
let token = ''

async function post(path, body) {
  const res = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(`${path}: ${JSON.stringify(json)}`)
  return json.data
}

token = (await post('/login', { email: 'staff@skyview.test', password: 'staff123' })).accessToken

const menus = { Coffee: ['Iced Latte', 28000], Food: ['Chicken Burger', 35000], Dessert: ['Chocolate Cake', 25000], Drinks: ['Matcha Latte', 30000] }
let sortOrder = 0
for (const [category, [name, price]] of Object.entries(menus)) {
  const c = await post('/categories', { name: category, sortOrder: sortOrder++ })
  await post('/menus', { name, price, categoryId: c.id, isAvailable: true })
}

const meja = await post('/tables', { name: 'Meja 12', qr_token: crypto.randomUUID(), is_active: true })
console.log(`QR meja: /m/${meja.id}`)
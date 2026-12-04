const URL = '/expenses'

export async function getExpenses(filters = {}) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, valor]) => valor !== ''))
  const res = await fetch(URL + '?' + params)
  if (!res.ok) throw new Error('Error loading expenses')
  return res.json()
}

export async function addExpense(expense) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(expense),
  })
  if (!res.ok) throw new Error('Error adding expense')
  return res.json()
}

export async function deleteExpense(id) {
  const res = await fetch(`${URL}/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Error deleting expense')
}

export async function editExpense(id, expense) {
  const res = await fetch(`${URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(expense),
  })
  if (!res.ok) throw new Error('Error updating expense')
  return res.json()
  }

export async function getBalance() {
  const res = await fetch(`${URL}/balance`)
  if (!res.ok) throw new Error('Error getting balance')
  return res.json()
}
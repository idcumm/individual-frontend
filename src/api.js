const URL = '/transactions'

export async function getTransactions(filters = {}) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, valor]) => valor !== ''))
  const res = await fetch(URL + '?' + params)
  if (!res.ok) throw new Error('Error loading transactions')
  return res.json()
}

export async function addTransaction(transaction) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction),
  })
  if (!res.ok) throw new Error('Error adding transaction')
  return res.json()
}

export async function deleteTransaction(id) {
  const res = await fetch(`${URL}/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Error deleting transaction')
}

export async function editTransaction(id, transaction) {
  const res = await fetch(`${URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction),
  })
  if (!res.ok) throw new Error('Error updating transaction')
  return res.json()
  }

export async function getBalance() {
  const res = await fetch(`${URL}/balance`)
  if (!res.ok) throw new Error('Error getting balance')
  return res.json()
}
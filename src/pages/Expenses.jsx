import {useEffect, useState} from 'react'
import {getExpenses, addExpense, deleteExpense, editExpense, getBalance} from '../api'

const ICONS = {
  Food: '🍔',
  Rent: '🏠',
  Transport: '🚌',
  Leisure: '🎮',
  Health: '💊',
  Education: '📚',
  Salary: '💰',
  Other: '📦',
}
const CATEGORIES = Object.keys(ICONS)
const EMPTY_FILTERS = {from: '', to: '', type: '', category: '', q: ''}

function newForm() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return {
    amount: '', type: 'EXPENSE', category: '', date: d.toISOString().slice(0,
      16), title: '', description: ''
  }
}

function formatDay(day) {
  return new Date(`${day}T00:00`).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

function totalDayBalance(dailyExpenses) {
  let total = 0
  for (const expense of dailyExpenses) {
    if (expense.type === 'EXPENSE') {total -= expense.amount}
    else if (expense.type === 'INCOME') {total += expense.amount}
  }
  return total
}

function Expenses() {
  const [expenses, setExpenses] = useState([])
  const [form, setForm] = useState(newForm)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date))
  const days = Object.groupBy(sorted, (expense) => expense.date.slice(0, 10))
  const [balance, setBalance] = useState({income: 0, expense: 0})
  const [filters, setFilters] = useState(EMPTY_FILTERS)

  useEffect(() => {
    loadExpenses()
    loadBalance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  function handleChange(e) {
    setForm({...form, [e.target.name]: e.target.value})
  }

  function handleFilterChange(e) {
    setFilters({...filters, [e.target.name]: e.target.value})
  }

  function loadBalance() {
    getBalance().then(setBalance).catch((err) => setError(err.message))
  }

  function loadExpenses() {
    getExpenses(filters).then(setExpenses).catch((err) => setError(err.message))
  }

  async function handleSubmit(e) {
    setError(null)
    e.preventDefault()
    try {
      if (editingId === null) {
        await addExpense(form)
        loadExpenses()
      } else {
        await editExpense(editingId, form)
        loadExpenses()
        setEditingId(null)
      }
      setForm(newForm())
      loadBalance()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteExpense(id)
      loadExpenses()
      if (editingId === id) handleCancel()
      loadBalance()
    } catch (err) {
      setError(err.message)
    }
  }

  function handleEdit(expense) {
    setForm(expense)
    setEditingId(expense.id)
  }

  function handleCancel() {
    setForm(newForm())
    setEditingId(null)
  }

  const hasActiveFilters = Object.values(filters).some(Boolean)
  const activeFilters = Object.values(filters).filter(Boolean).length

  return (
    <div>
      <h1>Expenses</h1>

      <div className="cards">
        <div className="card card-balance">
          <span>Balance</span>
          <span>{(balance.income - balance.expense).toFixed(2)} €</span>
        </div>
        <div className="card">
          <span>Income</span>
          <span className="income">{balance.income.toFixed(2)} €</span>
        </div>
        <div className="card">
          <span>Expense</span>
          <span className="expense">{balance.expense.toFixed(2)} €</span>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <input name="amount" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={handleChange}
               required/>
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>
        <select name="category" value={form.category} onChange={handleChange} required>
          <option value="" disabled>Category</option>
          {/* keep old free-text categories selectable when editing */}
          {(CATEGORIES.includes(form.category) || !form.category ? CATEGORIES : [...CATEGORIES, form.category]).map((c) => (
            <option key={c} value={c}> {c} </option>
          ))}
        </select>
        <input name="date" type="datetime-local" value={form.date} onChange={handleChange} required/>
        <input name="title" value={form.title ?? ''} placeholder="Title" maxLength="50" onChange={handleChange}/>
        <input name="description" placeholder="Description" value={form.description ?? ''} maxLength="255" onChange={handleChange}/>
        <button type="submit">{editingId === null ? 'Add' : 'Save'}</button>
        {editingId !== null && (
          <button type="button" onClick={handleCancel}>Cancel</button>
        )}
      </form>

      <div className="list-header">
        <span>Transactions</span>
        <button popoverTarget="filters" className="filters-btn">Filters{activeFilters > 0 && ` (${activeFilters})`}</button>
      </div>

      <form id="filters" popover="auto" onSubmit={(e) => e.preventDefault()}>
        <input name="q" value={filters.q} placeholder="Search title or description..." onChange={handleFilterChange}/>
        <select name="type" value={filters.type} onChange={handleFilterChange}>
          <option value="">All</option>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </select>
        <select name="category" value={filters.category} onChange={handleFilterChange}>
          <option value="">All</option>
          {CATEGORIES.map(category => (<option key={category} value={category}>{category}</option>))}
        </select>
        <label>From:</label>
        <input name="from" type="date" value={filters.from} onChange={handleFilterChange}/>
        <label>To:</label>
        <input name="to" type="date" value={filters.to} min={filters.from} onChange={handleFilterChange}/>
        <button type="button" onClick={() => setFilters(EMPTY_FILTERS)}>Clear</button>
      </form>

      {Object.entries(days).map(([day, items]) => (
        <section key={day}>
              <div className="day-row">
                <h2 className="date">{formatDay(day)}</h2>
                <span>{totalDayBalance(items).toFixed(2)} €</span>
              </div>
          <ul className="transactions">
            {items.map((expense) => (
              <li key={expense.id} className="transaction">
                <div className="transaction-icon">{ICONS[expense.category] || '📦'}</div>
                <div className="transaction-info">
                  <span className="transaction-title">
                    {expense.title || expense.category}
                  </span>
                  {expense.description && (
                    <span className="description">{expense.description}</span>
                  )}
                </div>
                <div className="transaction-amount">
                  <span className="transaction-time">
                    {expense.date.slice(11, 16)}
                  </span>
                  <span className={expense.type === 'INCOME' ? 'income' : 'expense'}>
                    {expense.type === 'INCOME' ? '▴' : '▾'}{expense.amount} €
                  </span>
                </div>
                <button onClick={() => handleEdit(expense)}>Edit</button>
                <button onClick={() => handleDelete(expense.id)}>Delete</button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {expenses.length === 0 && hasActiveFilters && <div> <p>No results.</p> <button type="button" onClick={() => setFilters(EMPTY_FILTERS)}>Clear Filters</button> </div>}
      {expenses.length === 0 && !hasActiveFilters && <p>No expenses yet.</p>}
    </div>
  )
}

export default Expenses
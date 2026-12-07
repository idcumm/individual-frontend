import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Transactions from './pages/Transactions'

const pages = {
  transactions: { label: 'Transactions', component: Transactions },
}

function App() {
  const [currentPage, setCurrentPage] = useState('transactions')
  const Page = pages[currentPage].component

  return (
    <div className="layout">
      <Sidebar pages={pages} currentPage={currentPage} onSelect={setCurrentPage} />
      <main className="content">
        <Page />
      </main>
    </div>
  )
}

export default App

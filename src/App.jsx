import { useState } from 'react'
import { DataProvider, useData } from './context/DataContext'
import Dashboard from './components/Dashboard'
import CompatibilityPage from './components/CompatibilityPage'
import AdminPanel from './components/AdminPanel'
import './App.css'

const TABS = [
  { id: 'catalog',  label: 'Catalog',       icon: '📦' },
  { id: 'compat',   label: 'Compatibility',  icon: '🔄' },
  { id: 'admin',    label: 'Admin',          icon: '🔐' },
]

function Toasts() {
  const { toasts } = useData()
  if (!toasts.length) return null
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>{t.msg}</div>
      ))}
    </div>
  )
}

function AppShell() {
  const [tab, setTab] = useState('catalog')

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-logo">
            <div className="logo-icon">🔧</div>
            <span className="logo-text">Repair<span>Guide</span></span>
          </div>
          <nav className="app-nav">
            {TABS.map(t => (
              <button
                key={t.id}
                className={`nav-btn ${tab === t.id ? 'active' : ''} ${t.id === 'admin' ? 'admin-btn' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <span className="nav-icon">{t.icon}</span>
                <span className="nav-label">{t.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main" key={tab}>
        {tab === 'catalog' && <Dashboard />}
        {tab === 'compat'  && <CompatibilityPage />}
        {tab === 'admin'   && <AdminPanel />}
      </main>

      <Toasts />
    </div>
  )
}

export default function App() {
  return (
    <DataProvider>
      <AppShell />
    </DataProvider>
  )
}

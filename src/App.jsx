import React, { useState } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { HotelProvider } from './context/HotelContext'
import Sidebar from './components/layout/Sidebar'
import Dashboard from './pages/Dashboard'
import Rooms from './pages/Rooms'
import Guests from './pages/Guests'
import Reservations from './pages/Reservations'
import Login from './pages/Login'
import './App.css'

function AppShell() {
  const [activePage, setActivePage] = useState('dashboard')
  const [user, setUser] = useState(null)

  const handleLogin = userData => setUser(userData)
  const handleLogout = () => setUser(null)

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':    return <Dashboard />
      case 'rooms':        return <Rooms />
      case 'guests':       return <Guests />
      case 'reservations': return <Reservations />
      default:             return <Dashboard />
    }
  }

  return (
    <HotelProvider>
      <div className="app-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          user={user}
          onLogout={handleLogout}
        />
        <main className="app-main">
          {renderPage()}
        </main>
      </div>
    </HotelProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  )
}

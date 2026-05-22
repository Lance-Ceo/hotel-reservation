import React, { useState } from 'react'
import { HotelProvider } from './context/HotelContext'
import Sidebar from './components/layout/Sidebar'
import Dashboard from './pages/Dashboard'
import Rooms from './pages/Rooms'
import Guests from './pages/Guests'
import Reservations from './pages/Reservations'
import './App.css'

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')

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
        <Sidebar activePage={activePage} onNavigate={setActivePage} />
        <main className="app-main">
          {renderPage()}
        </main>
      </div>
    </HotelProvider>
  )
}

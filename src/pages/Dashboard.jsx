import React from 'react'
import { useHotel } from '../context/HotelContext'
import './Dashboard.css'

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div className={`stat-card stat-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { state } = useHotel()
  const { rooms, guests, reservations } = state

  const totalRooms      = rooms.length
  const availableRooms  = rooms.filter(r => r.status === 'available').length
  const occupiedRooms   = rooms.filter(r => r.status === 'occupied').length
  const maintenanceRooms= rooms.filter(r => r.status === 'maintenance').length

  const totalGuests     = guests.length
  const activeRes       = reservations.filter(r => r.status === 'checked-in').length
  const pendingRes      = reservations.filter(r => r.status === 'pending').length
  const confirmedRes    = reservations.filter(r => r.status === 'confirmed').length

  const totalRevenue    = reservations
    .filter(r => r.status === 'checked-out' || r.status === 'checked-in')
    .reduce((sum, r) => sum + r.paidAmount, 0)

  const occupancyRate   = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0

  const recentReservations = [...reservations]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const getGuest = id => guests.find(g => g.id === id)
  const getRoom  = id => rooms.find(r => r.id === id)

  const statusBadge = status => {
    const map = {
      'confirmed':   'badge-confirmed',
      'pending':     'badge-pending',
      'cancelled':   'badge-cancelled',
      'checked-in':  'badge-checked-in',
      'checked-out': 'badge-checked-out',
    }
    return map[status] || ''
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back — here's what's happening today.</p>
        </div>
        <div className="today-date">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Available Rooms"
          value={availableRooms}
          sub={`of ${totalRooms} total`}
          color="blue"
          icon={
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          }
        />
        <StatCard
          label="Occupied Rooms"
          value={occupiedRooms}
          sub={`${occupancyRate}% occupancy`}
          color="green"
          icon={
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          }
        />
        <StatCard
          label="Active Check-ins"
          value={activeRes}
          sub={`${pendingRes + confirmedRes} upcoming`}
          color="purple"
          icon={
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          }
        />
        <StatCard
          label="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          sub="from paid stays"
          color="amber"
          icon={
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
          }
        />
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Room Status Overview</h3>
          </div>
          <div className="room-status-list">
            {[
              { label: 'Available',    count: availableRooms,   color: '#10b981', bg: '#d1fae5' },
              { label: 'Occupied',     count: occupiedRooms,    color: '#ef4444', bg: '#fee2e2' },
              { label: 'Reserved',     count: rooms.filter(r => r.status === 'reserved').length, color: '#3b82f6', bg: '#dbeafe' },
              { label: 'Maintenance',  count: maintenanceRooms, color: '#f59e0b', bg: '#fef3c7' },
            ].map(item => (
              <div key={item.label} className="room-status-row">
                <div className="room-status-dot" style={{ background: item.color }} />
                <span className="room-status-label">{item.label}</span>
                <div className="room-status-bar-wrap">
                  <div
                    className="room-status-bar"
                    style={{
                      width: `${totalRooms > 0 ? (item.count / totalRooms) * 100 : 0}%`,
                      background: item.color,
                    }}
                  />
                </div>
                <span className="room-status-count" style={{ color: item.color }}>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Stats</h3>
          </div>
          <div className="quick-stats">
            <div className="qs-item">
              <span className="qs-label">Total Guests</span>
              <span className="qs-value">{totalGuests}</span>
            </div>
            <div className="qs-item">
              <span className="qs-label">Total Reservations</span>
              <span className="qs-value">{reservations.length}</span>
            </div>
            <div className="qs-item">
              <span className="qs-label">Pending Approval</span>
              <span className="qs-value qs-warning">{pendingRes}</span>
            </div>
            <div className="qs-item">
              <span className="qs-label">Confirmed Upcoming</span>
              <span className="qs-value qs-success">{confirmedRes}</span>
            </div>
            <div className="qs-item">
              <span className="qs-label">Maintenance Rooms</span>
              <span className="qs-value qs-danger">{maintenanceRooms}</span>
            </div>
            <div className="qs-item">
              <span className="qs-label">Occupancy Rate</span>
              <span className="qs-value">{occupancyRate}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-24">
        <div className="card-header">
          <h3 className="card-title">Recent Reservations</h3>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentReservations.map(res => {
                const guest = getGuest(res.guestId)
                const room  = getRoom(res.roomId)
                return (
                  <tr key={res.id}>
                    <td className="mono">{res.id}</td>
                    <td>{guest ? `${guest.firstName} ${guest.lastName}` : '—'}</td>
                    <td>Room {room?.number} <span className="room-type-tag">{room?.type}</span></td>
                    <td>{res.checkIn}</td>
                    <td>{res.checkOut}</td>
                    <td className="mono">${res.totalAmount}</td>
                    <td>
                      <span className={`badge ${statusBadge(res.status)}`}>
                        {res.status.replace('-', ' ')}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

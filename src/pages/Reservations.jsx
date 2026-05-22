import React, { useState } from 'react'
import { useHotel } from '../context/HotelContext'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import './Reservations.css'

const STATUS_OPTIONS = ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled']

const emptyForm = {
  guestId: '', roomId: '',
  checkIn: '', checkOut: '',
  adults: 1, children: 0,
  status: 'pending',
  paidAmount: 0,
  specialRequests: '',
}

function nightsBetween(a, b) {
  const d1 = new Date(a), d2 = new Date(b)
  return Math.max(0, Math.round((d2 - d1) / 86400000))
}

export default function Reservations() {
  const { state, dispatch } = useHotel()
  const { reservations, guests, rooms } = state

  const [search,       setSearch]       = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editRes,      setEditRes]      = useState(null)
  const [form,         setForm]         = useState(emptyForm)
  const [deleteId,     setDeleteId]     = useState(null)
  const [viewRes,      setViewRes]      = useState(null)

  const getGuest = id => guests.find(g => g.id === id)
  const getRoom  = id => rooms.find(r => r.id === id)

  const filtered = reservations.filter(r => {
    const guest = getGuest(r.guestId)
    const room  = getRoom(r.roomId)
    const q = search.toLowerCase()
    const matchSearch =
      r.id.toLowerCase().includes(q) ||
      (guest && `${guest.firstName} ${guest.lastName}`.toLowerCase().includes(q)) ||
      (room  && room.number.includes(q))
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    return matchSearch && matchStatus
  })

  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const calcTotal = (roomId, checkIn, checkOut) => {
    const room = getRoom(roomId)
    if (!room || !checkIn || !checkOut) return 0
    return room.price * nightsBetween(checkIn, checkOut)
  }

  const openAdd = () => {
    setEditRes(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = res => {
    setEditRes(res)
    setForm({ ...res })
    setModalOpen(true)
  }

  const handleSubmit = e => {
    e.preventDefault()
    const total = calcTotal(form.roomId, form.checkIn, form.checkOut)
    if (editRes) {
      dispatch({
        type: 'UPDATE_RESERVATION',
        payload: {
          ...form,
          id: editRes.id,
          totalAmount: total,
          adults: Number(form.adults),
          children: Number(form.children),
          paidAmount: Number(form.paidAmount),
        },
      })
    } else {
      const id = 'RES' + String(Date.now()).slice(-6)
      dispatch({
        type: 'ADD_RESERVATION',
        payload: {
          ...form,
          id,
          totalAmount: total,
          adults: Number(form.adults),
          children: Number(form.children),
          paidAmount: Number(form.paidAmount),
          createdAt: new Date().toISOString().slice(0, 10),
        },
      })
    }
    setModalOpen(false)
  }

  const handleCheckIn  = id => dispatch({ type: 'CHECK_IN',  payload: id })
  const handleCheckOut = id => dispatch({ type: 'CHECK_OUT', payload: id })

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

  const availableRooms = rooms.filter(r => r.status === 'available' || r.status === 'reserved')

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reservations</h1>
          <p className="page-subtitle">Manage bookings, check-ins and check-outs.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Reservation
        </button>
      </div>

      {/* Summary chips */}
      <div className="res-summary">
        {[
          { label: 'All',          value: 'all',         count: reservations.length },
          { label: 'Pending',      value: 'pending',     count: reservations.filter(r => r.status === 'pending').length },
          { label: 'Confirmed',    value: 'confirmed',   count: reservations.filter(r => r.status === 'confirmed').length },
          { label: 'Checked In',   value: 'checked-in',  count: reservations.filter(r => r.status === 'checked-in').length },
          { label: 'Checked Out',  value: 'checked-out', count: reservations.filter(r => r.status === 'checked-out').length },
          { label: 'Cancelled',    value: 'cancelled',   count: reservations.filter(r => r.status === 'cancelled').length },
        ].map(chip => (
          <button
            key={chip.value}
            className={`res-chip ${filterStatus === chip.value ? 'active' : ''}`}
            onClick={() => setFilterStatus(chip.value)}
          >
            {chip.label}
            <span className="chip-count">{chip.count}</span>
          </button>
        ))}
      </div>

      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="Search by ID, guest name or room…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <span className="result-count">{sorted.length} result{sorted.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Nights</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(res => {
                const guest  = getGuest(res.guestId)
                const room   = getRoom(res.roomId)
                const nights = nightsBetween(res.checkIn, res.checkOut)
                const balance = res.totalAmount - res.paidAmount
                return (
                  <tr key={res.id}>
                    <td className="mono">{res.id}</td>
                    <td>
                      {guest
                        ? <span className="guest-link" onClick={() => setViewRes(res)}>{guest.firstName} {guest.lastName}</span>
                        : '—'}
                    </td>
                    <td>
                      {room ? (
                        <span>
                          <strong>{room.number}</strong>
                          <span className="room-type-tag">{room.type}</span>
                        </span>
                      ) : '—'}
                    </td>
                    <td>{res.checkIn}</td>
                    <td>{res.checkOut}</td>
                    <td>{nights}</td>
                    <td className="mono">${res.totalAmount}</td>
                    <td>
                      <span className={balance > 0 ? 'balance-due' : 'balance-paid'}>
                        {balance > 0 ? `-$${balance}` : 'Paid'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${statusBadge(res.status)}`}>
                        {res.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => setViewRes(res)}>View</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(res)}>Edit</button>
                        {res.status === 'confirmed' && (
                          <button className="btn btn-success btn-sm" onClick={() => handleCheckIn(res.id)}>Check In</button>
                        )}
                        {res.status === 'checked-in' && (
                          <button className="btn btn-warning btn-sm" onClick={() => handleCheckOut(res.id)}>Check Out</button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(res.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan="10" className="empty-cell">No reservations found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRes ? `Edit Reservation ${editRes.id}` : 'New Reservation'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Guest *</label>
              <select
                className="form-input"
                value={form.guestId}
                onChange={e => setForm(f => ({ ...f, guestId: e.target.value }))}
                required
              >
                <option value="">Select guest…</option>
                {guests.map(g => (
                  <option key={g.id} value={g.id}>{g.firstName} {g.lastName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Room *</label>
              <select
                className="form-input"
                value={form.roomId}
                onChange={e => setForm(f => ({ ...f, roomId: e.target.value }))}
                required
              >
                <option value="">Select room…</option>
                {(editRes ? rooms : availableRooms).map(r => (
                  <option key={r.id} value={r.id}>
                    Room {r.number} — {r.type} (${r.price}/night)
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Check-in *</label>
              <input
                className="form-input"
                type="date"
                value={form.checkIn}
                onChange={e => setForm(f => ({ ...f, checkIn: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Check-out *</label>
              <input
                className="form-input"
                type="date"
                value={form.checkOut}
                onChange={e => setForm(f => ({ ...f, checkOut: e.target.value }))}
                required
              />
            </div>
          </div>

          {form.roomId && form.checkIn && form.checkOut && (
            <div className="price-preview">
              <span>
                {nightsBetween(form.checkIn, form.checkOut)} nights ×
                ${getRoom(form.roomId)?.price ?? 0}/night
              </span>
              <strong>${calcTotal(form.roomId, form.checkIn, form.checkOut)}</strong>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Adults</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={form.adults}
                onChange={e => setForm(f => ({ ...f, adults: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Children</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.children}
                onChange={e => setForm(f => ({ ...f, children: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Paid Amount ($)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.paidAmount}
                onChange={e => setForm(f => ({ ...f, paidAmount: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-input"
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Special Requests</label>
            <textarea
              className="form-input"
              value={form.specialRequests}
              onChange={e => setForm(f => ({ ...f, specialRequests: e.target.value }))}
              placeholder="Any special requests or notes…"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editRes ? 'Save Changes' : 'Create Reservation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Reservation Modal */}
      {viewRes && (
        <Modal isOpen={!!viewRes} onClose={() => setViewRes(null)} title={`Reservation ${viewRes.id}`} size="md">
          <div className="res-detail">
            {(() => {
              const guest  = getGuest(viewRes.guestId)
              const room   = getRoom(viewRes.roomId)
              const nights = nightsBetween(viewRes.checkIn, viewRes.checkOut)
              const balance = viewRes.totalAmount - viewRes.paidAmount
              return (
                <>
                  <div className="res-detail-status">
                    <span className={`badge ${statusBadge(viewRes.status)}`} style={{ fontSize: 13, padding: '4px 14px' }}>
                      {viewRes.status.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="res-detail-grid">
                    <div className="res-detail-section">
                      <div className="rds-title">Guest</div>
                      {guest ? (
                        <>
                          <div className="rds-value">{guest.firstName} {guest.lastName}</div>
                          <div className="rds-sub">{guest.email}</div>
                          <div className="rds-sub">{guest.phone}</div>
                        </>
                      ) : <div className="rds-value">—</div>}
                    </div>
                    <div className="res-detail-section">
                      <div className="rds-title">Room</div>
                      {room ? (
                        <>
                          <div className="rds-value">Room {room.number} — {room.type}</div>
                          <div className="rds-sub">Floor {room.floor} · Up to {room.capacity} guests</div>
                          <div className="rds-sub">${room.price}/night</div>
                        </>
                      ) : <div className="rds-value">—</div>}
                    </div>
                  </div>
                  <div className="res-detail-dates">
                    <div className="rdd-item">
                      <div className="rdd-label">Check-in</div>
                      <div className="rdd-value">{viewRes.checkIn}</div>
                    </div>
                    <div className="rdd-arrow">→</div>
                    <div className="rdd-item">
                      <div className="rdd-label">Check-out</div>
                      <div className="rdd-value">{viewRes.checkOut}</div>
                    </div>
                    <div className="rdd-item">
                      <div className="rdd-label">Nights</div>
                      <div className="rdd-value">{nights}</div>
                    </div>
                  </div>
                  <div className="res-detail-finance">
                    <div className="rdf-row">
                      <span>Guests</span>
                      <span>{viewRes.adults} adult{viewRes.adults !== 1 ? 's' : ''}{viewRes.children > 0 ? `, ${viewRes.children} child${viewRes.children !== 1 ? 'ren' : ''}` : ''}</span>
                    </div>
                    <div className="rdf-row">
                      <span>Total Amount</span>
                      <span className="mono">${viewRes.totalAmount}</span>
                    </div>
                    <div className="rdf-row">
                      <span>Paid</span>
                      <span className="mono">${viewRes.paidAmount}</span>
                    </div>
                    <div className="rdf-row rdf-balance">
                      <span>Balance Due</span>
                      <span className={`mono ${balance > 0 ? 'balance-due' : 'balance-paid'}`}>
                        {balance > 0 ? `$${balance}` : 'Fully Paid'}
                      </span>
                    </div>
                  </div>
                  {viewRes.specialRequests && (
                    <div className="res-detail-requests">
                      <div className="rds-title">Special Requests</div>
                      <p>{viewRes.specialRequests}</p>
                    </div>
                  )}
                  <div className="res-detail-actions">
                    {viewRes.status === 'confirmed' && (
                      <button className="btn btn-success" onClick={() => { handleCheckIn(viewRes.id); setViewRes(null) }}>
                        Check In
                      </button>
                    )}
                    {viewRes.status === 'checked-in' && (
                      <button className="btn btn-warning" onClick={() => { handleCheckOut(viewRes.id); setViewRes(null) }}>
                        Check Out
                      </button>
                    )}
                    <button className="btn btn-ghost" onClick={() => { setViewRes(null); openEdit(viewRes) }}>Edit</button>
                    <button className="btn btn-ghost" onClick={() => setViewRes(null)}>Close</button>
                  </div>
                </>
              )
            })()}
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => dispatch({ type: 'DELETE_RESERVATION', payload: deleteId })}
        title="Delete Reservation"
        message="Are you sure you want to delete this reservation? The room will be marked as available."
      />
    </div>
  )
}

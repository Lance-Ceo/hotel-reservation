import React, { useState } from 'react'
import { useHotel } from '../context/HotelContext'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import './Guests.css'

const ID_TYPES = ['Passport', 'Driver License', 'National ID', 'Other']

const emptyForm = {
  firstName: '', lastName: '', email: '', phone: '',
  address: '', idType: 'Passport', idNumber: '',
}

function initials(g) {
  return (g.firstName[0] + g.lastName[0]).toUpperCase()
}

const AVATAR_COLORS = [
  '#1d4ed8','#7c3aed','#059669','#d97706','#dc2626','#0891b2','#be185d',
]

function avatarColor(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export default function Guests() {
  const { state, dispatch } = useHotel()
  const { guests, reservations } = state

  const [search,    setSearch]    = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editGuest, setEditGuest] = useState(null)
  const [form,      setForm]      = useState(emptyForm)
  const [deleteId,  setDeleteId]  = useState(null)
  const [viewGuest, setViewGuest] = useState(null)

  const filtered = guests.filter(g => {
    const q = search.toLowerCase()
    return (
      g.firstName.toLowerCase().includes(q) ||
      g.lastName.toLowerCase().includes(q)  ||
      g.email.toLowerCase().includes(q)     ||
      g.phone.includes(q)
    )
  })

  const openAdd = () => {
    setEditGuest(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = g => {
    setEditGuest(g)
    setForm({ ...g })
    setModalOpen(true)
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (editGuest) {
      dispatch({ type: 'UPDATE_GUEST', payload: { ...form, id: editGuest.id } })
    } else {
      const id = 'G' + String(Date.now()).slice(-6)
      dispatch({ type: 'ADD_GUEST', payload: { ...form, id, createdAt: new Date().toISOString().slice(0, 10) } })
    }
    setModalOpen(false)
  }

  const guestReservations = guestId =>
    reservations.filter(r => r.guestId === guestId)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Guests</h1>
          <p className="page-subtitle">Manage guest profiles and history.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Guest
        </button>
      </div>

      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="Search by name, email or phone…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <span className="result-count">{filtered.length} guest{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="guests-table card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Email</th>
                <th>Phone</th>
                <th>ID Type</th>
                <th>Stays</th>
                <th>Member Since</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(g => {
                const stays = guestReservations(g.id).length
                const color = avatarColor(g.id)
                return (
                  <tr key={g.id}>
                    <td>
                      <div className="guest-cell">
                        <div className="guest-avatar" style={{ background: color }}>
                          {initials(g)}
                        </div>
                        <div>
                          <div className="guest-name">{g.firstName} {g.lastName}</div>
                          <div className="guest-id-num">{g.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>{g.email}</td>
                    <td>{g.phone}</td>
                    <td>{g.idType}</td>
                    <td>
                      <span className="stays-badge">{stays}</span>
                    </td>
                    <td>{g.createdAt}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => setViewGuest(g)}>View</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(g)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(g.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-cell">No guests found.</td>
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
        title={editGuest ? 'Edit Guest' : 'Add New Guest'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input className="form-input" value={form.firstName}
                onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input className="form-input" value={form.lastName}
                onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="form-input" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">ID Type</label>
              <select className="form-input" value={form.idType}
                onChange={e => setForm(f => ({ ...f, idType: e.target.value }))}>
                {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ID Number</label>
              <input className="form-input" value={form.idNumber}
                onChange={e => setForm(f => ({ ...f, idNumber: e.target.value }))} />
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editGuest ? 'Save Changes' : 'Add Guest'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Guest Modal */}
      {viewGuest && (
        <Modal isOpen={!!viewGuest} onClose={() => setViewGuest(null)} title="Guest Profile" size="md">
          <div className="guest-profile">
            <div className="profile-header">
              <div className="profile-avatar" style={{ background: avatarColor(viewGuest.id) }}>
                {initials(viewGuest)}
              </div>
              <div>
                <div className="profile-name">{viewGuest.firstName} {viewGuest.lastName}</div>
                <div className="profile-since">Member since {viewGuest.createdAt}</div>
              </div>
            </div>
            <div className="profile-details">
              {[
                { label: 'Email',      value: viewGuest.email },
                { label: 'Phone',      value: viewGuest.phone },
                { label: 'Address',    value: viewGuest.address || '—' },
                { label: 'ID Type',    value: viewGuest.idType },
                { label: 'ID Number',  value: viewGuest.idNumber || '—' },
              ].map(d => (
                <div key={d.label} className="profile-row">
                  <span className="profile-label">{d.label}</span>
                  <span className="profile-value">{d.value}</span>
                </div>
              ))}
            </div>
            <div className="profile-stays">
              <div className="profile-stays-title">Reservation History ({guestReservations(viewGuest.id).length})</div>
              {guestReservations(viewGuest.id).length === 0 ? (
                <p className="no-stays">No reservations yet.</p>
              ) : (
                guestReservations(viewGuest.id).map(r => (
                  <div key={r.id} className="stay-row">
                    <span className="mono">{r.id}</span>
                    <span>{r.checkIn} → {r.checkOut}</span>
                    <span className={`badge badge-${r.status}`}>{r.status.replace('-', ' ')}</span>
                    <span className="mono">${r.totalAmount}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => dispatch({ type: 'DELETE_GUEST', payload: deleteId })}
        title="Delete Guest"
        message="Are you sure you want to delete this guest? All associated data will be removed."
      />
    </div>
  )
}

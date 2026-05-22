import React, { useState } from 'react'
import { useHotel } from '../context/HotelContext'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import './Rooms.css'

const ROOM_TYPES   = ['Standard', 'Deluxe', 'Suite', 'Penthouse']
const ROOM_STATUSES = ['available', 'occupied', 'reserved', 'maintenance']
const ALL_AMENITIES = ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'City View', 'Ocean View', 'Panoramic View', 'Living Room', 'Kitchen', 'Private Pool']

const emptyForm = {
  number: '', type: 'Standard', floor: 1, capacity: 2,
  price: '', status: 'available', amenities: [],
}

export default function Rooms() {
  const { state, dispatch } = useHotel()
  const { rooms } = state

  const [search,     setSearch]     = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [modalOpen,  setModalOpen]  = useState(false)
  const [editRoom,   setEditRoom]   = useState(null)
  const [form,       setForm]       = useState(emptyForm)
  const [deleteId,   setDeleteId]   = useState(null)

  const filtered = rooms.filter(r => {
    const matchSearch = r.number.includes(search) || r.type.toLowerCase().includes(search.toLowerCase())
    const matchType   = filterType   === 'all' || r.type   === filterType
    const matchStatus = filterStatus === 'all' || r.status === filterStatus
    return matchSearch && matchType && matchStatus
  })

  const openAdd = () => {
    setEditRoom(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = room => {
    setEditRoom(room)
    setForm({ ...room })
    setModalOpen(true)
  }

  const handleSubmit = e => {
    e.preventDefault()
    if (editRoom) {
      dispatch({ type: 'UPDATE_ROOM', payload: { ...form, id: editRoom.id } })
    } else {
      const id = 'R' + Date.now()
      dispatch({ type: 'ADD_ROOM', payload: { ...form, id, price: Number(form.price), floor: Number(form.floor), capacity: Number(form.capacity) } })
    }
    setModalOpen(false)
  }

  const toggleAmenity = a => {
    setForm(f => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter(x => x !== a)
        : [...f.amenities, a],
    }))
  }

  const statusColor = {
    available:   '#10b981',
    occupied:    '#ef4444',
    reserved:    '#3b82f6',
    maintenance: '#f59e0b',
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rooms</h1>
          <p className="page-subtitle">Manage all hotel rooms and their availability.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Room
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="Search by room number or type…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          {ROOM_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <span className="result-count">{filtered.length} room{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Room Grid */}
      <div className="rooms-grid">
        {filtered.map(room => (
          <div key={room.id} className="room-card">
            <div className="room-card-header">
              <div className="room-number">Room {room.number}</div>
              <span
                className={`badge badge-${room.status}`}
                style={{ background: statusColor[room.status] + '22', color: statusColor[room.status] }}
              >
                {room.status}
              </span>
            </div>
            <div className="room-type">{room.type}</div>
            <div className="room-details">
              <div className="room-detail">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                </svg>
                Floor {room.floor}
              </div>
              <div className="room-detail">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                </svg>
                Up to {room.capacity} guests
              </div>
              <div className="room-detail room-price">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="12" y1="1" x2="12" y2="23"/>
                  <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                </svg>
                ${room.price}/night
              </div>
            </div>
            <div className="room-amenities">
              {room.amenities.slice(0, 4).map(a => (
                <span key={a} className="amenity-tag">{a}</span>
              ))}
              {room.amenities.length > 4 && (
                <span className="amenity-tag amenity-more">+{room.amenities.length - 4}</span>
              )}
            </div>
            <div className="room-card-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => openEdit(room)}>Edit</button>
              <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(room.id)}>Delete</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="empty-state">No rooms match your filters.</div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRoom ? `Edit Room ${editRoom.number}` : 'Add New Room'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Room Number *</label>
              <input
                className="form-input"
                value={form.number}
                onChange={e => setForm(f => ({ ...f, number: e.target.value }))}
                required
                placeholder="e.g. 105"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Type *</label>
              <select
                className="form-input"
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              >
                {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Floor *</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={form.floor}
                onChange={e => setForm(f => ({ ...f, floor: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Capacity *</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max="20"
                value={form.capacity}
                onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Price / Night ($) *</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                required
                placeholder="0"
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
              {ROOM_STATUSES.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Amenities</label>
            <div className="amenities-picker">
              {ALL_AMENITIES.map(a => (
                <label key={a} className={`amenity-check ${form.amenities.includes(a) ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={form.amenities.includes(a)}
                    onChange={() => toggleAmenity(a)}
                    style={{ display: 'none' }}
                  />
                  {a}
                </label>
              ))}
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editRoom ? 'Save Changes' : 'Add Room'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => dispatch({ type: 'DELETE_ROOM', payload: deleteId })}
        title="Delete Room"
        message="Are you sure you want to delete this room? This action cannot be undone."
      />
    </div>
  )
}

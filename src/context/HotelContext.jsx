import React, { createContext, useContext, useReducer } from 'react'
import { initialRooms, initialGuests, initialReservations } from '../data/initialData'

const HotelContext = createContext(null)

const initialState = {
  rooms: initialRooms,
  guests: initialGuests,
  reservations: initialReservations,
}

function hotelReducer(state, action) {
  switch (action.type) {
    // ── Rooms ──────────────────────────────────────────────
    case 'ADD_ROOM':
      return { ...state, rooms: [...state.rooms, action.payload] }
    case 'UPDATE_ROOM':
      return {
        ...state,
        rooms: state.rooms.map(r => r.id === action.payload.id ? action.payload : r),
      }
    case 'DELETE_ROOM':
      return { ...state, rooms: state.rooms.filter(r => r.id !== action.payload) }
    case 'SET_ROOM_STATUS':
      return {
        ...state,
        rooms: state.rooms.map(r =>
          r.id === action.payload.id ? { ...r, status: action.payload.status } : r
        ),
      }

    // ── Guests ─────────────────────────────────────────────
    case 'ADD_GUEST':
      return { ...state, guests: [...state.guests, action.payload] }
    case 'UPDATE_GUEST':
      return {
        ...state,
        guests: state.guests.map(g => g.id === action.payload.id ? action.payload : g),
      }
    case 'DELETE_GUEST':
      return { ...state, guests: state.guests.filter(g => g.id !== action.payload) }

    // ── Reservations ───────────────────────────────────────
    case 'ADD_RESERVATION': {
      const updated = state.rooms.map(r =>
        r.id === action.payload.roomId ? { ...r, status: 'reserved' } : r
      )
      return {
        ...state,
        reservations: [...state.reservations, action.payload],
        rooms: updated,
      }
    }
    case 'UPDATE_RESERVATION':
      return {
        ...state,
        reservations: state.reservations.map(r =>
          r.id === action.payload.id ? action.payload : r
        ),
      }
    case 'DELETE_RESERVATION': {
      const res = state.reservations.find(r => r.id === action.payload)
      const updatedRooms = res
        ? state.rooms.map(r => r.id === res.roomId ? { ...r, status: 'available' } : r)
        : state.rooms
      return {
        ...state,
        reservations: state.reservations.filter(r => r.id !== action.payload),
        rooms: updatedRooms,
      }
    }
    case 'CHECK_IN': {
      const updatedRooms = state.rooms.map(r => {
        const res = state.reservations.find(res => res.id === action.payload)
        return res && r.id === res.roomId ? { ...r, status: 'occupied' } : r
      })
      return {
        ...state,
        reservations: state.reservations.map(r =>
          r.id === action.payload ? { ...r, status: 'checked-in' } : r
        ),
        rooms: updatedRooms,
      }
    }
    case 'CHECK_OUT': {
      const updatedRooms = state.rooms.map(r => {
        const res = state.reservations.find(res => res.id === action.payload)
        return res && r.id === res.roomId ? { ...r, status: 'available' } : r
      })
      return {
        ...state,
        reservations: state.reservations.map(r =>
          r.id === action.payload ? { ...r, status: 'checked-out' } : r
        ),
        rooms: updatedRooms,
      }
    }

    default:
      return state
  }
}

export function HotelProvider({ children }) {
  const [state, dispatch] = useReducer(hotelReducer, initialState)
  return (
    <HotelContext.Provider value={{ state, dispatch }}>
      {children}
    </HotelContext.Provider>
  )
}

export function useHotel() {
  const ctx = useContext(HotelContext)
  if (!ctx) throw new Error('useHotel must be used within HotelProvider')
  return ctx
}

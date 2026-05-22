export const initialRooms = [
  { id: 'R101', number: '101', type: 'Standard', floor: 1, capacity: 2, price: 89,  status: 'available',    amenities: ['WiFi', 'TV', 'AC'] },
  { id: 'R102', number: '102', type: 'Standard', floor: 1, capacity: 2, price: 89,  status: 'occupied',     amenities: ['WiFi', 'TV', 'AC'] },
  { id: 'R103', number: '103', type: 'Standard', floor: 1, capacity: 2, price: 89,  status: 'available',    amenities: ['WiFi', 'TV', 'AC'] },
  { id: 'R104', number: '104', type: 'Standard', floor: 1, capacity: 2, price: 89,  status: 'maintenance',  amenities: ['WiFi', 'TV', 'AC'] },
  { id: 'R201', number: '201', type: 'Deluxe',   floor: 2, capacity: 2, price: 149, status: 'available',    amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'City View'] },
  { id: 'R202', number: '202', type: 'Deluxe',   floor: 2, capacity: 2, price: 149, status: 'reserved',     amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'City View'] },
  { id: 'R203', number: '203', type: 'Deluxe',   floor: 2, capacity: 3, price: 169, status: 'available',    amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'City View'] },
  { id: 'R301', number: '301', type: 'Suite',    floor: 3, capacity: 4, price: 299, status: 'available',    amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'Ocean View', 'Living Room'] },
  { id: 'R302', number: '302', type: 'Suite',    floor: 3, capacity: 4, price: 299, status: 'occupied',     amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'Ocean View', 'Living Room'] },
  { id: 'R401', number: '401', type: 'Penthouse',floor: 4, capacity: 6, price: 599, status: 'available',    amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'Panoramic View', 'Kitchen', 'Private Pool'] },
]

export const initialGuests = [
  { id: 'G001', firstName: 'James',   lastName: 'Carter',   email: 'james.carter@email.com',   phone: '+1-555-0101', address: '123 Main St, New York, NY', idType: 'Passport', idNumber: 'US123456', createdAt: '2024-01-15' },
  { id: 'G002', firstName: 'Sofia',   lastName: 'Martinez', email: 'sofia.m@email.com',         phone: '+1-555-0202', address: '456 Oak Ave, Los Angeles, CA', idType: 'Driver License', idNumber: 'CA789012', createdAt: '2024-02-20' },
  { id: 'G003', firstName: 'Liam',    lastName: 'Johnson',  email: 'liam.j@email.com',          phone: '+1-555-0303', address: '789 Pine Rd, Chicago, IL', idType: 'Passport', idNumber: 'US345678', createdAt: '2024-03-10' },
  { id: 'G004', firstName: 'Aisha',   lastName: 'Patel',    email: 'aisha.p@email.com',         phone: '+1-555-0404', address: '321 Elm St, Houston, TX', idType: 'National ID', idNumber: 'TX901234', createdAt: '2024-04-05' },
  { id: 'G005', firstName: 'Noah',    lastName: 'Williams', email: 'noah.w@email.com',          phone: '+1-555-0505', address: '654 Maple Dr, Phoenix, AZ', idType: 'Passport', idNumber: 'US567890', createdAt: '2024-05-18' },
]

export const initialReservations = [
  {
    id: 'RES001', guestId: 'G001', roomId: 'R102',
    checkIn: '2026-05-20', checkOut: '2026-05-25',
    adults: 2, children: 0,
    status: 'checked-in',
    totalAmount: 445, paidAmount: 445,
    specialRequests: 'Late checkout if possible',
    createdAt: '2026-05-01',
  },
  {
    id: 'RES002', guestId: 'G002', roomId: 'R202',
    checkIn: '2026-05-24', checkOut: '2026-05-28',
    adults: 2, children: 1,
    status: 'confirmed',
    totalAmount: 596, paidAmount: 200,
    specialRequests: 'Extra pillows',
    createdAt: '2026-05-10',
  },
  {
    id: 'RES003', guestId: 'G003', roomId: 'R302',
    checkIn: '2026-05-22', checkOut: '2026-05-26',
    adults: 2, children: 2,
    status: 'checked-in',
    totalAmount: 1196, paidAmount: 1196,
    specialRequests: '',
    createdAt: '2026-05-12',
  },
  {
    id: 'RES004', guestId: 'G004', roomId: 'R201',
    checkIn: '2026-05-30', checkOut: '2026-06-03',
    adults: 2, children: 0,
    status: 'pending',
    totalAmount: 596, paidAmount: 0,
    specialRequests: 'Honeymoon setup',
    createdAt: '2026-05-15',
  },
  {
    id: 'RES005', guestId: 'G005', roomId: 'R101',
    checkIn: '2026-04-10', checkOut: '2026-04-14',
    adults: 1, children: 0,
    status: 'checked-out',
    totalAmount: 356, paidAmount: 356,
    specialRequests: '',
    createdAt: '2026-04-01',
  },
]

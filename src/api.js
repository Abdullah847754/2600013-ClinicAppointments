// Name: Abdullah Rasheed | Reg No: 2600013
// Fake REST API: the data is saved in localStorage
export const FAILURE_RATE = 0.09 // D = 3 (set to 1 to test failures)
const KEY = 'clinic-v2' // version key: change it if the data shape changes
const CLOCK_KEY = 'clinic-clock'
const CLOCK_START = '2026-12-01T09:00'
const HALF_HOUR = 30 * 60 * 1000

export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

const doctors = [
  { id: 'd1', name: 'Dr. Sara Khan', specialty: 'Cardiology' },
  { id: 'd2', name: 'Dr. Ali Raza', specialty: 'Dermatology' },
  { id: 'd3', name: 'Dr. Hina Malik', specialty: 'Pediatrics' },
  { id: 'd4', name: 'Dr. Usman Tariq', specialty: 'Orthopedics' },
  { id: 'd5', name: 'Dr. Ayesha Noor', specialty: 'Neurology' },
]

// SPECIAL RULE: 20% surcharge for appointments at or after 5 PM
const price = (time) => (new Date(time).getHours() >= 17 ? 2400 : 2000)

function seed() {
  const patients = ['Ahmed', 'Fatima', 'Bilal', 'Zainab', 'Hamza', 'Maryam'].map((name, i) => (
    { id: `p${i + 1}`, name, age: 20 + i * 5, gender: i % 2 ? 'female' : 'male', phone: `0300000000${i}` }
  ))
  const times = ['02T10:00', '02T17:00', '03T11:00', '03T18:30', '04T09:30', '04T12:00']
  const appointments = times.map((t, i) => (
    { id: `a${i + 1}`, doctorId: `d${(i % 5) + 1}`, patientId: `p${i + 1}`, time: `2026-12-${t}`, notes: '', fee: price(`2026-12-${t}`) }
  ))
  return { patients, appointments }
}

// a broken or old save falls back to the demo data instead of crashing
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY))
    if (Array.isArray(data.patients) && Array.isArray(data.appointments)) return data
  } catch { /* use the demo data */ }
  return seed()
}
const save = (data) => localStorage.setItem(KEY, JSON.stringify(data))

// app clock: every "now" check uses this, never the real time
export const getNow = () => localStorage.getItem(CLOCK_KEY) || CLOCK_START
export const resetClock = () => localStorage.removeItem(CLOCK_KEY)
export function advanceClock(hours) {
  const date = new Date(new Date(getNow()).getTime() + hours * 3600000)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  localStorage.setItem(CLOCK_KEY, local.toISOString().slice(0, 16))
}

function send(action) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (Math.random() < FAILURE_RATE) throw new ApiError(500, 'Server busy, try again')
        resolve(action())
      } catch (error) {
        reject(error)
      }
    }, 300 + Math.random() * 500)
  })
}

const invalid = (fields) => {
  if (Object.keys(fields).length) throw new ApiError(400, 'Please fix the errors', fields)
}

// H1: each visit is 30 minutes; touching times are allowed
const overlaps = (a, b) => a.id !== b.id && a.doctorId === b.doctorId &&
  Math.abs(new Date(a.time) - new Date(b.time)) < HALF_HOUR

function checkClash(data, item) {
  const clash = data.appointments.find((a) => overlaps(a, item))
  if (!clash) return
  const who = data.patients.find((p) => p.id === clash.patientId)?.name
  throw new ApiError(409, `Clashes with ${who}'s appointment at ${clash.time.replace('T', ' ')}`)
}

export function validateAppointment(input) {
  const errors = {}
  if (!input.doctorId) errors.doctorId = 'Choose a doctor'
  if (!input.patientId) errors.patientId = 'Choose a patient'
  if (!input.time) errors.time = 'Choose a date and time'
  else if (input.time <= getNow()) errors.time = 'Time must be after the app clock'
  if ((input.notes || '').length > 100) errors.notes = 'Use 100 characters or fewer'
  return errors
}

export function validatePatient(input) {
  const errors = {}
  if (!input.name?.trim()) errors.name = 'Enter a name'
  if (!(Number(input.age) >= 1 && Number(input.age) <= 120)) errors.age = 'Age must be 1 to 120'
  if (!input.gender) errors.gender = 'Choose a gender'
  if (!/^\d{11}$/.test(input.phone || '')) errors.phone = 'Phone must have 11 digits'
  if (!input.consent) errors.consent = 'Consent is required'
  return errors
}

export const listDoctors = () => send(() => doctors)
export const listPatients = () => send(() => read().patients)
export const listAppointments = () => send(() => read().appointments)

export const createPatient = (input) => send(() => {
  invalid(validatePatient(input))
  const data = read()
  if (data.patients.some((p) => p.phone === input.phone)) {
    throw new ApiError(409, 'This phone number is already registered')
  }
  const item = { id: crypto.randomUUID(), name: input.name.trim(), age: Number(input.age), gender: input.gender, phone: input.phone }
  save({ ...data, patients: [...data.patients, item] })
  return item
})

// a patient with appointments cannot be deleted
export const removePatient = (id) => send(() => {
  const data = read()
  if (!data.patients.some((p) => p.id === id)) throw new ApiError(404, 'Patient not found')
  if (data.appointments.some((a) => a.patientId === id)) {
    throw new ApiError(409, 'Cancel this patient\'s appointments first')
  }
  save({ ...data, patients: data.patients.filter((p) => p.id !== id) })
  return id
})

// used by both create and update
function saveAppointment(input, id) {
  invalid(validateAppointment(input))
  const data = read()
  if (id && !data.appointments.some((a) => a.id === id)) throw new ApiError(404, 'Appointment not found')
  const item = {
    id: id || crypto.randomUUID(), doctorId: input.doctorId, patientId: input.patientId,
    time: input.time, notes: input.notes || '', fee: price(input.time),
  }
  checkClash(data, item)
  const appointments = id
    ? data.appointments.map((a) => (a.id === id ? item : a))
    : [...data.appointments, item]
  save({ ...data, appointments })
  return item
}
export const createAppointment = (input) => send(() => saveAppointment(input))
export const updateAppointment = (input) => send(() => saveAppointment(input, input.id))

export const removeAppointment = (id) => send(() => {
  const data = read()
  if (!data.appointments.some((a) => a.id === id)) throw new ApiError(404, 'Appointment not found')
  save({ ...data, appointments: data.appointments.filter((a) => a.id !== id) })
  return id
})

// H4: undo puts the appointment back, unless that is no longer possible
export const restoreAppointment = (item) => send(() => {
  const data = read()
  if (!data.patients.some((p) => p.id === item.patientId)) throw new ApiError(409, 'Cannot undo: the patient was deleted')
  checkClash(data, item)
  save({ ...data, appointments: [...data.appointments, item] })
  return item
})

// H10: the whole file is checked before anything is saved
export const importData = (file) => send(() => {
  if (!Array.isArray(file?.patients) || !Array.isArray(file?.appointments)) {
    throw new ApiError(400, 'The file needs a patients list and an appointments list')
  }
  const ids = new Set()
  file.patients.forEach((p, i) => {
    if (!p?.id || ids.has(p.id) || Object.keys(validatePatient({ ...p, consent: true })).length) {
      throw new ApiError(400, `Patient ${i + 1} is not valid`)
    }
    ids.add(p.id)
  })
  const clean = []
  file.appointments.forEach((a, i) => {
    const known = doctors.some((d) => d.id === a?.doctorId) && ids.has(a?.patientId)
    if (!a?.id || !known || Number.isNaN(Date.parse(a.time))) throw new ApiError(400, `Appointment ${i + 1} is not valid`)
    if (clean.some((b) => b.id === a.id || overlaps(a, b))) throw new ApiError(409, `Appointment ${i + 1} is a duplicate or clashes`)
    clean.push({ id: a.id, doctorId: a.doctorId, patientId: a.patientId, time: a.time, notes: String(a.notes || ''), fee: price(a.time) })
  })
  save({ patients: file.patients, appointments: clean })
  return true
})

export const resetData = () => send(() => {
  save(seed())
  resetClock()
  return true
})

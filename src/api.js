// Name: Abdullah Rasheed | Reg No: 2600013
const FAILURE_RATE = 0.09
const KEY = 'appointments-v1'
const doctors = [
  { id: 'd1', name: 'Dr. Sara Khan', specialty: 'Cardiology' },
  { id: 'd2', name: 'Dr. Ali Raza', specialty: 'Dermatology' },
  { id: 'd3', name: 'Dr. Hina Malik', specialty: 'Pediatrics' },
]

function send(action) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (Math.random() < FAILURE_RATE) throw new Error('Server busy, try again')
        resolve(action())
      } catch (error) {
        reject(error)
      }
    }, 300 + Math.random() * 500)
  })
}

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}
const save = (list) => localStorage.setItem(KEY, JSON.stringify(list))

// SPECIAL RULE: 20% surcharge for appointments at or after 5 PM
const price = (time) => (new Date(time).getHours() >= 17 ? 2400 : 2000)

export const listDoctors = () => send(() => doctors)
export const listAppointments = () => send(read)

export const addAppointment = (data) => send(() => {
  if (!data.doctorId || !data.time) throw new Error('Choose a doctor and a time')
  const list = read()
  // H1: each visit is 30 minutes; touching times are allowed
  const clash = list.find((a) => a.doctorId === data.doctorId &&
    Math.abs(new Date(a.time) - new Date(data.time)) < 30 * 60 * 1000)
  if (clash) throw new Error(`Clashes with the appointment at ${clash.time.replace('T', ' ')}`)
  const item = { ...data, id: crypto.randomUUID(), fee: price(data.time) }
  save([...list, item])
  return item
})

// edit an appointment: same checks as booking, but ignore the one being edited
export const updateAppointment = (data) => send(() => {
  if (!data.doctorId || !data.time) throw new Error('Choose a doctor and a time')
  const list = read()
  if (!list.some((a) => a.id === data.id)) throw new Error('Appointment not found')
  const clash = list.find((a) => a.id !== data.id && a.doctorId === data.doctorId &&
    Math.abs(new Date(a.time) - new Date(data.time)) < 30 * 60 * 1000)
  if (clash) throw new Error(`Clashes with the appointment at ${clash.time.replace('T', ' ')}`)
  const item = { ...data, fee: price(data.time) }
  save(list.map((a) => (a.id === item.id ? item : a)))
  return item
})

export const removeAppointment = (id) => send(() => {
  save(read().filter((a) => a.id !== id))
  return id
})

export const restoreAppointment = (item) => send(() => {
  const list = read()
  const taken = list.some((a) => a.doctorId === item.doctorId &&
    Math.abs(new Date(a.time) - new Date(item.time)) < 30 * 60 * 1000)
  if (taken) throw new Error('Cannot undo: that time is already taken')
  save([...list, item])
  return item
})

export const importAppointments = (list) => send(() => {
  if (!Array.isArray(list)) throw new Error('The file must contain a list')
  const clean = []
  list.forEach((a, i) => {
    const validDoctor = doctors.some((d) => d.id === a?.doctorId)
    if (!a?.id || !validDoctor || Number.isNaN(Date.parse(a.time))) {
      throw new Error(`Record ${i + 1} is not a valid appointment`)
    }
    const clash = clean.some((b) => b.id === a.id || (b.doctorId === a.doctorId &&
      Math.abs(new Date(b.time) - new Date(a.time)) < 30 * 60 * 1000))
    if (clash) throw new Error(`Record ${i + 1} is a duplicate or clashes`)
    clean.push({ id: a.id, doctorId: a.doctorId, time: a.time, fee: price(a.time) })
  })
  save(clean)
  return clean
})
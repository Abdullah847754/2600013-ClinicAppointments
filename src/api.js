// Name: Abdullah Rasheed | Reg No: 2600013
const FAILURE_RATE = 0.09
const doctors = [
  { id: 'd1', name: 'Dr. Sara Khan', specialty: 'Cardiology' },
  { id: 'd2', name: 'Dr. Ali Raza', specialty: 'Dermatology' },
  { id: 'd3', name: 'Dr. Hina Malik', specialty: 'Pediatrics' },
]

export const listDoctors = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < FAILURE_RATE) reject(new Error('Server busy, try again'))
      else resolve(doctors)
    }, 500)
  })
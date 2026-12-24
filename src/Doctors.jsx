// Name: Abdullah Rasheed | Reg No: 2600013
import { Link, useParams } from 'react-router-dom'

const doctors = [
  { id: 'd1', name: 'Dr. Sara Khan', specialty: 'Cardiology' },
  { id: 'd2', name: 'Dr. Ali Raza', specialty: 'Dermatology' },
  { id: 'd3', name: 'Dr. Hina Malik', specialty: 'Pediatrics' },
]

export default function Doctors() {
  return (
    <ul>
      {doctors.map((d) => (
        <li key={d.id}><Link to={`/doctors/${d.id}`}>{d.name}</Link></li>
      ))}
    </ul>
  )
}

export function DoctorDetails() {
  const { id } = useParams()
  const doctor = doctors.find((d) => d.id === id)

  if (!doctor) return <p>Doctor not found</p>
  return <p>{doctor.name} ({doctor.specialty})</p>
}
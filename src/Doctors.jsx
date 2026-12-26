// Name: Abdullah Rasheed | Reg No: 2600013
import { Link, useParams } from 'react-router-dom'
import { useData } from './hooks'
import { Status, EmptyState } from './ui'

export default function Doctors() {
  const data = useData()
  if (data.status !== 'done') return <Status {...data} />
  return (
    <div>
      <h2>Doctors</h2>
      <ul>
        {data.doctors.map((d) => (
          <li key={d.id} className="card"><Link to={`/doctors/${d.id}`}>{d.name}</Link><span>{d.specialty}</span></li>
        ))}
      </ul>
    </div>
  )
}

// joins doctors, appointments and patients
export function DoctorDetails() {
  const { id } = useParams()
  const data = useData()
  if (data.status !== 'done') return <Status {...data} />
  const doctor = data.doctors.find((d) => d.id === id)
  if (!doctor) return <p>Doctor not found. <Link to="/doctors">Back</Link></p>
  const list = data.appointments.filter((a) => a.doctorId === id)
  return (
    <div>
      <h2>{doctor.name}</h2>
      <p>{doctor.specialty}</p>
      {list.length === 0 && <EmptyState to="/appointments/new" action="Book an appointment" />}
      <ul>
        {list.map((a) => (
          <li key={a.id} className="card">
            <Link to={`/appointments/${a.id}`}>{data.patients.find((p) => p.id === a.patientId)?.name}</Link>
            <span>{a.time.replace('T', ' ')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

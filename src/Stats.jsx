// Name: Abdullah Rasheed | Reg No: 2600013
// H8: statistics with a bar chart made of plain div elements
import { useMemo } from 'react'
import { useData } from './hooks'
import { Status, EmptyState } from './ui'

const LIMIT = 2 // doctors with more bookings than this are highlighted

function BarRow({ name, count, total }) {
  return (
    <div>
      <p>{name}: {count} {count > LIMIT && '(over limit)'}</p>
      <div className={count > LIMIT ? 'bar over' : 'bar'} style={{ width: `${(count / total) * 100}%` }} />
    </div>
  )
}

export default function Stats() {
  const data = useData()
  const { doctors, appointments } = data
  const rows = useMemo(() => doctors.map((d) => ({
    ...d, count: appointments.filter((a) => a.doctorId === d.id).length,
  })), [doctors, appointments])
  const total = useMemo(() => appointments.reduce((sum, a) => sum + a.fee, 0), [appointments])

  if (data.status !== 'done') return <Status {...data} />
  if (appointments.length === 0) return <EmptyState to="/appointments/new" action="Book an appointment" />
  return (
    <div>
      <h2>Statistics</h2>
      <p>Appointments: {appointments.length} | Total fees: Rs. {total}</p>
      {rows.map((r) => <BarRow key={r.id} name={r.name} count={r.count} total={appointments.length} />)}
    </div>
  )
}

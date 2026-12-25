// Name: Abdullah Rasheed | Reg No: 2600013
import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchDoctors, fetchAppointments } from './store'

const LIMIT = 2 // doctors with more bookings than this are highlighted

export default function Stats() {
  const dispatch = useDispatch()
  const doctors = useSelector((s) => s.doctors)
  const appointments = useSelector((s) => s.appointments)

  const load = () => {
    dispatch(fetchDoctors())
    dispatch(fetchAppointments())
  }
  useEffect(load, [dispatch])

  const rows = useMemo(() => doctors.items.map((d) => ({
    ...d,
    count: appointments.items.filter((a) => a.doctorId === d.id).length,
  })), [doctors.items, appointments.items])
  const total = useMemo(
    () => appointments.items.reduce((sum, a) => sum + a.fee, 0),
    [appointments.items],
  )

  if (doctors.status === 'error' || appointments.status === 'error') {
    return <p>Could not load. <button onClick={load}>Retry</button></p>
  }
  if (doctors.status !== 'done' || appointments.status !== 'done') return <p>Loading...</p>
  if (appointments.items.length === 0) {
    return <p>Nothing here yet. <Link to="/appointments">Book an appointment</Link></p>
  }

  return (
    <div>
      <p>Appointments: {appointments.items.length} | Total fees: Rs. {total}</p>
      {rows.map((r) => (
        <div key={r.id}>
          <p>{r.name}: {r.count} {r.count > LIMIT && '(over limit)'}</p>
          <div
            className={r.count > LIMIT ? 'bar over' : 'bar'}
            style={{ width: `${(r.count / appointments.items.length) * 100}%` }}
          />
        </div>
      ))}
    </div>
  )
}

// Name: Abdullah Rasheed | Reg No: 2600013
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDoctors, fetchAppointments, bookAppointment, cancelAppointment } from './store'

export default function Appointments() {
  const dispatch = useDispatch()
  const doctors = useSelector((s) => s.doctors.items)
  const { items, status } = useSelector((s) => s.appointments)
  const [form, setForm] = useState({ doctorId: '', time: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => {
    dispatch(fetchDoctors())
    dispatch(fetchAppointments())
  }
  useEffect(load, [dispatch])

  const run = async (thunk, success) => {
    setBusy(true)
    try {
      await dispatch(thunk).unwrap()
      setMessage(success)
    } catch (error) {
      setMessage(error.message)
    }
    setBusy(false)
  }
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    run(bookAppointment(form), 'Booked')
  }

  if (status === 'loading') return <p>Loading...</p>
  if (status === 'error') return <p>Could not load. <button onClick={load}>Retry</button></p>

  return (
    <div>
      <form onSubmit={submit}>
        <label>Doctor
          <select name="doctorId" value={form.doctorId} onChange={change} required>
            <option value="">Select</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label>Time <input type="datetime-local" name="time" value={form.time} onChange={change} required /></label>
        <button disabled={busy}>Book</button>
      </form>
      {doctors.length === 0 && <button onClick={load}>Reload doctors</button>}
      <p role="status">{message}</p>
      {items.length === 0 && <p>Nothing here yet. Book an appointment above.</p>}
      <ul>
        {items.map((a) => (
          <li key={a.id}>
            {doctors.find((d) => d.id === a.doctorId)?.name}, {a.time.replace('T', ' ')}, Rs. {a.fee}
            <button disabled={busy} onClick={() => run(cancelAppointment(a.id), 'Cancelled')}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
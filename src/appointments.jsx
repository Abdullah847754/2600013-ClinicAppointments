// Name: Abdullah Rasheed | Reg No: 2600013
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDoctors, fetchAppointments, bookAppointment, cancelAppointment, restoreAppointment, editAppointment } from './store'
import Modal from './Modal'

export default function Appointments() {
  const dispatch = useDispatch()
  const doctors = useSelector((s) => s.doctors.items)
  const { items, status } = useSelector((s) => s.appointments)
  const [form, setForm] = useState({ doctorId: '', time: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleted, setDeleted] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')


  const load = () => {
    dispatch(fetchDoctors())
    dispatch(fetchAppointments())
  }
  useEffect(load, [dispatch])

  // H4: the Undo button disappears after 5 seconds
  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => setDeleted(null), 5000)
    return () => clearTimeout(timer)
  }, [deleted])

  const run = async (thunk, success) => {
    setBusy(true)
    let ok = false
    try {
      await dispatch(thunk).unwrap()
      setMessage(success)
      ok = true
    } catch (error) {
      setMessage(error.message)
    }
    setBusy(false)
    return ok
  }
  const cancel = async (a) => {
    if (await run(cancelAppointment(a.id), 'Cancelled')) {
      setDeleted(a)
      if (a.id === editId) stopEdit()
    }
  }
  const undo = async () => {
    if (await run(restoreAppointment(deleted), 'Restored')) setDeleted(null)
  }
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const startEdit = (a) => {
    setEditId(a.id)
    setForm({ doctorId: a.doctorId, time: a.time })
  }
  const stopEdit = () => {
    setEditId(null)
    setForm({ doctorId: '', time: '' })
  }
  const submit = async (e) => {
    e.preventDefault()
    if (!editId) return run(bookAppointment(form), 'Booked')
    if (await run(editAppointment({ ...form, id: editId }), 'Updated')) stopEdit()
  }

  // search by doctor name or date
  const doctorName = (id) => doctors.find((d) => d.id === id)?.name || ''
  const shown = items.filter((a) =>
    `${doctorName(a.doctorId)} ${a.time.replace('T', ' ')}`.toLowerCase().includes(search.trim().toLowerCase()))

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
        <button disabled={busy}>{editId ? 'Save' : 'Book'}</button>
        {editId && <button type="button" onClick={stopEdit}>Stop editing</button>}
      </form>
      {doctors.length === 0 && <button onClick={load}>Reload doctors</button>}
      <p role="status">{message}</p>
      {deleted && <button disabled={busy} onClick={undo}>Undo</button>}
      {items.length === 0 && <p>Nothing here yet. Book an appointment above.</p>}

      <label>Search <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Doctor or date" /></label>
      {items.length > 0 && shown.length === 0 && <p>No matching appointments.</p>}
      <ul>
        {shown.map((a) => (
          <li key={a.id}>
            {doctorName(a.doctorId)}, {a.time.replace('T', ' ')}, Rs. {a.fee}
            <button disabled={busy} onClick={() => startEdit(a)}>Edit</button>
            <button disabled={busy} onClick={() => setConfirm(a)}>Cancel</button>
          </li>
        ))}
      </ul>
      {confirm && (
        <Modal
          text="Cancel this appointment?"
          onYes={() => { cancel(confirm); setConfirm(null) }}
          onNo={() => setConfirm(null)}
        />
      )}
    </div>
  )
}
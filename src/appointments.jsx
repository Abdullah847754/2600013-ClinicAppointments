// Name: Abdullah Rasheed | Reg No: 2600013
// Appointment pages: list, details, and one form for create and edit
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { validateAppointment, getNow } from './api'
import { bookAppointment, editAppointment, cancelAppointment, restoreAppointment } from './store'
import { useData, useAction, useDebounce } from './hooks'
import { Status, Toast, Field, EmptyState } from './ui'
import Modal from './Modal'

const nameOf = (list, id) => list.find((x) => x.id === id)?.name || 'Unknown'
const show = (time) => time.replace('T', ' ')

function Filters({ filters, change, doctors }) {
  return (
    <div className="row">
      <label>Search <input type="search" name="search" value={filters.search} onChange={change} placeholder="Name or date" /></label>
      <label>Doctor
        <select name="doctorId" value={filters.doctorId} onChange={change}>
          <option value="">All</option>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      <label>Period
        <select name="period" value={filters.period} onChange={change}>
          <option value="">All</option>
          <option value="day">Before 5 PM</option>
          <option value="evening">5 PM or later</option>
        </select>
      </label>
      <label>Sort
        <select name="sort" value={filters.sort} onChange={change}>
          <option value="time">Time</option>
          <option value="fee">Fee</option>
        </select>
      </label>
    </div>
  )
}

function AppointmentItem({ item, doctors, patients, busy, onCancel }) {
  return (
    <li className="card">
      <Link to={`/appointments/${item.id}`}>{nameOf(patients, item.patientId)} with {nameOf(doctors, item.doctorId)}</Link>
      <span>{show(item.time)}{item.time < getNow() && ' (past)'}, Rs. {item.fee}</span>
      <span>
        <Link to={`/appointments/${item.id}/edit`}>Edit</Link>{' '}
        <button disabled={busy} onClick={() => onCancel(item)}>Cancel</button>
      </span>
    </li>
  )
}

export default function Appointments() {
  const data = useData()
  const location = useLocation()
  const action = useAction(location.state?.message)
  const [filters, setFilters] = useState({ search: '', doctorId: '', period: '', sort: 'time' })
  const [confirm, setConfirm] = useState(null)
  const [deleted, setDeleted] = useState(null)
  const search = useDebounce(filters.search.trim().toLowerCase())
  const { doctors, patients, appointments } = data

  // H4: the Undo button disappears after 5 seconds
  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => setDeleted(null), 5000)
    return () => clearTimeout(timer)
  }, [deleted])

  const shown = useMemo(() => appointments
    .filter((a) => !filters.doctorId || a.doctorId === filters.doctorId)
    .filter((a) => !filters.period || (a.fee === 2400) === (filters.period === 'evening'))
    .filter((a) => `${nameOf(patients, a.patientId)} ${nameOf(doctors, a.doctorId)} ${show(a.time)}`.toLowerCase().includes(search))
    .sort((a, b) => (filters.sort === 'fee' ? a.fee - b.fee : a.time.localeCompare(b.time))),
  [appointments, patients, doctors, filters, search])

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })
  const cancel = async () => {
    const item = confirm
    setConfirm(null)
    if (await action.run(cancelAppointment, item.id, 'Cancelled')) setDeleted(item)
  }
  const undo = async () => {
    const item = deleted
    setDeleted(null)
    await action.run(restoreAppointment, item, 'Restored')
  }

  if (data.status !== 'done') return <Status {...data} />

  return (
    <div>
      <h2>Appointments</h2>
      <Link to="/appointments/new">Book an appointment</Link>
      <Filters filters={filters} change={change} doctors={doctors} />
      <Toast message={action.message} retry={action.retry}>
        {deleted && <button disabled={action.busy} onClick={undo}>Undo</button>}
      </Toast>
      {appointments.length === 0 && <EmptyState to="/appointments/new" action="Book one" />}
      {appointments.length > 0 && shown.length === 0 && (
        <EmptyState action="Clear filters" onClick={() => setFilters({ search: '', doctorId: '', period: '', sort: 'time' })} />
      )}
      <ul>
        {shown.map((a) => (
          <AppointmentItem key={a.id} item={a} doctors={doctors} patients={patients} busy={action.busy} onCancel={setConfirm} />
        ))}
      </ul>
      {confirm && <Modal text="Cancel this appointment?" onYes={cancel} onNo={() => setConfirm(null)} />}
    </div>
  )
}

// one reusable form for create and edit
function AppointmentForm({ item, doctors, patients }) {
  const navigate = useNavigate()
  const action = useAction()
  const [form, setForm] = useState(item || { doctorId: '', patientId: '', time: '', notes: '' })
  const [errors, setErrors] = useState({})
  const shownErrors = { ...action.fields, ...errors } // server and client errors
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const found = validateAppointment(form)
    setErrors(found)
    if (Object.keys(found).length) return
    const message = item ? 'Updated' : 'Booked'
    if (await action.run(item ? editAppointment : bookAppointment, form, message)) {
      navigate('/appointments', { state: { message } })
    }
  }
  const options = (list) => list.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)

  return (
    <form onSubmit={submit} noValidate>
      <Field label="Doctor" error={shownErrors.doctorId}>
        <select name="doctorId" value={form.doctorId} onChange={change}><option value="">Select</option>{options(doctors)}</select>
      </Field>
      <Field label="Patient" error={shownErrors.patientId}>
        <select name="patientId" value={form.patientId} onChange={change}><option value="">Select</option>{options(patients)}</select>
      </Field>
      <Field label="Time" error={shownErrors.time}>
        <input type="datetime-local" name="time" value={form.time} onChange={change} />
      </Field>
      <Field label="Notes" error={shownErrors.notes}>
        <textarea name="notes" value={form.notes} onChange={change} />
      </Field>
      <button disabled={action.busy}>{item ? 'Save' : 'Book'}</button>
      <Toast message={action.message} retry={action.retry} />
    </form>
  )
}

export function AppointmentFormPage() {
  const { id } = useParams()
  const data = useData()
  if (data.status !== 'done') return <Status {...data} />
  const item = data.appointments.find((a) => a.id === id)
  if (id && !item) return <p>Appointment not found. <Link to="/appointments">Back</Link></p>
  return (
    <div>
      <h2>{id ? 'Edit' : 'Book'} appointment</h2>
      <p>App time now: {show(getNow())}</p>
      <AppointmentForm key={id || 'new'} item={item} doctors={data.doctors} patients={data.patients} />
    </div>
  )
}

export function AppointmentDetails() {
  const { id } = useParams()
  const data = useData()
  if (data.status !== 'done') return <Status {...data} />
  const item = data.appointments.find((a) => a.id === id)
  if (!item) return <p>Appointment not found. <Link to="/appointments">Back</Link></p>
  return (
    <div>
      <h2>Appointment details</h2>
      <p>Patient: {nameOf(data.patients, item.patientId)}</p>
      <p>Doctor: {nameOf(data.doctors, item.doctorId)}</p>
      <p>Time: {show(item.time)}</p>
      <p>Fee: Rs. {item.fee}</p>
      <p>Notes: {item.notes || 'None'}</p>
      <Link to={`/appointments/${id}/edit`}>Edit</Link>
    </div>
  )
}

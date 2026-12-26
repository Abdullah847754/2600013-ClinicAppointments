// Name: Abdullah Rasheed | Reg No: 2600013
import { useState } from 'react'
import { validatePatient } from './api'
import { addPatient, deletePatient } from './store'
import { useData, useAction } from './hooks'
import { Status, Toast, Field, EmptyState } from './ui'
import Modal from './Modal'

const EMPTY = { name: '', age: '', gender: '', phone: '', consent: false }

function PatientForm({ action }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const shownErrors = { ...action.fields, ...errors }
  const change = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }
  const submit = async (e) => {
    e.preventDefault()
    const found = validatePatient(form)
    setErrors(found)
    if (Object.keys(found).length) return
    if (await action.run(addPatient, form, 'Patient added')) setForm(EMPTY)
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Name" error={shownErrors.name}><input id="patient-name" name="name" value={form.name} onChange={change} /></Field>
      <Field label="Age" error={shownErrors.age}><input type="number" name="age" value={form.age} onChange={change} /></Field>
      <fieldset>
        <legend>Gender</legend>
        {['male', 'female'].map((g) => (
          <label key={g}><input type="radio" name="gender" value={g} checked={form.gender === g} onChange={change} /> {g}</label>
        ))}
        {shownErrors.gender && <p className="error">{shownErrors.gender}</p>}
      </fieldset>
      <Field label="Phone" error={shownErrors.phone}><input name="phone" value={form.phone} onChange={change} /></Field>
      <Field label="Consent to save details" error={shownErrors.consent}>
        <input type="checkbox" name="consent" checked={form.consent} onChange={change} />
      </Field>
      <button disabled={action.busy}>Add patient</button>
    </form>
  )
}

export default function Patients() {
  const data = useData()
  const action = useAction()
  const [confirm, setConfirm] = useState(null)
  if (data.status !== 'done') return <Status {...data} />
  const remove = () => {
    action.run(deletePatient, confirm.id, 'Patient deleted')
    setConfirm(null)
  }
  return (
    <div>
      <h2>Patients</h2>
      <PatientForm action={action} />
      <Toast message={action.message} retry={action.retry} />
      {data.patients.length === 0 && <EmptyState action="Add one" onClick={() => document.getElementById('patient-name').focus()} />}
      <ul>
        {data.patients.map((p) => (
          <li key={p.id} className="card">
            <span>{p.name}, {p.age}, {p.gender}, {p.phone}</span>
            <button disabled={action.busy} onClick={() => setConfirm(p)}>Delete</button>
          </li>
        ))}
      </ul>
      {confirm && <Modal text={`Delete ${confirm.name}?`} onYes={remove} onNo={() => setConfirm(null)} />}
    </div>
  )
}

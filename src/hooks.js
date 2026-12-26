// Name: Abdullah Rasheed | Reg No: 2600013
// Our own custom hooks
import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDoctors, fetchPatients, fetchAppointments } from './store'

// waits until the user stops typing
export function useDebounce(value, delay = 300) {
  const [result, setResult] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setResult(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return result
}

export function useLocalStorage(key, start) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? start
    } catch {
      return start
    }
  })
  const update = (next) => {
    localStorage.setItem(key, JSON.stringify(next))
    setValue(next)
  }
  return [value, update]
}

// loads all data and gives one status for the page
export function useData() {
  const dispatch = useDispatch()
  const doctors = useSelector((s) => s.doctors)
  const patients = useSelector((s) => s.patients)
  const appointments = useSelector((s) => s.appointments)
  const load = useCallback(() => {
    dispatch(fetchDoctors())
    dispatch(fetchPatients())
    dispatch(fetchAppointments())
  }, [dispatch])
  useEffect(load, [load])
  const all = [doctors, patients, appointments]
  const failed = all.find((s) => s.status === 'error')
  const status = failed ? 'error' : all.every((s) => s.status === 'done') ? 'done' : 'loading'
  return { doctors: doctors.items, patients: patients.items, appointments: appointments.items, status, error: failed?.error, load }
}

// runs a save or delete: busy flag, message, field errors and retry
export function useAction(startMessage = '') {
  const dispatch = useDispatch()
  const [state, setState] = useState({ busy: false, message: startMessage, fields: {}, retry: null })
  const run = async (thunk, arg, success) => {
    setState({ busy: true, message: 'Saving...', fields: {}, retry: null })
    try {
      await dispatch(thunk(arg)).unwrap()
      setState({ busy: false, message: success, fields: {}, retry: null })
      return true
    } catch (error) {
      setState({ busy: false, message: error.message, fields: error.fields, retry: () => run(thunk, arg, success) })
      return false
    }
  }
  return { ...state, run }
}

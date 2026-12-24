// Name: Abdullah Rasheed | Reg No: 2600013
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { fetchDoctors } from './store'

function useDoctors() {
  const dispatch = useDispatch()
  const state = useSelector((s) => s.doctors)
  useEffect(() => { dispatch(fetchDoctors()) }, [dispatch])
  return { ...state, retry: () => dispatch(fetchDoctors()) }
}

function Status({ status, error, retry }) {
  if (status === 'loading') return <p>Loading...</p>
  return <p>{error} <button onClick={retry}>Retry</button></p>
}

export default function Doctors() {
  const data = useDoctors()
  if (data.status !== 'done') return <Status {...data} />
  return (
    <ul>
      {data.items.map((d) => (
        <li key={d.id}><Link to={`/doctors/${d.id}`}>{d.name}</Link></li>
      ))}
    </ul>
  )
}

export function DoctorDetails() {
  const { id } = useParams()
  const data = useDoctors()
  if (data.status !== 'done') return <Status {...data} />
  const doctor = data.items.find((d) => d.id === id)
  if (!doctor) return <p>Doctor not found</p>
  return <p>{doctor.name} ({doctor.specialty})</p>
}
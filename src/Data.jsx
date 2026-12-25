// Name: Abdullah Rasheed | Reg No: 2600013
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAppointments } from './store'
import { importAppointments } from './api'

export default function Data() {
  const dispatch = useDispatch()
  const { items, status } = useSelector((s) => s.appointments)
  const [message, setMessage] = useState('')

  useEffect(() => { dispatch(fetchAppointments()) }, [dispatch])

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'appointments.json'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const importFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    const reader = new FileReader()
    reader.onload = async () => {
      setMessage('Importing...')
      try {
        await importAppointments(JSON.parse(reader.result))
        dispatch(fetchAppointments())
        setMessage('Import successful')
      } catch (error) {
        setMessage(error instanceof SyntaxError ? 'This is not a valid JSON file' : error.message)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div>
      <button onClick={exportFile} disabled={status !== 'done'}>Export</button>
      <label>Import <input type="file" accept=".json" onChange={importFile} /></label>
      <p role="status">{message}</p>
    </div>
  )
}
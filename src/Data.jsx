// Name: Abdullah Rasheed | Reg No: 2600013
// H10: export and import a JSON file
import { useState } from 'react'
import { importData } from './api'
import { useData } from './hooks'
import { Status, Toast } from './ui'

export default function Data() {
  const data = useData()
  const [result, setResult] = useState({ message: '' })

  const exportFile = () => {
    const content = { patients: data.patients, appointments: data.appointments }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }))
    link.download = 'clinic.json'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const send = async (content) => {
    setResult({ message: 'Importing...' })
    try {
      await importData(content)
      data.load()
      setResult({ message: 'Import successful' })
    } catch (error) {
      setResult({ message: error.message, retry: () => send(content) })
    }
  }

  const importFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    const reader = new FileReader()
    reader.onload = () => {
      try {
        send(JSON.parse(reader.result))
      } catch {
        setResult({ message: 'This is not a valid JSON file' })
      }
    }
    reader.readAsText(file)
  }

  if (data.status !== 'done') return <Status {...data} />
  return (
    <div>
      <h2>Import and export</h2>
      <button onClick={exportFile}>Export</button>
      <label>Import <input type="file" accept=".json" onChange={importFile} /></label>
      <Toast {...result} />
    </div>
  )
}

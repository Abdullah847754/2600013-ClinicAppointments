// Name: Abdullah Rasheed | Reg No: 2600013
import { useEffect } from 'react'

export default function Modal({ text, onYes, onNo }) {
  // close the popup with the Esc key
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onNo()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onNo])

  return (
    <div className="overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-label={text}>
        <p>{text}</p>
        <button onClick={onYes}>Yes</button>
        <button onClick={onNo} autoFocus>No</button>
      </div>
    </div>
  )
}

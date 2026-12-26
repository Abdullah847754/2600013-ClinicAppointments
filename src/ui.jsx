// Name: Abdullah Rasheed | Reg No: 2600013
// Small components that are reused on many pages
import { Link } from 'react-router-dom'

export function Status({ status, error, load }) {
  if (status === 'loading') return <p role="status">Loading...</p>
  return <p role="alert">{error} <button onClick={load}>Retry</button></p>
}

export function Toast({ message, retry, children }) {
  if (!message && !children) return null
  return (
    <div className="toast" role="status">
      <span>{message}</span>
      {retry && <button onClick={retry}>Retry</button>}
      {children}
    </div>
  )
}

export function Field({ label, error, children }) {
  return (
    <div className="field">
      <label>{label} {children}</label>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

export function EmptyState({ to, action, onClick }) {
  return (
    <p>Nothing here yet. {to ? <Link to={to}>{action}</Link> : <button onClick={onClick}>{action}</button>}</p>
  )
}

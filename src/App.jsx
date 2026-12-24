// Name: Abdullah Rasheed | Reg No: 2600013
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext()

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

function Login() {
  const { login } = useContext(AuthContext)
  const [form, setForm] = useState({ name: '', email: '', role: 'patient' })
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    login(form)
  }

  return (
    <form onSubmit={submit}>
      <label>Name <input name="name" value={form.name} onChange={change} required /></label>
      <label>Email <input type="email" name="email" value={form.email} onChange={change} required /></label>
      <label>Role
        <select name="role" value={form.role} onChange={change}>
          <option value="patient">Patient</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <button>Login</button>
    </form>
  )
}

function Home() {
  const { user, logout } = useContext(AuthContext)
  return (
    <div>
      <p>Welcome {user.name} ({user.role})</p>
      <button onClick={logout}>Logout</button>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(readUser)
  const login = (data) => {
    localStorage.setItem('user', JSON.stringify(data))
    setUser(data)
  }
  const logout = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {user ? <Home /> : <Login />}
    </AuthContext.Provider>
  )
}
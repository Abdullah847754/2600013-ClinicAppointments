// Name: Abdullah Rasheed | Reg No: 2600013
import { createContext, useContext, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import Doctors, { DoctorDetails } from './Doctors'
import Appointments from './appointments'
import Stats from './Stats'
import Data from './Data'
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
function AppRoutes() {
  const { user } = useContext(AuthContext)
  const location = useLocation()
  const guard = (page) =>
    user ? page : <Navigate to="/login" state={{ from: location.pathname }} />

  return (
    <>
      <nav> <Link to="/stats">Statistics</Link> <Link to="/appointments">Appointments</Link>  <Link to="/data">Import/Export</Link>   </nav>
      <Routes>
        <Route path="/data" element={guard(<Data />)} />
        <Route path="/stats" element={guard(<Stats />)} />
        <Route path="/appointments" element={guard(<Appointments />)} />
        <Route path="/login" element={user ? <Navigate to={location.state?.from || '/'} /> : <Login />} />
        <Route path="/" element={guard(<Home />)} />
        <Route path="/doctors" element={guard(<Doctors />)} />
        <Route path="*" element={<p>404: Page not found</p>} />
        <Route path="/doctors/:id" element={guard(<DoctorDetails />)} />
      </Routes>
    </>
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
      <BrowserRouter><AppRoutes /></BrowserRouter>
    </AuthContext.Provider>
  )
}
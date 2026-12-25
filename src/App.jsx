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

function ThemeButton() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')
  document.documentElement.dataset.theme = theme

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', next)
    setTheme(next)
  }
  return <button onClick={toggle}>{theme === 'light' ? 'Dark' : 'Light'} mode</button>
}

function AppRoutes() {
  const { user } = useContext(AuthContext)
  const location = useLocation()
  const guard = (page) =>
    user ? page : <Navigate to="/login" state={{ from: location.pathname }} />
  const isAdmin = user?.role === 'admin'
  const adminOnly = (page) => guard(isAdmin ? page : <p>403: Forbidden</p>)

  return (
    <>
      <nav>
        <Link to="/">Home</Link> | <Link to="/doctors">Doctors</Link> | <Link to="/appointments">Appointments</Link>
        {isAdmin && <> | <Link to="/stats">Statistics</Link> | <Link to="/data">Import/Export</Link></>}
        <ThemeButton />
      </nav>
      <Routes>
        <Route path="/login" element={user ? <Navigate to={location.state?.from || '/'} /> : <Login />} />
        <Route path="/" element={guard(<Home />)} />
        <Route path="/doctors" element={guard(<Doctors />)} />
        <Route path="/doctors/:id" element={guard(<DoctorDetails />)} />
        <Route path="/appointments" element={guard(<Appointments />)} />
        <Route path="/stats" element={adminOnly(<Stats />)} />
        <Route path="/data" element={adminOnly(<Data />)} />
        <Route path="*" element={<p>404: Page not found</p>} />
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
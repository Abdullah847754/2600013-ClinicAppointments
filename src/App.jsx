// Name: Abdullah Rasheed | Reg No: 2600013
import { createContext, useContext, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { advanceClock, getNow, resetClock, resetData } from './api'
import { useLocalStorage } from './hooks'
import { Field, Toast } from './ui'
import Doctors, { DoctorDetails } from './Doctors'
import Appointments, { AppointmentDetails, AppointmentFormPage } from './appointments'
import Patients from './Patients'
import Stats from './Stats'
import Data from './Data'

const AuthContext = createContext()

function Login() {
  const { login } = useContext(AuthContext)
  const [form, setForm] = useState({ name: '', login: '', role: 'patient' })
  const [errors, setErrors] = useState({})
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    const found = {}
    if (!form.name.trim()) found.name = 'Enter your name'
    if (!form.login.trim()) found.login = 'Enter your email or registration number'
    setErrors(found)
    if (!Object.keys(found).length) login(form)
  }
  return (
    <form onSubmit={submit} noValidate>
      <h2>Login</h2>
      <Field label="Name" error={errors.name}><input name="name" value={form.name} onChange={change} /></Field>
      <Field label="Email or Reg No" error={errors.login}><input name="login" value={form.login} onChange={change} /></Field>
      <Field label="Role">
        <select name="role" value={form.role} onChange={change}>
          <option value="patient">Patient</option>
          <option value="admin">Admin</option>
        </select>
      </Field>
      <button>Login</button>
    </form>
  )
}

// admin tools: app clock and reset
function AdminPanel() {
  const [now, setNow] = useState(getNow)
  const [result, setResult] = useState({ message: '' })
  const move = (change) => {
    change()
    setNow(getNow())
  }
  const reset = async () => {
    setResult({ message: 'Resetting...' })
    try {
      await resetData()
      setNow(getNow())
      setResult({ message: 'Demo data restored' })
    } catch (error) {
      setResult({ message: error.message, retry: reset })
    }
  }
  return (
    <div>
      <p>App clock: {now.replace('T', ' ')}</p>
      <button onClick={() => move(() => advanceClock(1))}>+1 hour</button>
      <button onClick={() => move(() => advanceClock(24))}>+1 day</button>
      <button onClick={() => move(resetClock)}>Reset clock</button>
      <p><button onClick={reset}>Reset demo data</button></p>
      <Toast {...result} />
    </div>
  )
}

function Home() {
  const { user, logout } = useContext(AuthContext)
  return (
    <div>
      <h2>Welcome {user.name} ({user.role})</h2>
      <button onClick={logout}>Logout</button>
      {user.role === 'admin' && <AdminPanel />}
    </div>
  )
}

function ThemeButton() {
  const [theme, setTheme] = useLocalStorage('theme-v2', 'light')
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      {theme === 'light' ? 'Dark' : 'Light'} mode
    </button>
  )
}

function Navbar({ user }) {
  const [open, setOpen] = useState(false) // phone menu
  return (
    <header>
      <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
      <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        {user && <>
          <Link to="/">Home</Link>
          <Link to="/doctors">Doctors</Link>
          <Link to="/appointments">Appointments</Link>
          {user.role === 'admin' && <>
            <Link to="/patients">Patients</Link>
            <Link to="/stats">Statistics</Link>
            <Link to="/data">Import/Export</Link>
          </>}
        </>}
        <ThemeButton />
      </nav>
    </header>
  )
}

// logged out goes to /login; wrong role goes to /forbidden
function Protected({ role, children }) {
  const { user } = useContext(AuthContext)
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to="/forbidden" />
  return children
}

function AppRoutes() {
  const { user } = useContext(AuthContext)
  const location = useLocation()
  const guard = (page, role) => <Protected role={role}>{page}</Protected>
  return (
    <>
      <Navbar user={user} />
      <main>
        <Routes>
          <Route path="/login" element={user ? <Navigate to={location.state?.from || '/'} /> : <Login />} />
          <Route path="/" element={guard(<Home />)} />
          <Route path="/doctors" element={guard(<Doctors />)} />
          <Route path="/doctors/:id" element={guard(<DoctorDetails />)} />
          <Route path="/appointments" element={guard(<Appointments />)} />
          <Route path="/appointments/new" element={guard(<AppointmentFormPage />)} />
          <Route path="/appointments/:id" element={guard(<AppointmentDetails />)} />
          <Route path="/appointments/:id/edit" element={guard(<AppointmentFormPage />)} />
          <Route path="/patients" element={guard(<Patients />, 'admin')} />
          <Route path="/stats" element={guard(<Stats />, 'admin')} />
          <Route path="/data" element={guard(<Data />, 'admin')} />
          <Route path="/forbidden" element={<p>403: Forbidden. <Link to="/">Go home</Link></p>} />
          <Route path="*" element={<p>404: Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </main>
    </>
  )
}

export default function App() {
  const [user, setUser] = useLocalStorage('user', null)
  return (
    <AuthContext.Provider value={{ user, login: setUser, logout: () => setUser(null) }}>
      <BrowserRouter><AppRoutes /></BrowserRouter>
    </AuthContext.Provider>
  )
}

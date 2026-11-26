import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useStore } from './lib/store'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import { Login, Signup } from './pages/Auth'
import Today from './pages/Today'
import Habits from './pages/Habits'
import CalendarPage from './pages/CalendarPage'
import Challenges from './pages/Challenges'
import Friends from './pages/Friends'
import Stats from './pages/Stats'
import Profile from './pages/Profile'

function Guard({ children }: { children: JSX.Element }) {
  const { user } = useStore()
  return user ? children : <Navigate to="/login" replace />
}
export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/app" element={<Guard><Layout /></Guard>}>
        <Route index element={<Today />} />
        <Route path="habits" element={<Habits />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="challenges" element={<Challenges />} />
        <Route path="friends" element={<Friends />} />
        <Route path="stats" element={<Stats />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

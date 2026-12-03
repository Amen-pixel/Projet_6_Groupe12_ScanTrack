import { Routes, Route } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import RequireAuth from './components/auth/RequireAuth'
import Dashboard from './pages/Dashboard'
import MyQr from './pages/MyQr'
import QrDetail from './pages/QrDetail'
import CreateQr from './pages/CreateQr'
import History from './pages/History'
import Stats from './pages/Stats'
import Profile from './pages/Profile'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/qr" element={<MyQr />} />
        <Route path="/qr/:id" element={<QrDetail />} />
        <Route path="/qr/nouveau" element={<CreateQr />} />
        <Route path="/historique" element={<History />} />
        <Route path="/statistiques" element={<Stats />} />
        <Route path="/profil" element={<Profile />} />
      </Route>
    </Routes>
  )
}

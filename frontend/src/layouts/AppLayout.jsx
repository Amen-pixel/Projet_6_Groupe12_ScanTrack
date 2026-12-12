import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import './AppLayout.css'
import SearchBox from '../components/search/SearchBox'
import { ThemeToggle } from '../theme'

const links = [
  ['/dashboard', 'Tableau de bord'],
  ['/qr', 'Mes QR codes'],
  ['/qr/nouveau', 'Créer un QR code'],
  ['/historique', 'Historique'],
  ['/statistiques', 'Statistiques'],
  ['/profil', 'Profil'],
]

export default function AppLayout() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  useEffect(() => {
    const refresh = () => setUser(JSON.parse(localStorage.getItem('user') || 'null'))
    window.addEventListener('user-updated', refresh)
    return () => window.removeEventListener('user-updated', refresh)
  }, [])
  const name = user?.name || 'Utilisateur'
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <strong>ScanTrack</strong>
          <small>Générez · Gérez · Analysez</small>
        </div>

        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className="nav-link">
              {label}
            </NavLink>
          ))}
        </nav>

        <footer>
          ScanTrack © 2026
          <br />
          Groupe 12 - Projet 6
        </footer>
      </aside>

      <div className="content">
        <header className="topbar">
          <SearchBox />
          <div className="topbar-actions">
            <ThemeToggle className="theme-toggle-btn" />
            <div className="user">
              <span className="avatar">{initials}</span>
              <span>Bonjour, {name}</span>
            </div>
          </div>
        </header>

        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
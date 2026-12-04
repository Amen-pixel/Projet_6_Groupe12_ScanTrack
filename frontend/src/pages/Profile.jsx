import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'

const emptyPasswords = { current_password: '', password: '', password_confirmation: '' }

export default function Profile() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '' })
  const [passwords, setPasswords] = useState(emptyPasswords)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => {
         const u = res.data.user ?? res.data
          setForm({ name: u.name, email: u.email })
      })
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false))
  }, [navigate])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const handlePasswordChange = (e) =>
    setPasswords({ ...passwords, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setErrors({})
    setSaving(true)

    const payload = { ...form }
    // On n'envoie les mots de passe que si un nouveau mot de passe est saisi
    if (passwords.password) Object.assign(payload, passwords)

    try {
      const res = await api.put('/profile', payload)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setPasswords(emptyPasswords)
      setMessage(res.data.message || 'Profil mis à jour.')
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {})
      else setMessage('Une erreur est survenue. Réessaie.')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch {}
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (loading) return <p>Chargement...</p>

  return (
    <div className="profile-page">
      <h1>Mon profil</h1>
      <form onSubmit={handleSubmit}>
        <label>Nom
          <input type="text" name="name" value={form.name} onChange={handleChange} required />
        </label>
        {errors.name && <p className="error">{errors.name[0]}</p>}

        <label>Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        {errors.email && <p className="error">{errors.email[0]}</p>}

        <h2>Changer le mot de passe (facultatif)</h2>

        <label>Mot de passe actuel
          <input type="password" name="current_password" value={passwords.current_password} onChange={handlePasswordChange} />
        </label>
        {errors.current_password && <p className="error">{errors.current_password[0]}</p>}

        <label>Nouveau mot de passe
          <input type="password" name="password" value={passwords.password} onChange={handlePasswordChange} />
        </label>
        {errors.password && <p className="error">{errors.password[0]}</p>}

        <label>Confirmer le nouveau mot de passe
          <input type="password" name="password_confirmation" value={passwords.password_confirmation} onChange={handlePasswordChange} />
        </label>

        {message && <p>{message}</p>}
        <button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
      </form>
      <button onClick={handleLogout}>Se déconnecter</button>
    </div>
  )
}
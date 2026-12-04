import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/client'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      const res = await api.post('/auth/register', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/dashboard')
    } catch (err) {
      setErrors(err.response?.status === 422
        ? err.response.data.errors || {}
        : { general: ["Une erreur est survenue. Réessaie."] })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <h1>Inscription</h1>
      <form onSubmit={handleSubmit}>
        <label>Nom
          <input type="text" name="name" value={form.name} onChange={handleChange} required />
        </label>
        {errors.name && <p className="error">{errors.name[0]}</p>}

        <label>Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        {errors.email && <p className="error">{errors.email[0]}</p>}

        <label>Mot de passe
          <input type="password" name="password" value={form.password} onChange={handleChange} required />
        </label>
        {errors.password && <p className="error">{errors.password[0]}</p>}

        <label>Confirmer le mot de passe
          <input type="password" name="password_confirmation" value={form.password_confirmation} onChange={handleChange} required />
        </label>

        {errors.general && <p className="error">{errors.general[0]}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Création...' : 'Créer mon compte'}</button>
      </form>
      <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
    </div>
  )
}
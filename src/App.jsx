import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'


function Home({ user, loading, onLogout }) {
  return (
    <div className="page">
      <header className="header">
        <h1>Cookies GMFF</h1>
        <nav className="nav">
          <Link to="/">Inicio</Link>
          <Link to="/login">Login</Link>
        </nav>
      </header>

      <section className="card">
        {loading ? (
          <p>Carregando autenticacao...</p>
        ) : user ? (
          <>
            <h2>Bem-vindo, {user.username}</h2>
            <p>Voce esta autenticado via HttpOnly Cookie.</p>
            <button type="button" onClick={onLogout}>
              Sair (Logout)
            </button>
          </>
        ) : (
          <>
            <h2>Voce nao esta logado</h2>
            <p>Use a pagina de login para entrar ou criar conta.</p>
            <Link className="primary-link" to="/login">
              Ir para Login
            </Link>
          </>
        )}
      </section>
    </div>
  )
}

function LoginPage({ onAuth }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAuth = async (endpoint) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Erro ao autenticar')
      }

      const data = await res.json().catch(() => ({}))
      onAuth({ username: data.username || data.user?.username || username })
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>Login</h1>
        <nav className="nav">
          <Link to="/">Inicio</Link>
        </nav>
      </header>

      <section className="card">
        <h2>Acesse sua conta</h2>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault()
            handleAuth('/api/login')
          }}
        >
          <label>
            Usuario
            <input
              className="input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          <label>
            Senha
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <div className="actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleAuth('/api/register')}
            >
              Criar Conta
            </button>
          </div>
        </form>
      </section>

      
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = async () => {
    await fetch('/api/logout')
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home user={user} loading={loading} onLogout={handleLogout} />} />
        <Route path="/login" element={<LoginPage onAuth={setUser} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
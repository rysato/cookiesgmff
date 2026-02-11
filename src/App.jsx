import { useState, useEffect } from 'react'

function App() {
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    fetch('/api/me')
      .then(res => {
        if (res.ok) return res.json()
        throw new Error('Nao logado')
      })
      .then(data => setUser(data.user))
      .catch(() => setUser(null))
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    if (res.ok) {
      setUser({ username }) 
    } else {
      alert('Erro ao logar')
    }
  }

  const handleRegister = async () => {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    if (res.ok) {
      const data = await res.json()
      setUser(data.user)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/logout')
    setUser(null)
  }

  if (user) {
    return (
      <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
        <h1>Bem-vindo, {user.username}</h1>
        <p>Voce esta autenticado via HttpOnly Cookie.</p>
        <button onClick={handleLogout}>Sair (Logout)</button>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Login / Registro</h1>
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Usuario"
          value={username}
          onChange={e => setUsername(e.target.value)}
          style={{ display: 'block', margin: '10px 0' }}
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ display: 'block', margin: '10px 0' }}
        />
        <button type="submit">Entrar</button>
        <button type="button" onClick={handleRegister} style={{ marginLeft: '10px' }}>
          Criar Conta
        </button>
      </form>
    </div>
  )
}

export default App
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api.config';
import '../styles/login-page.css';

export function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const email    = formData.get('username') as string;
    const password = formData.get('password') as string;

    try {
      setLoading(true);
      setError('');

      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? 'Usuário ou senha inválidos.');
        return;
      }

      localStorage.setItem('token', data.token ?? data.access_token);
      navigate('/clientes');
    } catch {
      setError('Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page-shell">
      <main className="login-page">
        <section className="login-card" aria-label="Tela de login">
          <div className="login-hero">
            <div className="hero-overlay"></div>
            <div className="hero-content">
              <p className="brand">MODUS</p>
              <h1>Organize o processo, liberte a criação.</h1>
            </div>
          </div>

          <div className="login-panel">
            <h2>Acesse sua conta</h2>

            <form className="login-form" onSubmit={handleSubmit}>
              <label htmlFor="username" className="sr-only">
                Usuario
              </label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="USUARIO"
                autoComplete="username"
              />

              <label htmlFor="password" className="sr-only">
                Senha
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="SENHA"
                autoComplete="current-password"
              />

              {error && <p style={{ color: '#dc2626', fontSize: '0.8rem', margin: '0' }}>{error}</p>}

              <Link to={'/ForgetPassword'} className='forgot-link'>ESQUECEU A SENHA?</Link>

              <button type="submit" disabled={loading}>
                {loading ? 'ENTRANDO...' : 'ENTRAR'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
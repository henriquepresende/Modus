import '../styles/login-page.css'
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api.config';

export function ForgetPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  async function handleRecuperarSenha(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_BASE_URL}/auth/forget-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Erro ao solicitar recuperação de senha.');
        setLoading(false);
        return;
      }

      if (response.status === 200) {
        navigate('/reset-password', { state: { email } });
      }
    } catch (error) {
      setError('Erro ao conectar com o servidor.');
      setLoading(false);
    }
  };

  return (
    <div className="login-page-shell">
      <main className="login-page">
        <section className="login-card" aria-label="Tela de login">
          <div className="login-hero">
            <div className="hero-overlay"></div>
            <div className="hero-content">
              <p className="brand">MODUS</p>
              <h1>Organize o  processo, liberte a criação.</h1>
            </div>
          </div>

          <div className="login-panel">
            <h2>Recupere sua Senha</h2>

            <form className="login-form" onSubmit={handleRecuperarSenha}>
              <label htmlFor="email" className="sr-only">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="EMAIL"
                autoComplete="email"
              />

              <Link to="/login" className='forgot-link'>VOLTAR PARA LOGIN</Link>

              <button type="submit" disabled={loading}>
                 {loading ? 'AGUARDE...' : 'RECUPERAR SENHA'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  )
}
import '../styles/login-page.css'; // Reaproveitando o CSS do layout dividido
import { useState } from 'react';
import { API_BASE_URL } from '../../../config/api.config';
import { Link, useLocation, useNavigate } from 'react-router-dom';
export function ResetPassword() {
  const navigate  = useNavigate();
  const location  = useLocation();
 
  const email = (location.state as { email?: string })?.email ?? '';
 
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
 
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
 
    const formData        = new FormData(e.currentTarget);
    const token           = formData.get('token') as string;
    const password        = formData.get('new-password') as string;
    const passwordConfirm = formData.get('confirm-password') as string;
 
    if (password !== passwordConfirm) {
      setError('As senhas não coincidem.');
      return;
    }
 
    try {
      setLoading(true);
      setError('');
 
      const response = await fetch(`${API_BASE_URL}/auth/recover-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email, token, password, password_confirmation: passwordConfirm }),
      });
 
      const data = await response.json();
 
      if (!response.ok) {
        setError(data.message || 'Erro ao redefinir a senha.');
        return;
      }
 
      navigate('/login');
    } catch {
      setError('Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="login-page-shell">
      <main className="login-page">
        <section className="login-card" aria-label="Tela de redefinição de senha">
          
          <div className="login-hero">
            <div className="hero-overlay"></div>
            <div className="hero-content">
              <p className="brand">MODUS</p>
              <h1>Organize o processo, liberte a criação.</h1>
            </div>
          </div>

          <div className="login-panel">
            <h2>Redefinir Senha</h2>
            
            <p className="reset-instruction">
                Insira o código enviado para o seu e-mail e crie sua nova senha de acesso.
            </p>

            <form className="login-form" onSubmit={handleSubmit}>
              <label htmlFor="token" className="sr-only">Código de Verificação</label>
              <input
                id="token"
                name="token"
                type="text"
                placeholder="CÓDIGO DE VERIFICAÇÃO (TOKEN)"
                autoComplete="off"
              />

              <label htmlFor="new-password" className="sr-only">Nova Senha</label>
              <input
                id="new-password"
                name="new-password"
                type="password"
                placeholder="NOVA SENHA"
              />

              <label htmlFor="confirm-password" className="sr-only">Repetir Senha</label>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                placeholder="REPETIR SENHA"
              />

              <Link to="/login" className='forgot-link'>&larr; VOLTAR PARA O LOGIN</Link>

              <button type="submit">SALVAR NOVA SENHA</button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
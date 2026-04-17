import '../styles/login-page.css';
import { useState } from 'react';
import { API_BASE_URL } from '../../../config/api.config';
import { Link, useLocation, useNavigate } from 'react-router-dom';
export function ResetPassword() {
  const navigate  = useNavigate();
  const location  = useLocation();
 
  const email = (location.state as { email?: string })?.email ?? '';
 
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
 
  // Extrai mensagens de erro que o backend retorna
  function extractErrors(data: { message?: string; errors?: Record<string, string[]> }): string {
    if (data.errors) {
      const passwordErrors = data.errors['password'] ?? [];

      if (passwordErrors.some(e => e.toLowerCase().includes('at least 8'))) {
        return 'A senha deve ter no mínimo 8 caracteres.';
      }

      return Object.values(data.errors).flat().join(' ');
    }
    return data.message || 'Erro ao redefinir a senha.';
  }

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
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, token, password, password_confirmation: passwordConfirm }),
      });

      const data = await response.json();

      if (response.status === 422 || !response.ok) {
        setError(extractErrors(data));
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

              {error && <p className="login-error">{error}</p>}

              <button type="submit" disabled={loading}>
                {loading ? 'AGUARDE...' : 'SALVAR NOVA SENHA'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
import '../styles/login-page.css'; // Reaproveitando o CSS do layout dividido
import { Link } from 'react-router-dom';

export function ResetPassword() {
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

            <form className="login-form">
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

              <Link to="/LoginPage" className='forgot-link'>&larr; VOLTAR PARA O LOGIN</Link>

              <button type="submit">SALVAR NOVA SENHA</button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
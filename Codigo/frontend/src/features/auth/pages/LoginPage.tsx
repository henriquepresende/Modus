import '../styles/login-page.css'
import { Link } from 'react-router-dom';

export function LoginPage() {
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

            <form className="login-form">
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

              <Link to={'/ForgetPassword'} className='forgot-link'>ESQUECEU A SENHA?</Link>

              <button type="submit">ENTRAR</button>
            </form>
          </div>
        </section>
      </main>
    </div>
  )
}

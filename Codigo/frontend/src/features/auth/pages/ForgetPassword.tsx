import '../styles/ForgetPassword.css'
import { Link } from 'react-router-dom';

export function ForgetPassword() {
  console.log("ForgetPassword renderizou")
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

            <form className="login-form">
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

              <Link to="/LoginPage" className='forgot-link'>VOLTAR PARA LOGIN</Link>

              <button type="submit">RECUPERAR SENHA</button>
            </form>
          </div>
        </section>
      </main>
    </div>
  )
}

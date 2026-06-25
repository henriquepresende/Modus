import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '../../components/Input/Input'
import { Button } from '../../components/Button/Button';
import axiosIns from '../../services/axios';
import axios from 'axios'
import './LoginPage.css';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    };

    handleLoginSubmit(data)
  };

  async function handleLoginSubmit(data: { email: string; password: string }) {

    try {
      setLoading(true);
      const res = await axiosIns.post('/auth/login', data);

      localStorage.setItem('token', res.data.token);

      navigate('/profile');

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const mensagem = err.response?.data?.message || "usuário ou senha inválida"
        setError(mensagem)
      } else {
        setError('Tente novamente daqui a um tempo')
      }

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

            <form onSubmit={handleSubmit} className='login-form'>
              <Input
                id={"email"}
                label={"EMAIL"}
                type="text"
                placeholder="USUARIO"
                autoComplete="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                required
              />

              <Input
                id={"password"}
                label={"SENHA"}
                name="password"
                type="password"
                placeholder="SENHA"
                autoComplete="current-password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
              />

              {/*revisar css e alinhar para a direita*/}
              {error && <p className="erro-mensagem">{error}</p>}

              {/*revisar css e alinhar para a direita*/}
              <Link to={'/forget-password'} className='forgot-link'>ESQUECEU A SENHA?</Link>

              <div className='button-group'>
                <Button
                  type="submit"
                  className="button-default"
                  disabled={loading}

                >
                  {loading ? 'ENTRANDO...' : 'ENTRAR'}
                </Button>

              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
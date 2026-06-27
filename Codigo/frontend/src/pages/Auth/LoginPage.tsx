import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosIns from '../../services/axios';
import axios from 'axios'
import './LoginPage.css';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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

  function handleForgotPassword() {
    navigate('/forgot-password');
  }

  function handleSignUp() {
    navigate('/signup');
  }

  return (
    <div className="login-container">
      {/* Login Form - Centered */}
      <div className="login-form-container">
        <div className="login-form-wrapper">
          {/* Mascote */}
          <div className="login-mascote">
            <img src="/modus2.svg" alt="MODUS Mascote" />
          </div>

          {/* Welcome Text */}
          <div className="login-welcome">
            <p className="login-subtitle">BEM-VINDO DE VOLTA</p>
            <h1 className="login-title">acesse sua conta</h1>
          </div>

          {/* Error Message */}
          {error && (
            <div className="login-error-message">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="2" />
                <path d="M10 5v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <circle cx="10" cy="14" r="0.5" fill="currentColor" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* Email Field */}
            <div className="login-field">
              <label htmlFor="email" className="login-label">
                usuário
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                placeholder="email"
                className="login-input"
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            {/* Password Field */}
            <div className="login-field">
              <label htmlFor="password" className="login-label">
                senha
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="login-input"
                required
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            {/* Forgot Password */}
            <div className="login-forgot">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="login-forgot-link"
                disabled={loading}
              >
                Esqueceu a senha?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'ENTRAR'}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="login-signup">
            <p className="login-signup-text">
              Novo na MODUS?{' '}
              <button
                type="button"
                onClick={handleSignUp}
                className="login-signup-link"
                disabled={loading}
              >
                Solicitar acesso
              </button>
            </p>
          </div>

          {/* Logo Footer */}
          <div className="login-footer-logo">
            <img src="/images/login/logo-modus.jpeg" alt="MODUS Logo" />
          </div>
        </div>
      </div>
    </div>
  );
}
import '../styles/Profile.css';
import { Save, Camera } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { API_BASE_URL, BASE_URL } from '../../../config/api.config';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface User {
  name: string;
  email: string;
  foto_path: string | null;
}

export function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fotoFile, setFotoFile] = useState<File | null>(null);

  useEffect(() => {
    async function fetchMe() {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
        const data = await response.json();
        setUser(data.user ?? data);
      } catch {
        console.error('Erro ao carregar usuário.');
      }
    }
    fetchMe();
  }, []);

  function handleFotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const formData = new FormData(e.currentTarget);
    const token = localStorage.getItem('token');

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Erro ao atualizar perfil.');
        return;
      }

      if (fotoFile) {
        const fotoData = new FormData();
        fotoData.append('foto', fotoFile);

        const fotoResponse = await fetch(`${API_BASE_URL}/auth/me/foto`, {
            method: 'POST',
            headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
            },
            body: fotoData,
        });

        if (!fotoResponse.ok) {
            setError('Perfil atualizado, mas erro ao salvar a foto.');
            return;
        }

        window.dispatchEvent(new CustomEvent('foto-preview', { detail: { url: previewUrl } }));
      }

      setSuccess('Perfil atualizado com sucesso.');
      setUser(data.user ?? data);
    } catch {
      setError('Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  }

  const fotoUrl = previewUrl
    ?? (user?.foto_path ? `${BASE_URL}/storage/${user.foto_path}` : null);

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <div className='content-wrapper'>
          <div className='page-header'>
            <h2>Meu Perfil</h2>
            <p>Atualize suas informações pessoais</p>
          </div>

          <div className='card'>
            <div className='profile-avatar-wrapper'>
              <div className='profile-avatar'>
                {fotoUrl
                  ? <img src={fotoUrl} alt='Foto de perfil' />
                  : <span>{user?.name?.charAt(0).toUpperCase()}</span>
                }
              </div>
              <button
                type='button'
                className='profile-avatar-btn'
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={14} />
              </button>
              <input
                ref={fileInputRef}
                type='file'
                accept='image/jpeg,image/png,image/jpg,image/webp'
                style={{ display: 'none' }}
                onChange={handleFotoChange}
              />
            </div>

            <form className='form' onSubmit={handleSubmit}>
              <div className='input-group'>
                <label>NOME</label>
                <input
                  name='name'
                  type='text'
                  placeholder='Digite seu nome'
                  defaultValue={user?.name ?? ''}
                  key={user?.name}
                  required
                />
              </div>

              <div className='input-group'>
                <label>E-MAIL</label>
                <input
                  name='email'
                  type='email'
                  placeholder='exemplo@email.com'
                  defaultValue={user?.email ?? ''}
                  key={user?.email}
                  required
                />
              </div>

              {error && <p className='form-error'>{error}</p>}
              {success && <p className='form-success'>{success}</p>}

              <div className='button-group'>
                <button type='submit' className='btn-save' disabled={loading}>
                  <Save size={16} />
                  {loading ? 'SALVANDO...' : 'SALVAR'}
                </button>
                <button type='button' className='btn-cancel' onClick={() => navigate(-1)}>
                  VOLTAR
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
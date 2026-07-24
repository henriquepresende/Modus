import './Header.css';
import { Bell, HelpCircle, User } from 'lucide-react';
import { useEffect, useRef, useState, useCallback } from 'react';
import { BASE_URL, API_BASE_URL } from '../../config/api.config';
import { useNavigate } from 'react-router-dom';
import { NotificationDropdown } from '../NotificationDropdown/NotificationDropdown';

interface User {
  name: string;
  foto_path: string | null;
}

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Estados para os menus
  const [menuOpen, setMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Refs para fechar ao clicar fora
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();

  const fetchMe = useCallback(async () => {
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
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    }
  }, []);

  useEffect(() => {
    fetchMe();

    window.addEventListener('foto-atualizada', fetchMe);

    function handlePreview(e: Event) {
      setPreviewUrl((e as CustomEvent).detail.url);
    }
    window.addEventListener('foto-preview', handlePreview);

    return () => {
      window.removeEventListener('foto-atualizada', fetchMe);
      window.removeEventListener('foto-preview', handlePreview);
    };
  }, [fetchMe]);

  // Fechar menus ao clicar fora
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleLogout() {
    const token = localStorage.getItem('token');
    localStorage.removeItem('token');

    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      console.error('Erro ao desconectar do servidor.');
    } finally {
      navigate('/login');
    }
  }

  const fotoUrl = previewUrl ?? (user?.foto_path ? `${BASE_URL}/storage/${user.foto_path}?t=${Date.now()}` : null);

  return (
    <header className='top-header'>
      <div className='header-actions'>
        
        {/* Notification Bell */}
        <div className='notification-wrapper' ref={notifRef}>
          <div title="Notificações">
            <Bell 
              size={24} 
              className='header-icon'
              onClick={() => {
                setIsNotifOpen(prev => !prev);
                setMenuOpen(false);
              }}
            />
          </div>
          {isNotifOpen && <NotificationDropdown />}
        </div>

        {/* Help Icon */}
        <div title="Ajuda">
          <HelpCircle 
            size={24} 
            className='header-icon'
          />
        </div>

        {/* Avatar with Menu */}
        <div className='avatar-wrapper' ref={menuRef}>
          <div 
            className='avatar' 
            onClick={() => {
              setMenuOpen(prev => !prev);
              setIsNotifOpen(false);
            }}
            title="Perfil"
          >
            {fotoUrl ? (
              <img src={fotoUrl} alt={user?.name ?? 'Perfil de usuário'} />
            ) : (
              <div className='avatar-placeholder'>
                <User size={20} color='#555555' />
              </div>
            )}
          </div>

          {menuOpen && (
            <div className='avatar-menu'>
              <button onClick={() => { navigate('/profile'); setMenuOpen(false); }}>
                Meu Perfil
              </button>
              <button onClick={handleLogout}>
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
import '../styles/Header.css';
import { Bell, CircleHelp } from 'lucide-react';
import { useEffect, useRef, useState, useCallback } from 'react';
import { BASE_URL, API_BASE_URL } from '../../../config/api.config';
import { useNavigate } from 'react-router-dom';
import { NotificationDropdown } from '../componentes/NotificationDropdown'; // <-- 1. Importando o componente

interface User {
  name: string;
  foto_path: string | null;
}

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Estados para os menus
  const [menuOpen, setMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false); // <-- 2. Estado da notificação

  // Refs para fechar ao clicar fora
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null); // <-- 3. Ref da notificação
  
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

  // 4. Aproveitando o seu hook de clique fora para fechar ambos os menus
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      // Fecha o menu do perfil se clicar fora dele
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      // Fecha o dropdown de notificações se clicar fora dele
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

  const fotoUrl = previewUrl
    ?? (user?.foto_path
      ? `${BASE_URL}/storage/${user.foto_path}?t=${Date.now()}`
      : 'https://github.com/shadcn.png');

  return (
    <header className='top-header'>
      <div className='header-actions'>
        
        {/* 5. Sininho embrulhado com o ref e o estado */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }} ref={notifRef}>
          <Bell 
            size={22} 
            color='#555555' 
            className='header-icon' 
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setIsNotifOpen(prev => !prev);
              setMenuOpen(false); // Fecha o menu do avatar se abrir a notificação
            }} 
          />
          {isNotifOpen && <NotificationDropdown />}
        </div>

        <CircleHelp size={22} color='#555555' className='header-icon' style={{ cursor: 'pointer' }} />

        <div className='avatar-wrapper' ref={menuRef}>
          <div className='avatar' onClick={() => {
            setMenuOpen(prev => !prev);
            setIsNotifOpen(false); // Fecha a notificação se abrir o menu do avatar
          }}>
            <img src={fotoUrl} alt={user?.name ?? 'Perfil de usuário'} />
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
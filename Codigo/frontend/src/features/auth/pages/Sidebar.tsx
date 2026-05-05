import '../styles/Sidebar.css';
import { LayoutDashboard, Users, PencilRuler, Settings, LogOut } from 'lucide-react';
import { API_BASE_URL } from '../../../config/api.config';
import { useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ModalConfirm } from '../componentes/ModalConfirm';

export function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [modalIsOpen, setModalIsOpen] = useState(false);

    const path = location.pathname;
    const isPainel = path === '/';
    const isClientes = path.startsWith('/clients');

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
    
    return (
        <aside className="sidebar">
            <div className='logo'>MODUS</div>
            <nav className='menu-items'>
                <div
                    className={`menu-item${isPainel ? ' active' : ''}`}
                    onClick={() => navigate('/')}
                    onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
                    role="button"
                    tabIndex={0}
                >
                    <div className={`icon${isPainel ? ' active-icon' : ''}`}>
                        <LayoutDashboard size={20} color={isPainel ? '#ffffff' : '#666666'} />
                    </div>
                    Painel
                </div>
                <div
                    className={`menu-item${isClientes ? ' active' : ''}`}
                    onClick={() => navigate('/clients')}
                    onKeyDown={(e) => e.key === 'Enter' && navigate('/clients')}
                    role="button"
                    tabIndex={0}
                >
                    <div className={`icon${isClientes ? ' active-icon' : ''}`}>
                        <Users size={20} color={isClientes ? '#ffffff' : '#666666'} />
                    </div>
                    Clientes
                </div>
                <div className='menu-item'>
                    <div className='icon'>
                        <PencilRuler size={20} color='#666666' />
                    </div>
                    Projetos
                </div>
                <div className='menu-item'>
                    <div className='icon'>
                        <Settings size={20} color='#666666' />
                    </div>
                    Configurações
                </div>
            </nav>

            <div className="logout" onClick={() => setModalIsOpen(true)}>
                <div className="icon logout-icon">
                    <LogOut size={20} color="#BA1A1A" />
                </div>
                Sair
            </div>

            <ModalConfirm 
            isOpen={modalIsOpen} 
            onCancel={() => setModalIsOpen(false)} 
            onConfirm={handleLogout} 
            titulo={"Deseja realizar logout?"}/>
        </aside>
    );
}
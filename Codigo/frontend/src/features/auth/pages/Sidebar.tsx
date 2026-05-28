import '../styles/Sidebar.css';
import { LayoutDashboard, Users, PencilRuler, Settings, LogOut, User, ReceiptText } from 'lucide-react';
import { API_BASE_URL } from '../../../config/api.config';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { ModalConfirm } from '../componentes/ModalConfirm';

export function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [modalIsOpen, setModalIsOpen] = useState(false);

    const isActive = (path: string) => location.pathname === path;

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
                    className={`menu-item ${isActive('/') ? 'active' : ''}`} 
                    onClick={() => navigate('/')}
                >
                    <div className={`icon ${isActive('/') ? 'active-icon' : ''}`}>
                        <LayoutDashboard size={20} color={isActive('/') ? '#ffffff' : '#666666'} />
                    </div>
                    Painel
                </div>

                <div 
                    className={`menu-item ${isActive('/clients') ? 'active' : ''}`} 
                    onClick={() => navigate('/clients')}
                >
                    <div className={`icon ${isActive('/clients') ? 'active-icon' : ''}`}>
                        <Users size={20} color={isActive('/clients') ? '#ffffff' : '#666666'} />
                    </div>
                    Clientes
                </div>

                <div 
                    className={`menu-item ${isActive('/projects') ? 'active' : ''}`} 
                    onClick={() => navigate('/projects')}
                >
                    <div className={`icon ${isActive('/projects') ? 'active-icon' : ''}`}>
                        <PencilRuler size={20} color={isActive('/projects') ? '#ffffff' : '#666666'} />
                    </div>
                    Projetos
                </div>

                <div 
                    className={`menu-item ${isActive('/team') ? 'active' : ''}`} 
                    onClick={() => navigate('/team')}
                >
                    <div className={`icon ${isActive('/team') ? 'active-icon' : ''}`}>
                        <User size={20} color={isActive('/team') ? '#ffffff' : '#666666'} />
                    </div>
                    Equipe
                </div>

                <div 
                    className={`menu-item ${isActive('/orcamentos') ? 'active' : ''}`} 
                    onClick={() => navigate('/orcamentos')}
                >
                    <div className={`icon ${isActive('/orcamentos') ? 'active-icon' : ''}`}>
                        <ReceiptText size={20} color={isActive('/orcamentos') ? '#ffffff' : '#666666'} />
                    </div>
                    Orçamento
                </div>

                <div 
                    className={`menu-item ${isActive('/settings') ? 'active' : ''}`} 
                    onClick={() => navigate('/settings')}
                >
                    <div className={`icon ${isActive('/settings') ? 'active-icon' : ''}`}>
                        <Settings size={20} color={isActive('/settings') ? '#ffffff' : '#666666'} />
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
                titulo={"Deseja realizar logout?"}
            />
        </aside>
    );
}
import '../styles/Sidebar.css';
import { LayoutDashboard, Users, PencilRuler, Settings, LogOut, User, ReceiptText, ScrollText } from 'lucide-react';
import { API_BASE_URL } from '../../../config/api.config';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { ModalConfirm } from '../componentes/ModalConfirm';

export function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [modalIsOpen, setModalIsOpen] = useState(false);

    // Identifica se estamos na página de tarefas lendo a URL
    const isCollapsed = location.pathname.includes('/tasks');
    const isActive = (path: string) => location.pathname === path;
    const isBudgetRoute = location.pathname.startsWith('/orcamentos');
    const isLogsRoute = location.pathname.startsWith('/logs');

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
        <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
            <div className='logo'>{isCollapsed ? 'M' : 'MODUS'}</div>
            <nav className='menu-items'>
                
                <div 
                    className={`menu-item ${isActive('/') ? 'active' : ''}`} 
                    onClick={() => navigate('/')}
                    title={isCollapsed ? "Painel" : undefined}
                >
                    <div className={`icon ${isActive('/') ? 'active-icon' : ''}`}>
                        <LayoutDashboard size={20} color={isActive('/') ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Painel</span>}
                </div>

                <div 
                    className={`menu-item ${isActive('/clients') ? 'active' : ''}`} 
                    onClick={() => navigate('/clients')}
                    title={isCollapsed ? "Clientes" : undefined}
                >
                    <div className={`icon ${isActive('/clients') ? 'active-icon' : ''}`}>
                        <Users size={20} color={isActive('/clients') ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Clientes</span>}
                </div>

                <div 
                    className={`menu-item ${isActive('/projects') ? 'active' : ''}`} 
                    onClick={() => navigate('/projects')}
                    title={isCollapsed ? "Projetos" : undefined}
                >
                    <div className={`icon ${isActive('/projects') ? 'active-icon' : ''}`}>
                        <PencilRuler size={20} color={isActive('/projects') ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Projetos</span>}
                </div>

                <div 
                    className={`menu-item ${isActive('/team') ? 'active' : ''}`} 
                    onClick={() => navigate('/team')}
                    title={isCollapsed ? "Equipe" : undefined}
                >
                    <div className={`icon ${isActive('/team') ? 'active-icon' : ''}`}>
                        <User size={20} color={isActive('/team') ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Equipe</span>}
                </div>

                <div 
                    className={`menu-item ${isBudgetRoute ? 'active' : ''}`} 
                    onClick={() => navigate('/orcamentos')}
                    title={isCollapsed ? "Orçamento" : undefined}
                >
                    <div className={`icon ${isBudgetRoute ? 'active-icon' : ''}`}>
                        <ReceiptText size={20} color={isBudgetRoute ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Orçamento</span>}
                </div>

                <div 
                    className={`menu-item ${isLogsRoute ? 'active' : ''}`} 
                    onClick={() => navigate('/logs')}
                    title={isCollapsed ? "Historico" : undefined}
                >
                    <div className={`icon ${isLogsRoute ? 'active-icon' : ''}`}>
                        <ScrollText size={20} color={isLogsRoute ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Histórico de Atividades</span>}
                </div>

                <div 
                    className={`menu-item ${isActive('/settings') ? 'active' : ''}`} 
                    onClick={() => navigate('/settings')}
                    title={isCollapsed ? "Configurações" : undefined}
                >
                    <div className={`icon ${isActive('/settings') ? 'active-icon' : ''}`}>
                        <Settings size={20} color={isActive('/settings') ? '#ffffff' : '#666666'} />
                    </div>
                    {!isCollapsed && <span>Configurações</span>}
                </div>
            </nav>

            <div 
                className="logout" 
                onClick={() => setModalIsOpen(true)}
                title={isCollapsed ? "Sair" : undefined}
            >
                <div className="icon logout-icon">
                    <LogOut size={20} color="#BA1A1A" />
                </div>
                {!isCollapsed && <span>Sair</span>}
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
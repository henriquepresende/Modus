import './Sidebar.css';
import { LayoutDashboard, Users, Pencil, Users2, Mail, Settings, LogOut, X, Menu } from 'lucide-react';
import { API_BASE_URL } from '../../config/api.config';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useSidebar } from '../../context/SidebarContext';
import { ModalConfirm } from '../ModalConfirm/ModalConfirm';

export function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { sidebarOpen, setSidebarOpen } = useSidebar();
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
        <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : 'sidebar--closed'}`}>
            {/* Toggle Button */}
            <button 
                className="sidebar-toggle"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                title={sidebarOpen ? "Fechar menu" : "Abrir menu"}
                aria-label="Toggle sidebar"
            >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Logo */}
            <div className="sidebar-logo">
                <img src="/modus1.svg" alt="MODUS" className="sidebar-logo-icon" />
                {sidebarOpen && <h1 className="sidebar-logo-text">MODUS</h1>}
            </div>

            {/* Navigation Menu */}
            <nav className="sidebar-nav">
                <button 
                    className={`nav-item ${isActive('/') ? 'active' : ''}`}
                    onClick={() => navigate('/')}
                    title="Painel"
                >
                    <LayoutDashboard size={20} className="nav-icon" />
                    {sidebarOpen && <span>Painel</span>}
                </button>

                <button 
                    className={`nav-item ${isActive('/clients') ? 'active' : ''}`}
                    onClick={() => navigate('/clients')}
                    title="Clientes"
                >
                    <Users size={20} className="nav-icon" />
                    {sidebarOpen && <span>Clientes</span>}
                </button>

                <button 
                    className={`nav-item ${isActive('/projects') ? 'active' : ''}`}
                    onClick={() => navigate('/projects')}
                    title="Projetos"
                >
                    <Pencil size={20} className="nav-icon" />
                    {sidebarOpen && <span>Projetos</span>}
                </button>

                <button 
                    className={`nav-item ${isActive('/team') ? 'active' : ''}`}
                    onClick={() => navigate('/team')}
                    title="Equipe"
                >
                    <Users2 size={20} className="nav-icon" />
                    {sidebarOpen && <span>Equipe</span>}
                </button>

                <button 
                    className={`nav-item ${isActive('/mailbox') ? 'active' : ''}`}
                    onClick={() => navigate('/mailbox')}
                    title="MailBox"
                >
                    <Mail size={20} className="nav-icon" />
                    {sidebarOpen && <span>MailBox</span>}
                </button>

                <button 
                    className={`nav-item ${isActive('/profile') ? 'active' : ''}`}
                    onClick={() => navigate('/profile')}
                    title="Configurações"
                >
                    <Settings size={20} className="nav-icon" />
                    {sidebarOpen && <span>Configurações</span>}
                </button>
            </nav>

            {/* Logout Button */}
            <button 
                className="sidebar-logout"
                onClick={() => setModalIsOpen(true)}
                title="Sair"
            >
                <LogOut size={20} className="nav-icon logout-icon" />
                {sidebarOpen && <span>Sair</span>}
            </button>

            <ModalConfirm 
                isOpen={modalIsOpen} 
                onCancel={() => setModalIsOpen(false)} 
                onConfirm={handleLogout} 
                titulo={"Deseja realizar logout?"}
            />
        </aside>
    );
}

export default Sidebar;
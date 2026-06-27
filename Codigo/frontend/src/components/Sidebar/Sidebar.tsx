import './Sidebar.css';
import { LayoutDashboard, Users, Pencil, Users2, Mail, Settings, LogOut } from 'lucide-react';
import { API_BASE_URL } from '../../config/api.config';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { ModalConfirm } from '../ModalConfirm/ModalConfirm';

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
            {/* Logo */}
            <div className="sidebar-logo">
                <img src="/modus1.svg" alt="MODUS" className="sidebar-logo-icon" />
                <h1 className="sidebar-logo-text">MODUS</h1>
            </div>

            {/* Navigation Menu */}
            <nav className="sidebar-nav">
                <button 
                    className={`nav-item ${isActive('/') ? 'active' : ''}`}
                    onClick={() => navigate('/')}
                    title="Painel"
                >
                    <LayoutDashboard size={20} className="nav-icon" />
                    <span>Painel</span>
                </button>

                <button 
                    className={`nav-item ${isActive('/clients') ? 'active' : ''}`}
                    onClick={() => navigate('/clients')}
                    title="Clientes"
                >
                    <Users size={20} className="nav-icon" />
                    <span>Clientes</span>
                </button>

                <button 
                    className={`nav-item ${isActive('/projects') ? 'active' : ''}`}
                    onClick={() => navigate('/projects')}
                    title="Projetos"
                >
                    <Pencil size={20} className="nav-icon" />
                    <span>Projetos</span>
                </button>

                <button 
                    className={`nav-item ${isActive('/team') ? 'active' : ''}`}
                    onClick={() => navigate('/team')}
                    title="Equipe"
                >
                    <Users2 size={20} className="nav-icon" />
                    <span>Equipe</span>
                </button>

                <button 
                    className={`nav-item ${isActive('/mailbox') ? 'active' : ''}`}
                    onClick={() => navigate('/mailbox')}
                    title="MailBox"
                >
                    <Mail size={20} className="nav-icon" />
                    <span>MailBox</span>
                </button>

                <button 
                    className={`nav-item ${isActive('/settings') ? 'active' : ''}`}
                    onClick={() => navigate('/settings')}
                    title="Configurações"
                >
                    <Settings size={20} className="nav-icon" />
                    <span>Configurações</span>
                </button>
            </nav>

            {/* Logout Button */}
            <button 
                className="sidebar-logout"
                onClick={() => setModalIsOpen(true)}
                title="Sair"
            >
                <LogOut size={20} className="nav-icon logout-icon" />
                <span>Sair</span>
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
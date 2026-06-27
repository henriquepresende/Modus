import './Sidebar.css';
import { LayoutDashboard, Users, PencilRuler, Settings, LogOut, User, Mail } from 'lucide-react';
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
                <span className="sidebar-logo-text">MODUS</span>
            </div>

            {/* Navigation Menu */}
            <nav className="sidebar-nav">
                <div 
                    className={`nav-item ${isActive('/') ? 'active' : ''}`}
                    onClick={() => navigate('/')}
                >
                    <LayoutDashboard size={20} className="nav-icon" />
                    <span>Painel</span>
                </div>

                <div 
                    className={`nav-item ${isActive('/clients') ? 'active' : ''}`}
                    onClick={() => navigate('/clients')}
                >
                    <Users size={20} className="nav-icon" />
                    <span>Clientes</span>
                </div>

                <div 
                    className={`nav-item ${isActive('/projects') ? 'active' : ''}`}
                    onClick={() => navigate('/projects')}
                >
                    <PencilRuler size={20} className="nav-icon" />
                    <span>Projetos</span>
                </div>

                <div 
                    className={`nav-item ${isActive('/team') ? 'active' : ''}`}
                    onClick={() => navigate('/team')}
                >
                    <User size={20} className="nav-icon" />
                    <span>Equipe</span>
                </div>

                <div 
                    className={`nav-item ${isActive('/mailbox') ? 'active' : ''}`}
                    onClick={() => navigate('/mailbox')}
                >
                    <Mail size={20} className="nav-icon" />
                    <span>MailBox</span>
                </div>

                <div 
                    className={`nav-item ${isActive('/settings') ? 'active' : ''}`}
                    onClick={() => navigate('/settings')}
                >
                    <Settings size={20} className="nav-icon" />
                    <span>Configurações</span>
                </div>
            </nav>

            {/* Logout Button */}
            <button 
                className="sidebar-logout"
                onClick={() => setModalIsOpen(true)}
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
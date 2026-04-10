import '../styles/Sidebar.css';
import { LayoutDashboard, Users, PencilRuler, Settings, LogOut } from 'lucide-react';

export function Sidebar() {
    return (
        <aside className="sidebar">
            <div className='logo'>MODUS</div>
            <nav className='menu-items'>
                <div className='menu-item active'>
                    <div className='icon active-icon'>
                        <LayoutDashboard size={20} color='#ffffff'/>
                    </div>
                    Painel
                </div>
                <div className='menu-item'>
                    <div className='icon'>
                        <Users size= {20} color='#666666'/>
                    </div>
                    Clientes
                </div>
                <div className='menu-item'>
                    <div className='icon'>
                        <PencilRuler size={20} color='#666666'/>
                    </div>
                    Projetos
                </div>
                <div className='menu-item'>
                    <div className='icon'>
                        <Settings size={20} color='#666666'/>
                    </div>
                    Configurações
                </div>
            </nav>

            <div className='logout'>
                <div className='icon logout-icon'>
                    <LogOut size={20} color='#BA1A1A'/>
                </div>
                Sair
            </div>
        </aside>
    );
}
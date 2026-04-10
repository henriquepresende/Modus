import '../styles/Header.css';
import { Bell, CircleHelp } from 'lucide-react';

export function Header() {
    return (
        <header className='top-header'>
            <div className='header-actions'>
                <Bell size={22} color='#555555' className='header-icon'/>
                <CircleHelp size={22} color='#555555' className='header-icon'/>

                <div className='avatar'>
                    <img src="https://github.com/shadcn.png" alt="Perfil de usuário" />
                </div>
            </div>
        </header>
    );
}
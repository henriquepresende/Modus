import './Sidebar.css';

export function Sidebar() {
    return (
        <aside className="sidebar">
            <div className='logo'>MODUS</div>
            <nav className='menu-itens'>
                <div className='menu-itens active'>Painel</div>
                <div className='menu-itens'>Clientes</div>
                <div className='menu-itens'>Projetos</div>
                <div className='menu-itens'>Configurações</div>
            </nav>

            <div className='logout'>
                Sair
            </div>
        </aside>
    );
}
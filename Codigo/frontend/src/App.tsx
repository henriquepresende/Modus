import { useLocation, Outlet } from 'react-router-dom';
import { SidebarProvider, useSidebar } from './context/SidebarContext';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Header } from './components/Header/Header';

function AppContent() {
    const location = useLocation();
    const { sidebarOpen } = useSidebar();
    const isLoginPage = location.pathname === '/login';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100vh', overflow: 'hidden'}}>
            {/* Header aparece em todas as páginas EXCETO login */}
            {!isLoginPage && <Header />}
            
            <div style={{ display: 'flex', flex: 1, width: '100%', minHeight: 0 }}>
                {/* Sidebar aparece em todas as páginas EXCETO login */}
                {!isLoginPage && <Sidebar />}
                
                <main style={{ 
                    flex: 1, 
                    overflow: 'auto',
                    marginLeft: !isLoginPage ? (sidebarOpen ? '230px' : '70px') : '0',
                    transition: 'margin-left 0.3s ease'
                }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function App() {
    return (
        <SidebarProvider>
            <AppContent />
        </SidebarProvider>
    );
}

export default App;
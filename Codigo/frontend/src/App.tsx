import { useLocation, Outlet } from 'react-router-dom';  // ← Adicione Outlet
import { Sidebar } from './components/Sidebar/Sidebar';

function App() {
    const location = useLocation();
    const isLoginPage = location.pathname === '/login';

    return (
        <div style={{ display: 'flex' }}>
            {!isLoginPage && <Sidebar />}
            
            <main style={{ flex: 1, width: '100%' }}>
                <Outlet />  {/* ← Isso renderiza as páginas filhas */}
            </main>
        </div>
    );
}

export default App;
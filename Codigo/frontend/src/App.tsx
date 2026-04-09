import './App.css'
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';


function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className='main-content'>
        <Header />
      </div>
    </div>
  )
}

export default App
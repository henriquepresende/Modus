import '../styles/RegisterClient.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CustomerForm } from './CustomerForm';
import { API_BASE_URL } from '../../../config/api.config';
import { useNavigate } from 'react-router-dom';

export function RegisterClient() {

  const navigate = useNavigate()

  const handleRegisterSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        role_id: 2 
      };

      const response = await fetch(`${API_BASE_URL}/clients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao cadastrar cliente');
      }

      alert('Cliente cadastrado com sucesso!');
      navigate('/read-clients');
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert(error.message);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <CustomerForm onSubmit={handleRegisterSubmit}/>
      </div>
    </div>
  );
}

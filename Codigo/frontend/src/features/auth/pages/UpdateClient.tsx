import '../styles/RegisterClient.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CustomerForm } from './CustomerFormUpdate';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api.config';

export function UpdateClient() {

  const { id } = useParams()
  const navigate = useNavigate()

  const handleRegisterSubmit = async (formData) => {
    try {
      // 1. Prepara o corpo apenas com os campos que a API aceita
      const payload = {
        name: formData.name,
        phone: formData.phone
      };

      // 2. Monta a URL dinâmica com o ID
      const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao atualizar cliente');
      }

      alert('Cliente atualizado com sucesso!');
      navigate('/read-client');
      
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

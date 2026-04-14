import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api.config';
import { Save, X } from 'lucide-react';
import '../styles/CustomerForm.css';

export function CustomerForm({ onSubmit }) {
    const navigate = useNavigate()
    const { id } = useParams();
    const [client, setClient] = useState(null); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadClientData() {
            try {
                const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();

                    setClient(data.client); 
                }
            } catch (error) {
                console.error('Erro:', error);
            } finally {
                setLoading(false);
            }
        }
        if (id) loadClientData();
    }, [id]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        onSubmit(Object.fromEntries(formData.entries()));
    };

    if (loading || !client) {
        return <div className='content-wrapper'><p>Carregando dados...</p></div>;
    }

    return (
        <div className='content-wrapper'>
            <div className='page-header'>
                <h2>Edite o Cliente</h2>
                <p>Preencha os novos dados do cliente</p>
            </div>

            <div className='card'>
                <form className='form' onSubmit={handleSubmit}>
                    <div className='input-group'>
                        <label>NOME</label>
                        <input 
                            name="name" 
                            type='text' 
                            placeholder='Digite o nome completo' 
                            defaultValue={client.name}
                            required 
                        />
                    </div>

                    <div className='input-group'>
                        <label>TELEFONE</label>
                        <input 
                            name="phone" 
                            type='text' 
                            placeholder='31999999999' 
                            defaultValue={client.phone} // Preenchimento automático
                        />
                    </div>

                    <div className='button-group'>
                        <button type='submit' className='btn-save'>
                            <Save size={16} />
                            SALVAR
                        </button>
                        <button 
                            type='button' 
                            className='btn-cancel' 
                            onClick={() => navigate('/read-clients')}
                        >
                            <X size={16} />
                            CANCELAR
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
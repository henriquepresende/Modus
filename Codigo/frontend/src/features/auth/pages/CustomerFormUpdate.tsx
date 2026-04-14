import '../styles/CustomerForm.css';
import { Save, X } from 'lucide-react';

export function CustomerForm({ onSubmit }) {

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());
        
        onSubmit(data);
    };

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
                            required 
                        />
                    </div>

                    <div className='input-group'>
                        <label>TELEFONE</label>
                        <input 
                            name="phone" 
                            type='text' 
                            placeholder='31999999999' 
                        />
                    </div>

                    <div className='button-group'>
                        <button type='submit' className='btn-save'>
                            <Save size={16} />
                            SALVAR
                        </button>
                        <button type='reset' className='btn-cancel'>
                            <X size={16} />
                            CANCELAR
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
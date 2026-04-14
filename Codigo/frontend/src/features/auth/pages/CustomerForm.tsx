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
                <h2>Novo Cliente</h2>
                <p>Preencha os dados essenciais do cliente</p>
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
                        <label>E-MAIL</label>
                        <input 
                            name="email" 
                            type='email' 
                            placeholder='exemplo@email.com' 
                            required 
                        />
                    </div>

                    <div className='input-group'>
                        <label>DOCUMENTO (CPF OU CNPJ)</label>
                        <input 
                            name="document" 
                            type='text' 
                            placeholder='000.000.000-00' 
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

                    <div className="input-group">
                        <label>CHAVE DE ACESSO (SENHA)</label>
                        <input 
                            name="password" 
                            type="password" 
                            placeholder="********" 
                            required 
                        />
                    </div>

                    <div className="input-group">
                        <label>CONFIRMAR SENHA</label>
                        <input 
                            name="password_confirmation" 
                            type="password" 
                            placeholder="********" 
                            required 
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
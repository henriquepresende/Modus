import '../styles/CustomerForm.css';
import { Save } from 'lucide-react';

export function CustomerForm() {
    return (
        <div className='content-wrapper'>
            <div className='page-header'>
                <h2> Novo Cliente</h2>
                <p>Preencha os dados essenciais do cliente</p>
            </div>

            <div className='card'>
                <form className='form'>
                    <div className='input-group'>
                        <label> NOME </label>
                        <input type='text' placeholder='Digite o nome completo'/>
                    </div>

                    <div className='input-group'>
                        <label> E-MAIL</label>
                        <input type='email' placeholder='exemplo@email.com'></input>
                    </div>

                    <div className='input-group'>
                        <label> DOCUMENTO (CPF OU CNPJ)</label>
                        <input type='text' placeholder='000.000.000-00'></input>
                    </div>

                    <div className="input-group">
                        <label>CHAVE DE ACESSO (SENHA)</label>
                        <input type="password" placeholder="********" />
                    </div>

                    <div className='button-group'>
                        <button type='button' className='btn-save'>
                            <Save size={16} />
                            SALVAR
                        </button>
                        <button type='button' className='btn-cancel'>
                            CANCELAR
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
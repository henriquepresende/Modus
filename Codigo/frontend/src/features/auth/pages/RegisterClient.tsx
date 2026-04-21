import '../styles/RegisterUpdateClient.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Input } from '../componentes/Input';
import { Button } from '../componentes/Button';
import { Form } from '../componentes/Form';
import { Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosIns from '../../services/axios';
import axios from 'axios';

export function RegisterClient() {

  const navigate = useNavigate()

  async function handleRegisterSubmit(data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    document: string;
    phone: string;
  }) {
    try {

      //testar se senhas sao iguais

      const payload = {
        ...data,
        role_id: 2
      }

      await axiosIns.post('/clients', payload)

      alert('Cliente cadastrado com sucesso!');
      navigate('/clients');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {

        // erro vindo da API
        const mensagem =
          err.response?.data?.message ||
          "Erro na requisição";

        console.log('Status:', err.response?.status);
        console.log('Mensagem:', mensagem);

      } else {
        // erro inesperado
        console.error('Erro desconhecido:', err);
      }
    };
  }

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <Form onSubmit={handleRegisterSubmit} titulo={"Cadastrar cliente"} subtitulo={"Adicione os dados do novo cliente"}>
          <Input
            label={"NOME"}
            id={"name"}
            type="text"
            placeholder="Digite o novo nome completo"
            required
          />

          <Input
            label={"EMAIL"}
            id={"email"}
            type="email"
            placeholder="exemplo@gmail.com"
            required
          />

          <Input
            label={"DOCUMENTO (CPF OU CPNJ)"}
            id={"document"}
            type="text"
            placeholder="000.000.000-00"
            required
          />

          <Input
            label={"TELEFONE"}
            id={"phone"}
            type="text"
            placeholder="(31)999001123"
            required
          />

          <Input
            label={"CHAVE DE ACESSO (SENHA)"}
            id={"password"}
            type="password"
            placeholder="********"
            required
          />

          <Input
            label={"CONFIRMAR SENHA"}
            id={"password_confirmation"}
            type="password"
            placeholder="********"
            required
          />

          <div className="button-group">
            <Button
              type='submit'
              className='btn-save'>
              <Save size={16} />
              SALVAR
            </Button>

            <Button
              type='button'
              className='btn-cancel'
              onClick={() => navigate('/clients')}>
              <X size={16} />
              CANCELAR
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
}


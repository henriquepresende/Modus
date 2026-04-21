import '../styles/RegisterUpdateClient.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Input } from '../componentes/Input';
import { Button } from '../componentes/Button';
import { Form } from '../componentes/Form';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, X } from 'lucide-react';
import {ModalWarning} from '../componentes/ModalWarning'
import axios from 'axios'
import axiosIns from '../../services/axios';

export function UpdateClient() {

  const navigate = useNavigate()
  const { id } = useParams()
  const [client, setClient] = useState(null)
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')

  useEffect(() => {
    async function loadClientData() {
      try {
        const res = await axiosIns.get(`/clients/${id}`);

        setClient(res.data.client);
      } catch (error) {
        console.error('Erro:', error);
      }
    }

    if (id) loadClientData();
  }, [id]);

  async function handleEditSubmit(data: { name: string; phone: string }) {

    try {
      await axiosIns.put(`/clients/${id}`, data)

      alert('Cliente atualizado com sucesso!');
      navigate('/clients');

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {

        const mensagem =
          err.response?.data?.message ||
          "Erro na requisição";
        
        setTitle("O cliente não pode ser editado")
        setError(mensagem)
        setModalIsOpen(true)

      }else { 
        setTitle("Houve um erro inesperado")
        setError("Tente novamente daqui a um tempo")
        setModalIsOpen(true)
      }
    }
  };


  if(!client){
    return(
    <p>BUSCANDO CLIENTE...</p>
    )
  }

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <Form onSubmit={handleEditSubmit} titulo={"Edite o cliente"} subtitulo={"Preencha os inputs com os novos dados"}>
          <Input
            label={"NOME"}
            id={"name"}
            type="text"
            placeholder="Digite o novo nome completo"
            defaultValue={client.name || ""}
            required
          />

          <Input
            label={"TELEFONE"}
            id={"phone"}
            type="text"
            placeholder="Digite o novo número"
            defaultValue={client.phone || ""}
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

        <ModalWarning isOpen={modalIsOpen} titulo={title} subtitulo={error} onCancel={() => setModalIsOpen(false)}  />
      </div>
    </div >
  );
}

import './RegisterUpdateClient.css';
import { Input } from '../../components/Input/Input';
import { Button } from '../../components/Button/Button';
import { Form } from '../../components/Form/Form';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, X } from 'lucide-react';
import { ModalWarning } from '../../components/ModalWarning/ModalWarning'
import axios from 'axios'
import axiosIns from '../../services/axios';

export function UpdateClient() {

  const navigate = useNavigate()
  const { id } = useParams()
  const [client, setClient] = useState<{ name: string; phone: string } | null>(null)
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [subtitle, setSubtitle] = useState('')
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

      setTitle('Cliente atualizado com sucesso!')
      setSubtitle("As novas informações editadas foram salvas com sucesso")
      setModalIsOpen(true)

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {

        const mensagem =
          err.response?.data?.message ||
          "Tente novamente daqui a um tempo";

        setTitle("O cliente não pôde ser editado")
        setSubtitle(mensagem)
        setModalIsOpen(true)

      } else {
        setTitle("Houve um erro inesperado")
        setSubtitle("Tente novamente daqui a um tempo")
        setModalIsOpen(true)
      }
    }
  };


  if (!client) {
    return (
      <p>BUSCANDO CLIENTE...</p>
    )
  }

  return (
    <>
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

      <ModalWarning isOpen={modalIsOpen} titulo={title} subtitulo={subtitle} onCancel={() => setModalIsOpen(false)} />
    </>
  );
}

/*melhorar:
*redirecionar com navigate apos o modal de aviso aparecer
*/
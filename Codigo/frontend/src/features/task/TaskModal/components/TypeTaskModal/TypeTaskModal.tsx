import { useState } from 'react';
import { HexColorPicker } from "react-colorful";
import { Input } from '../../../../../components/Input/Input';
import { ModalWarning } from '../../../../../components/ModalWarning/ModalWarning';
import axiosIns from '../../../../../services/axios';
import axios from 'axios';

interface CriarTipoFormProps {
    onSuccess: (novoTipo: any) => void;
    onCancel: () => void;
}

export function TypeTaskModal({ onSuccess, onCancel }: CriarTipoFormProps) {

    const [name, setName] = useState('');
    const [color, setColor] = useState('#b9b9b9');
    const [loading, setLoading] = useState(false);
    const [modalIsOpen, setModalIsOpen] = useState(false)
    const [subtitle, setSubtitle] = useState('')
    const [title, setTitle] = useState('')

    const handleSave = async () => {

        setLoading(true);

        try {

            const payload = {
                name,
                color
            };

            await axiosIns.post('/type-tasks', payload)

            setTitle('Tipo cadastrado com sucesso!')
            setSubtitle("O tipo de tarefa foi armazenado no sistema")
            setModalIsOpen(true)

        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {

                const mensagem =
                    err.response?.data?.message ||
                    "Tente novamente daqui a um tempo";

                setTitle("O tipo não pôde ser cadasatrado")
                setSubtitle(mensagem)
                setModalIsOpen(true)

            } else {
                setTitle("Houve um erro inesperado")
                setSubtitle("Tente novamente daqui a um tempo")
                setModalIsOpen(true)
            }
        }finally{
            setLoading(false)
        }
    };

    return (
        <div className="tipo-form-popover">
            <Input
                label={'NOME DO TIPO DE TAREFA'}
                id='name'
                type="text"
                placeholder="Nome do tipo"
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                required
            />
            <div className="picker" style={{ margin: '20px' }}>
                <HexColorPicker color={color} onChange={setColor} />
            </div>
            <div className="button-group">
                <button onClick={handleSave} disabled={loading} className="btn-save">
                    {loading ? 'Salvando...' : 'Salvar'}
                </button>
                <button onClick={onCancel} className="btn-cancel">Cancelar</button>
            </div>

            <ModalWarning isOpen={modalIsOpen} titulo={title} subtitulo={subtitle} onCancel={() => {
                onSuccess
                setModalIsOpen(false)
            }} />

        </div>


    );
}
import { useState, useEffect } from 'react';
import { Button } from './Button';
import { CircleDollarSign } from 'lucide-react';
import './css/AsideTask.css';

type AnimState = 'entrando' | 'saindo' | 'fora';

export function AsideTasks({
    nomeTask,
    isOpen,
    onCancel,
    infoBasica,
    orcamentos,
    onAddBudget, // <-- MUDANÇA 1: Avisamos que vamos receber essa função
    status,
}: {
    nomeTask: string;
    isOpen: boolean;
    onCancel: () => void;
    infoBasica: React.ReactNode;
    orcamentos: React.ReactNode;
    onAddBudget?: () => void; // <-- MUDANÇA 2: Dizemos pro TypeScript que é uma função opcional
    status: React.ReactNode;
}) {
    const [verOrcamentos, setVerOrcamentos] = useState(false);
    const [animState, setAnimState] = useState<AnimState>('fora');

    useEffect(() => {
        if (isOpen) {
            setAnimState('entrando');
            setVerOrcamentos(false); // sempre abre na tela de info
        } else if (animState === 'entrando') {
            setAnimState('saindo');
            const timer = setTimeout(() => setAnimState('fora'), 200);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (animState === 'fora') return null;

    return (
        <>
            <div className="aside-overlay" onClick={onCancel} />
            <aside
                className={`aside-left ${animState}`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="aside-header">
                    <h3>{verOrcamentos ? 'Orçamentos' : 'Informações'}</h3>
                    <p>{nomeTask}</p>
                    
                    {verOrcamentos && (
                        <a style={{cursor: 'pointer'}} onClick={() => setVerOrcamentos(false)}>Voltar</a>
                    )}
                </header>

                <section className="aside-body">
                    {verOrcamentos
                        ? (
                            <>
                            {orcamentos}
                            {/* MUDANÇA 3: Adicionamos o evento de clique no botão! */}
                            <Button onClick={onAddBudget}>+ Adicionar orçamento</Button>
                            </>
                        )
                        : (
                            <>
                                {status}
                                {infoBasica}
                                <Button
                                    className='btn-save'
                                    onClick={() => setVerOrcamentos(true)}
                                >
                                    <CircleDollarSign size={18}/> 
                                    Orçamentos
                                </Button>
                            </>
                        )
                    }
                </section>
            </aside>
        </>
    );
}
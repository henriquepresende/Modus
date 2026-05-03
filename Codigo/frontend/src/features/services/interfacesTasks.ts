export interface ITask {
  id: string;
  name: string;
  start: Date;
  end: Date;
  status: string;
  important?: boolean;
  type: ITypeTask[];
  dependencies?: string[];
}

export interface ITypeTask {
  id: string;
  nome: string;
  cor: string;
}

export interface IStep {
  id: string;
  nome: string;
  tarefas: ITask[];
}

export interface IProject {
  id: string;
  nome: string;
  etapas: IStep[];
}

export const projetoMock: IProject = {
  id: '1',
  nome: 'Casinha Raio de Sol',
  etapas: [
    {
      id: '1',
      nome: 'Levantamento',
      tarefas: [
        {
          id: '1',
          name: 'Medição in loco',
          start: new Date('2026-04-28'),
          end: new Date('2026-05-02'),
          status: 'Concluído',
          type:[
            {
              id: '1',
              nome: 'tipo1',
              cor: '#b40000',
            }
          ],
          important: false,
          dependencies: [],
        },
        {
          id: '2',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type:[
            {
              id:'2',
              nome: 'tipo2',
              cor: '#51b400',
            }
          ],
          important: false,
          dependencies: ['1'],
        },
        {
          id: '3',
          name: 'Análise de Topografia',
          start: new Date('2026-05-03'),
          end: new Date('2026-05-08'),
          status: 'Em Progresso',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: true,
          dependencies: ['1', '2'],
        },
      ],
    },
    {
      id: '2',
      nome: 'Briefing',
      tarefas: [
        {
          id: '4',
          name: 'Reunião de Alinhamento',
          start: new Date('2026-05-06'),
          end: new Date('2026-05-07'),
          status: 'Em Progresso',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: true,
          dependencies: ['3'],
        },
        {
          id: '5',
          name: 'Moodboard de Conceito',
          start: new Date('2026-05-08'),
          end: new Date('2026-05-12'),
          status: 'Aguardando',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: false,
          dependencies: ['4'],
        },
      ],
    },
    {
      id: '3',
      nome: 'Anteprojeto',
      tarefas: [
        {
          id: '6',
          name: 'Estudo Preliminar',
          start: new Date('2026-05-13'),
          end: new Date('2026-05-20'),
          status: 'Aguardando',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: false,
          dependencies: ['5'],
        },
        {
          id: '7',
          name: 'Modelagem 3D',
          start: new Date('2026-05-18'),
          end: new Date('2026-05-28'),
          status: 'Aguardando',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: false,
          dependencies: ['6'],
        },
        {
          id: '8',
          name: 'Renderização',
          start: new Date('2026-05-26'),
          end: new Date('2026-06-02'),
          status: 'Aguardando',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: true,
          dependencies: ['7'],
        },
      ],
    },
    {
      id: '4',
      nome: 'Projeto Executivo',
      tarefas: [
        {
          id: '9',
          name: 'Plantas Técnicas',
          start: new Date('2026-06-03'),
          end: new Date('2026-06-12'),
          status: 'Aguardando',
          type:[
            {
              id:'3',
              nome: 'tipo3',
              cor: '#2a00e6',
            }
          ],
          important: true,
          dependencies: ['8'],
        },
      ],
    },
  ],
};




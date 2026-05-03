import '../../../../node_modules/frappe-gantt/dist/frappe-gantt.css';
import './css/GraphGantt.css';
import Gantt from 'frappe-gantt';
import { useEffect, useRef } from 'react';
import type { ITask } from '../../services/interfacesTasks'

export function GraphGantt({ tasks, click, contextMenu }: { tasks: ITask[]; click: any, contextMenu: any }) {

    const ganttRef = useRef<any>(null);

    useEffect(() => {

        //pega a altura do pai
        const container = document.getElementById('gantt-chart');
        if (!container) return;

        const pai = container.closest('.container-graph') as HTMLElement;
        const altura = pai?.clientHeight ?? 650;


        ganttRef.current = new Gantt("#gantt-chart", tasks, {
            bar_corner_radius: 0,
            container_height: altura,
            popup: false,
            on_click: click,
        });

        // limpa o conteúdo ao desmontar o componente
        return () => {
            const container = document.getElementById('gantt-chart');
            if (container) container.innerHTML = '';
        };
    }, []);

    function handleContextMenu(e: React.MouseEvent) {
        const barWrapper = (e.target as Element).closest('.bar-wrapper');
        if (!barWrapper) return;

        e.preventDefault();

        const taskId = barWrapper.getAttribute('data-id');
        const task = ganttRef.current?.get_task(taskId);

        contextMenu(task);
    }


    return <div id="gantt-chart" className="chart" onContextMenu={handleContextMenu} />;
}
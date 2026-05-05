import '../../../../node_modules/frappe-gantt/dist/frappe-gantt.css';
import './css/GraphGantt.css';
import Gantt from 'frappe-gantt';
import { useEffect, useRef } from 'react';

export function GraphGantt({ tasks, click, contextMenu, onDateChange }: { tasks: any; click: any; contextMenu: any; onDateChange?: (task: any, start: Date, end: Date) => void }) {

    const ganttRef = useRef<any>(null);

    useEffect(() => {

        //pega a altura do pai
        const container = document.getElementById('gantt-chart');
        if (!container) return;

        const pai = container.closest('.container-graph') as HTMLElement;
        const altura = pai?.clientHeight ?? 650;


        ganttRef.current = new Gantt("#gantt-chart", tasks, {
            arrow_curve: 20,
            bar_height: 30,
            padding: 18,
            upper_header_height: 45,
            lower_header_height: 30,
            bar_corner_radius: 0,
            container_height: altura,
            //view_mode_select: true,
            readonly_progress: true,
            popup: false,
            on_click: click,
            on_data_change: onDateChange,
        });


        // limpa o conteúdo ao desmontar o componente
        return () => {
            const container = document.getElementById('gantt-chart');
            if (container) container.innerHTML = '';
        };
    }, []);

    useEffect(() => {
        if (!ganttRef.current) return;
        ganttRef.current.refresh(tasks);
    }, [tasks]);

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
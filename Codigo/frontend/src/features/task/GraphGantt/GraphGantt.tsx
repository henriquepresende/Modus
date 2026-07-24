import '../../../../node_modules/frappe-gantt/dist/frappe-gantt.css';
import './GraphGantt.css';
import Gantt from 'frappe-gantt';
import { useEffect, useRef } from 'react';

export function GraphGantt({ tasks, click, onDateChange, readonly }: { tasks: any; click: any; onDateChange?: (task: any, start: Date, end: Date) => void; readonly: boolean }) {

    const ganttRef = useRef<any>(null);
    const clickRef = useRef(click);

    useEffect(() => {
        clickRef.current = click;
    }, [click]);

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
            readonly: readonly,
            popup: false,
            on_click: (task: any) => clickRef.current?.(task),
            on_date_change: onDateChange,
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

    return <div id="gantt-chart" className="chart" />;
}
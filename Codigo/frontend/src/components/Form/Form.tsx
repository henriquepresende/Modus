import './Form.css'

interface FormProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    onSubmit: (data: any) => void;
    titulo?: string;
    subtitulo?: string;
}

export function Form({ children, onSubmit, titulo, subtitulo, ...props }: FormProps) {

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        console.log('form submitted');
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        onSubmit(Object.fromEntries(formData.entries()));
    };

    return (
        <div className='content-wrapper'>
            <div className='page-header'>
                <h2>{titulo}</h2>
                <p>{subtitulo}</p>
            </div>
            <div className="card" {...props}>
                <form className="form" onSubmit={handleSubmit}>
                    {children}
                </form>
            </div>
        </div>
    );

}
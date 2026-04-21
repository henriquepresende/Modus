import './css/Form.css'

export function Form({ children, onSubmit, titulo, subtitulo }) {

    const handleSubmit = (e) => {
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
            <div className="card">
                <form className="form" onSubmit={handleSubmit}>
                    {children}
                </form>
            </div>
        </div>
    );

}
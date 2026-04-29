import './css/Input.css';

export function Input({ label, id, ...props }) {
  return (
    <div className='input-group'>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input id={id} name={id} {...props} />
    </div>
  );
}
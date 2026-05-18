import './css/Input.css';

export function Input({ label, id, ...props }) {
  return (
    <div className='input-group'>
      {label && <label htmlFor={id} className="input-label">{label}</label>}
      <input id={id} name={id} {...props} />
    </div>
  );
}
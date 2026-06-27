import './Input.css';
import { type ComponentPropsWithoutRef } from 'react';

interface InputProps extends ComponentPropsWithoutRef<'input'> {
  id: string;
  label?: string;
}

export function Input({ label, id, ...props }: InputProps){
  return (
    <div className='input-group'>
      {label && <label htmlFor={id} className="input-label">{label}</label>}
      <input id={id} name={id} {...props} />
    </div>
  );
}
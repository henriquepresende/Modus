import './Button.css'
import type { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode
}


export function Button({ children, ...props }: ButtonProps) {
    return (
        <button {...props}>
            {children}
        </button>

    )
}
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {

    variant?: "primary" | "secondary";
}

export default function Button({
    variant = "primary",
    className = "",
    type = "button",
    children,
    ...props
}: ButtonProps) {

    const baseStyle = `
        inline-flex items-center justify-center gap-2
        min-h-11 px-6 py-3
        rounded-sm border
        text-sm font-semibold
        transition-colors duration-150
        disabled:opacity-40
        disabled:cursor-not-allowed
    `;

    const variantStyle = {
        primary: `
            border-accent bg-accent text-white
            enabled:hover:bg-accent-hover
        `,
        secondary: `
            border-neutral-400 bg-white text-neutral-800
            enabled:hover:bg-neutral-100
            enabled:hover:border-neutral-700
        `,
    };

    return (
        <button
            {...props}
            type={type}
            className={`
                ${baseStyle}
                ${variantStyle[variant]}
                ${className}
            `}
        >
            {children}
        </button>
    );
}
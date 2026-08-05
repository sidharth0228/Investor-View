import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-1 focus:ring-[#3E3E3E] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#2A2A2A] text-white hover:bg-[#3E3E3E] border border-[#3E3E3E]',
    secondary: 'bg-[#171717] text-white hover:bg-[#222222] border border-[#2A2A2A]',
    ghost: 'bg-transparent text-[#B3B3B3] hover:text-white hover:bg-[#171717]',
    outline: 'bg-transparent text-white border border-[#2A2A2A] hover:bg-[#171717]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

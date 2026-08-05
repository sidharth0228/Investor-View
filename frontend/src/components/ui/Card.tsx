import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-[#171717] border border-[#2A2A2A] rounded-xl p-5 ${
        onClick ? 'cursor-pointer hover:border-[#3E3E3E] transition-all' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

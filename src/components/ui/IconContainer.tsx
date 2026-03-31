import type { ReactNode } from 'react';

const sizeMap = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-14 w-14 rounded-xl',
  lg: 'h-16 w-16 rounded-2xl',
} as const;

interface IconContainerProps {
  size: 'sm' | 'md' | 'lg';
  children: ReactNode;
  className?: string;
}

export function IconContainer({ size, children, className = 'bg-navy/8' }: IconContainerProps) {
  return (
    <div className={`${sizeMap[size]} flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
}

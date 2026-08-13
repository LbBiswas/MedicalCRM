import { forwardRef } from 'react';
import type { CardPadding, CardProps, CardSectionProps } from './Card.types';

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    { bordered = true, children, className = '', padding = 'md', shadow = false, ...props },
    ref
  ) => (
    <div
      ref={ref}
      className={`rounded-lg bg-white ${bordered ? 'border border-gray-200' : ''} ${
        shadow ? 'shadow-sm' : ''
      } ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
);

Card.displayName = 'Card';

export const CardHeader = forwardRef<HTMLDivElement, CardSectionProps>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`border-b border-gray-200 pb-3 ${className}`} {...props}>
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

export const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`py-3 ${className}`} {...props}>
      {children}
    </div>
  )
);

CardBody.displayName = 'CardBody';

export const CardFooter = forwardRef<HTMLDivElement, CardSectionProps>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`border-t border-gray-200 pt-3 ${className}`} {...props}>
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';

import type { ReactNode } from 'react';

interface DocumentPageProps {
  readonly children: ReactNode;
  readonly title?: string;
}

export function DocumentPage({ children, title }: DocumentPageProps) {
  return (
    <div className="document-page document-stack-lg">
      {title && <h1 className="document-title">{title}</h1>}
      {children}
    </div>
  );
}

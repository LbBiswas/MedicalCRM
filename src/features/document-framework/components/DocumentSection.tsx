import type { ReactNode } from 'react';

interface DocumentSectionProps {
  readonly children: ReactNode;
  readonly title?: string;
}

export function DocumentSection({ children, title }: DocumentSectionProps) {
  return (
    <section className="document-section document-stack-sm">
      {title && <h3 className="document-section-title">{title}</h3>}
      {children}
    </section>
  );
}

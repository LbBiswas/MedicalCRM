import type { ReactNode } from 'react';

interface InformationBlockProps {
  readonly children: ReactNode;
  readonly title?: string;
}

export function InformationBlock({ children, title }: InformationBlockProps) {
  return (
    <div className="document-card">
      {title && <h4 className="document-section-title">{title}</h4>}
      <div className="document-stack-sm">{children}</div>
    </div>
  );
}

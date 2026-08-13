import type { ReactNode } from 'react';

interface DocumentFooterProps {
  readonly children?: ReactNode;
}

export function DocumentFooter({ children }: DocumentFooterProps) {
  return <footer className="document-footer">{children}</footer>;
}

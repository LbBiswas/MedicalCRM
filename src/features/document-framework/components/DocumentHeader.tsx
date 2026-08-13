import type { DocumentPartyContext } from '../types';
import { displayValue } from '../utils/identifiers';

interface DocumentHeaderProps {
  readonly hospital?: DocumentPartyContext;
  readonly title: string;
  readonly documentNumber?: string;
}

export function DocumentHeader({ hospital, title, documentNumber }: DocumentHeaderProps) {
  return (
    <header className="document-header">
      <div className="document-header-brand">
        <p className="document-brand-code">{displayValue(hospital?.businessIdentifier)}</p>
        <h2 className="document-subtitle">{displayValue(hospital?.displayName, 'Hospital')}</h2>
        {hospital?.contact && <p className="document-caption">{displayValue(hospital.contact)}</p>}
      </div>
      <div className="document-header-meta">
        <h1 className="document-title">{title}</h1>
        {documentNumber && <p className="document-caption">{displayValue(documentNumber)}</p>}
      </div>
    </header>
  );
}

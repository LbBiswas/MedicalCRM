import type { DocumentPageSettings, DocumentTheme, PrintOptions } from '../types';

export const DEFAULT_DOCUMENT_THEME: DocumentTheme = {
  id: 'default-hms-theme',
  name: 'Default HMS Theme',
  primaryColor: '#1d4ed8',
  textColor: '#111827',
  mutedTextColor: '#6b7280',
  borderColor: '#d1d5db',
  fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
  spacingUnit: 8,
};

export const DEFAULT_PAGE_SETTINGS: DocumentPageSettings = {
  paperSize: 'A4',
  orientation: 'portrait',
  margins: {
    top: 24,
    right: 24,
    bottom: 24,
    left: 24,
  },
  showPageNumbers: true,
};

export const DEFAULT_PRINT_OPTIONS: PrintOptions = {
  copies: 1,
  silent: false,
};

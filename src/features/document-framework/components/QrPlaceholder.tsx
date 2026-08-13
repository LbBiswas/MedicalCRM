interface QrPlaceholderProps {
  readonly label?: string;
}

export function QrPlaceholder({ label = 'QR reserved' }: QrPlaceholderProps) {
  return <div className="document-qr-placeholder">{label}</div>;
}

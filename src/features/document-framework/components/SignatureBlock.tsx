interface SignatureBlockProps {
  readonly label: string;
}

export function SignatureBlock({ label }: SignatureBlockProps) {
  return <div className="document-signature">{label}</div>;
}

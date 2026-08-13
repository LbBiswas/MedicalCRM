interface BarcodePlaceholderProps {
  readonly label?: string;
}

export function BarcodePlaceholder({ label = 'Barcode reserved' }: BarcodePlaceholderProps) {
  return (
    <div className="flex h-12 w-48 items-center justify-center rounded-md border border-dashed border-gray-300 text-center text-xs text-gray-500">
      {label}
    </div>
  );
}

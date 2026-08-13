interface PageNumberProps {
  readonly current: number;
  readonly total?: number;
}

export function PageNumber({ current, total }: PageNumberProps) {
  return (
    <span className="document-page-number">
      Page {current}
      {total ? ` of ${total}` : ''}
    </span>
  );
}

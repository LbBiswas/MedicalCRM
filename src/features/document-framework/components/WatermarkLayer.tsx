interface WatermarkLayerProps {
  readonly text: string;
}

export function WatermarkLayer({ text }: WatermarkLayerProps) {
  return (
    <div className="document-watermark">
      <span className="document-watermark-text">{text}</span>
    </div>
  );
}

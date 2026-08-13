import {
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

interface PopoverProps {
  readonly trigger: ReactNode;
  readonly children: ReactNode;
  readonly align?: 'left' | 'right';
}

export function Popover({ trigger, children, align = 'left' }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const containerRef = useRef<HTMLSpanElement>(null);
  const alignment = align === 'right' ? 'right-0' : 'left-0';

  const close = () => setOpen(false);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      close();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLSpanElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      close();
    }
  };

  return (
    <span
      ref={containerRef}
      className="relative inline-flex"
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={close}
    >
      <button
        type="button"
        className="inline-flex"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((current) => !current)}
        onFocus={() => setOpen(true)}
      >
        {trigger}
      </button>
      <span
        id={contentId}
        role="dialog"
        className={`absolute top-full z-40 mt-2 min-w-48 rounded-md border border-gray-200 bg-white p-3 text-sm text-gray-700 shadow-lg ${
          open ? 'block' : 'hidden'
        } ${alignment}`}
      >
        {children}
      </span>
    </span>
  );
}

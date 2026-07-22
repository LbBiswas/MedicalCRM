import { Modal } from '../Modal';
import type { DialogProps } from './Dialog.types';

export function Dialog({
  children,
  className,
  description,
  footer,
  onClose,
  open,
  title,
  'data-testid': dataTestId,
}: DialogProps) {
  return (
    <Modal
      open={open}
      title={title}
      description={description}
      footer={footer}
      onClose={onClose}
      className={className}
      data-testid={dataTestId}
    >
      {children}
    </Modal>
  );
}

import { toast } from 'react-toastify';

export { Toast } from './Toast/Toast';
export type { ToastProps, ToastVariant } from './Toast/Toast.types';

export const notifySuccess = (message: string) => toast.success(message);
export const notifyError = (message: string) => toast.error(message);
export const notifyInfo = (message: string) => toast.info(message);

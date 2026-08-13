import type { ReactNode } from 'react';
import { ToastContainer } from 'react-toastify';

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  return (
    <>
      {children}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

import type { ErrorInfo, ReactNode } from 'react';
import { Component } from 'react';
import { ErrorScreen } from '@/components/feedback/ErrorScreen';

interface GlobalErrorBoundaryProps {
  readonly children: ReactNode;
}

interface GlobalErrorBoundaryState {
  readonly error: Error | null;
}

export class GlobalErrorBoundary extends Component<
  GlobalErrorBoundaryProps,
  GlobalErrorBoundaryState
> {
  state: GlobalErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): GlobalErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Global application error', { error, errorInfo });
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorScreen message="An unexpected application error occurred." title="Unknown Error" />
      );
    }

    return this.props.children;
  }
}

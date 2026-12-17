import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'An unexpected error occurred while rendering this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed?.error && parsed?.operationType) {
        readable = `Database permission or connectivity notice (${parsed.operationType} on ${parsed.path ?? 'resource'}): ${parsed.error}`;
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F6EF] px-6 py-16 text-[#292B28]">
          <div className="w-full max-w-lg border border-[#173D32]/18 bg-[#FFFFFF] p-8 shadow-sm">
            <div className="flex items-center gap-3 text-[#173D32]">
              <AlertTriangle className="h-5 w-5 text-[#A88A36]" strokeWidth={1.75} />
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A88A36]">
                Sambodhi Retreat
              </p>
            </div>
            <h1 className="mt-3 font-serif text-2xl text-[#10291F]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#292B28]/75">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="mt-6 inline-flex items-center gap-2 bg-[#173D32] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#10291F]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

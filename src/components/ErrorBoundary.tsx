import React from 'react';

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
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1312] px-6 text-center text-[#F5EFE4]">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D9B26F]">
            BHAGAWAN DRESSES
          </p>
          <h1 className="mt-3 font-editorial text-3xl sm:text-4xl">
            Something went wrong
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#A6B5B0]">
            Please refresh the page to continue browsing or return home.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.href = '/';
            }}
            className="mt-6 border border-[#D9B26F] bg-[#D9B26F] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1312]"
          >
            Reload Storefront
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

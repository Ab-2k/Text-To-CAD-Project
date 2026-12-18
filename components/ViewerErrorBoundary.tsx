"use client";

import React, { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string | null;
}

export default class ViewerErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || "Failed to render 3D canvas.",
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("3D Viewer Error Boundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-red-400 text-sm bg-gray-900/90 gap-2">
          <span className="font-semibold text-red-300">3D Render Error</span>
          <p className="text-xs text-gray-400 max-w-sm">
            {this.state.errorMessage}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, errorMessage: null })}
            className="mt-2 px-3 py-1 bg-gray-800 hover:bg-gray-700 text-xs text-gray-200 rounded border border-gray-600 transition"
          >
            Retry View
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

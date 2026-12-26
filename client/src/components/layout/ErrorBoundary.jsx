import { Component } from 'react';
import ErrorState from '../ui/ErrorState';

/**
 * Keeps the app shell usable when a page crashes or its code fails to download.
 * `fallback` replaces the error message, for example with null around something optional.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    return (
      <ErrorState message="This page could not be displayed. Reload it to try again." onRetry={() => window.location.reload()} />
    );
  }
}

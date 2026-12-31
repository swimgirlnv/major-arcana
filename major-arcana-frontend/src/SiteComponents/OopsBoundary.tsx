import { Component, ReactNode } from 'react';
import './OopsBoundary.css';

// Shows a way out when a page breaks, instead of a blank screen.
class OopsBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="oops">
        <h1>The cards slipped off the table</h1>
        <p>Something went wrong on this page. Anything you saved is still in your journal.</p>
        {/* Loads the site again from scratch, which a link inside it wouldn't. */}
        <a className="groovy-button" href="/">Start over</a>
      </main>
    );
  }
}

export default OopsBoundary;

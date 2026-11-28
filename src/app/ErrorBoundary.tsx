import { Component, type ErrorInfo, type ReactNode } from 'react';

/**
 * A render error used to leave a blank page, which for this audience is
 * indistinguishable from "I broke it". The learner gets a plain explanation and
 * a way back instead.
 *
 * Nothing is reported anywhere: there is no analytics endpoint in this app, and
 * an exception message could contain whatever the learner had typed. It is
 * logged to the console for a developer sitting in front of the browser, and
 * goes no further.
 */
type Props = { children: ReactNode };
type State = { failed: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SafeSteps could not render this view.', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main" className="wrap">
        <h1>Something went wrong on this page</h1>
        <p className="lede">Nothing you typed was saved or sent anywhere. Reloading the page starts
          a fresh practice session.</p>
        <p>
          <a className="primary" href="#home" onClick={() => window.location.reload()}>
            Reload SafeSteps
          </a>
        </p>
      </main>
    );
  }
}

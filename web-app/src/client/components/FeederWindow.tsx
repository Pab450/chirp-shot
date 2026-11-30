import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useLanguage } from "../i18n/language.js";
import { SITE_TEXT } from "../i18n/siteText.js";

const FeederViewer = lazy(() => import("./FeederViewer.js"));

// The window opens once per visit: coming back to the home page must not replay the reveal.
let windowHasOpened = false;

export class ViewerBoundary extends Component<{ children: ReactNode; failedText: string }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <p className="window__note">{this.props.failedText}</p> : this.props.children;
  }
}

export function supportsWebGL(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** The die-cut window of the packet: it shows the live feeder model. */
export function FeederWindow() {
  const text = SITE_TEXT[useLanguage().language].window;
  const [reveal] = useState(() => !windowHasOpened);
  useEffect(() => {
    windowHasOpened = true;
  }, []);
  return (
    <figure className="window">
      <div className={reveal ? "window__stage window__stage--reveal" : "window__stage"} role="img" aria-label={text.label}>
        {supportsWebGL() ? (
          <ViewerBoundary failedText={text.failed}>
            <Suspense fallback={<p className="window__note">{text.loading}</p>}>
              <FeederViewer />
            </Suspense>
          </ViewerBoundary>
        ) : (
          <p className="window__note">{text.noWebgl}</p>
        )}
      </div>
      <figcaption className="window__caption">
        <Link className="text-link text-link--ink" to="/explore">
          {text.explore}
        </Link>
      </figcaption>
    </figure>
  );
}

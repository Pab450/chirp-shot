import { Component, lazy, Suspense, type ReactNode } from "react";

const FeederViewer = lazy(() => import("./FeederViewer.js"));

class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <p className="window__note">The 3D model could not load. It is in the 3d-model folder of the repository.</p> : this.props.children;
  }
}

function supportsWebGL(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** The die-cut window of the packet: it shows the live feeder model. */
export function FeederWindow() {
  return (
    <figure className="window">
      <div className="window__stage" role="img" aria-label="3D model of the chirp-shot feeder. Drag to turn it.">
        {supportsWebGL() ? (
          <ViewerBoundary>
            <Suspense fallback={<p className="window__note">Loading the feeder…</p>}>
              <FeederViewer />
            </Suspense>
          </ViewerBoundary>
        ) : (
          <p className="window__note">Your browser has no WebGL, so the 3D feeder cannot show here.</p>
        )}
      </div>
      <figcaption className="window__caption">The printable model from the repository. Drag to turn it.</figcaption>
    </figure>
  );
}

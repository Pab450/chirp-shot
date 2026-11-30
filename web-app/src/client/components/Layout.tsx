import { NavLink, Outlet } from "react-router";
import { REPOSITORY_URL } from "../project.js";
import { BirdMark } from "./BirdMark.js";

export function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="fold">
        <NavLink to="/" className="fold__brand" aria-label="chirp-shot home">
          <BirdMark />
          <span>chirp-shot</span>
        </NavLink>
        <nav aria-label="Main">
          <ul className="fold__links">
            <li>
              <NavLink to="/guide">Guide</NavLink>
            </li>
            <li>
              <NavLink to="/docs">Build</NavLink>
            </li>
            <li>
              <NavLink to="/settings">Settings</NavLink>
            </li>
            <li>
              <a href={REPOSITORY_URL}>GitHub</a>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="imprint">
        <p>
          chirp-shot is free and open source under the <a href={`${REPOSITORY_URL}/blob/main/LICENSE`}>MIT licence</a>.
        </p>
        <p>Self-hosted. Your photos stay on your server and in your group.</p>
      </footer>
    </>
  );
}

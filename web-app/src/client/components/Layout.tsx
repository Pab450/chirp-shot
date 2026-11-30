import { ViewTransition } from "react";
import { NavLink, Outlet } from "react-router";
import { useLanguage } from "../i18n/language.js";
import { SITE_TEXT } from "../i18n/siteText.js";
import { REPOSITORY_URL } from "../project.js";
import { BirdMark } from "./BirdMark.js";
import { LanguageSwitch } from "./LanguageSwitch.js";

export function Layout() {
  const text = SITE_TEXT[useLanguage().language];
  return (
    <>
      <a className="skip-link" href="#main">
        {text.skip}
      </a>
      <header className="fold">
        <NavLink to="/" className="fold__brand" aria-label={text.home}>
          <BirdMark />
          <span>chirp-shot</span>
        </NavLink>
        <nav aria-label={text.nav.label}>
          <ul className="fold__links">
            <li>
              <NavLink to="/guide">{text.nav.guide}</NavLink>
            </li>
            <li>
              <NavLink to="/docs">{text.nav.build}</NavLink>
            </li>
            <li>
              <NavLink to="/settings">{text.nav.settings}</NavLink>
            </li>
            <li className="fold__github">
              <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
            </li>
          </ul>
        </nav>
        <LanguageSwitch />
      </header>
      {/* Page changes turn the packet over: see the page-turn view transition in global.css. */}
      <ViewTransition default="none" update="page-turn">
        <main id="main">
          <Outlet />
        </main>
      </ViewTransition>
      <footer className="imprint">
        <div className="imprint__seal">
          <BirdMark size={36} />
          <p className="imprint__packed">{text.packed}</p>
        </div>
        <div className="imprint__small">
          <p>
            {text.licence[0]}
            <a href={`${REPOSITORY_URL}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">{text.licence[1]}</a>
            {text.licence[2]}
          </p>
          <p>{text.selfHosted}</p>
        </div>
      </footer>
    </>
  );
}

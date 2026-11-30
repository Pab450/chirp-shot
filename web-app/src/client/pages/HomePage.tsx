import { useEffect } from "react";
import { Link } from "react-router";
import { FeederWindow } from "../components/FeederWindow.js";
import { BurstIcon, CheckIconLarge, PostIcon, WakeIcon } from "../components/StepIcons.js";
import { VisitMessage } from "../components/VisitMessage.js";
import { useLanguage } from "../i18n/language.js";
import { SITE_TEXT } from "../i18n/siteText.js";
import { REPOSITORY_URL } from "../project.js";

const STEP_ICONS = [WakeIcon, BurstIcon, CheckIconLarge, PostIcon];
const FOLDERS = ["firmware", "web-app", "3d-model", "docs"] as const;

export function HomePage() {
  const text = SITE_TEXT[useLanguage().language];
  useEffect(() => {
    document.title = text.title;
  }, [text]);
  return (
    <>
      <section className="packet-front" aria-labelledby="packet-title">
        <h1 id="packet-title" className="wordmark">
          chirp&#8209;shot
        </h1>
        <div className="packet-front__body">
          <FeederWindow />
          <div className="packet-front__pitch">
            <p className="promise">{text.promise}</p>
            <p className="price-band">
              <span className="price-band__value">≈ 70 €</span>
              <span className="price-band__label">{text.priceLabel}</span>
            </p>
            <nav className="doors" aria-label={text.doors.label}>
              <Link className="door door--ink" to="/guide">
                <span className="door__title">{text.doors.haveTitle}</span>
                <span className="door__text">{text.doors.haveText}</span>
              </Link>
              <Link className="door door--line" to="/docs">
                <span className="door__title">{text.doors.buildTitle}</span>
                <span className="door__text">{text.doors.buildText}</span>
              </Link>
            </nav>
            <a className="text-link text-link--ink" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">
              {text.source}
            </a>
            <p className="variety">{text.variety}</p>
          </div>
        </div>
      </section>

      <section className="arrival" aria-labelledby="arrival-title">
        <div className="arrival__text">
          <h2 id="arrival-title">{text.arrival.title}</h2>
          <p>{text.arrival.text}</p>
        </div>
        <VisitMessage />
      </section>

      <section className="packet-back" aria-labelledby="sowing-title">
        <div className="panel panel--instructions">
          <h2 id="sowing-title" className="panel__stamp">
            {text.howTitle}
          </h2>
          <ol className="steps">
            {text.steps.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? WakeIcon;
              return (
                <li key={step.title}>
                  <Icon />
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="panel panel--contents" aria-labelledby="contents-title">
          <h2 id="contents-title" className="panel__stamp">
            {text.contentsTitle}
          </h2>
          <table className="contents">
            <caption className="visually-hidden">{text.contentsCaption}</caption>
            <tbody>
              {text.contents.map(([part, price]) => (
                <tr key={part}>
                  <th scope="row">{part}</th>
                  <td>{price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="contents__weight">{text.weight}</p>
          <Link className="text-link" to="/docs/hardware">
            {text.partsLink}
          </Link>
        </div>
      </section>

      <section className="repo-strip" aria-labelledby="repo-title">
        <h2 id="repo-title">{text.repoTitle}</h2>
        <ul className="folders">
          {FOLDERS.map((name) => (
            <li key={name}>
              <a href={`${REPOSITORY_URL}/tree/main/${name}`} target="_blank" rel="noopener noreferrer">
                <code>{name}/</code>
              </a>
              <p>{text.folders[name]}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

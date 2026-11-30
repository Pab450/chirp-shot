import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router";
import { supportsWebGL, ViewerBoundary } from "../components/FeederWindow.js";
import { PART_CATALOGUE, type PartGroup } from "../explore/partCatalogue.js";
import { EXPLORER_TEXT } from "../i18n/explorerText.js";
import { useLanguage } from "../i18n/language.js";

const PartsViewer = lazy(() => import("../components/PartsViewer.js"));

const GROUPS: PartGroup[] = ["printed", "electronics", "seal", "scene"];

export function ExplorePage() {
  const { language } = useLanguage();
  const text = EXPLORER_TEXT[language];
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [explode, setExplode] = useState(0);
  const [cut, setCut] = useState<number | null>(null);

  useEffect(() => {
    document.title = `${text.title} · chirp-shot`;
  }, [text]);

  const toggle = (id: string) => {
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const only = (id: string) => { setHidden(new Set(PART_CATALOGUE.map((part) => part.id).filter((other) => other !== id))); };
  const part = PART_CATALOGUE.find((candidate) => candidate.id === selected);

  return (
    <div className="explore">
      <header className="explore__head">
        <h1>{text.title}</h1>
        <p>{text.intro}</p>
      </header>

      <div className="explore__stage" role="img" aria-label={text.viewerLabel}>
        {supportsWebGL() ? (
          <ViewerBoundary failedText={text.failed}>
            <Suspense fallback={<p className="window__note">{text.loading}</p>}>
              <PartsViewer hidden={hidden} selected={selected} explode={explode} cut={cut} onSelect={setSelected} />
            </Suspense>
          </ViewerBoundary>
        ) : (
          <p className="window__note">{text.noWebgl}</p>
        )}
      </div>

      <div className="explore__panel">
        <div className="explore__control">
          <label htmlFor="explode">{text.explode}</label>
          <input id="explode" type="range" min={0} max={1} step={0.05} value={explode} onChange={(event) => { setExplode(Number(event.target.value)); }} />
          <button type="button" className="button button--ink" onClick={() => { setExplode(explode < 0.5 ? 1 : 0); }}>
            {explode < 0.5 ? text.open : text.close}
          </button>
        </div>
        <div className="explore__control">
          <label htmlFor="cut">{text.cut}</label>
          <input
            id="cut"
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={cut ?? 1}
            onChange={(event) => {
              const value = Number(event.target.value);
              setCut(value >= 1 ? null : value);
            }}
          />
          <button type="button" className="button button--line" onClick={() => { setCut(cut === null ? 0.5 : null); }}>
            {cut === null ? text.cut : text.cutOff}
          </button>
        </div>

        <section className="explore__info" aria-live="polite">
          {part ? (
            <>
              <h2>{part.text[language].name}</h2>
              <p>{part.text[language].role}</p>
              <button type="button" className="button button--line" onClick={() => { only(part.id); }}>
                {text.only}
              </button>
            </>
          ) : (
            <p>{text.pick}</p>
          )}
        </section>

        <section className="explore__parts" aria-labelledby="parts-title">
          <div className="explore__parts-head">
            <h2 id="parts-title">{text.partsTitle}</h2>
            <button type="button" className="text-link" onClick={() => { setHidden(new Set()); }}>
              {text.showAll}
            </button>
          </div>
          {GROUPS.map((group) => (
            <fieldset key={group}>
              <legend>{text.groups[group]}</legend>
              {PART_CATALOGUE.filter((entry) => entry.group === group).map((entry) => (
                <div key={entry.id} className={entry.id === selected ? "explore__part explore__part--selected" : "explore__part"}>
                  <input id={`part-${entry.id}`} type="checkbox" checked={!hidden.has(entry.id)} onChange={() => { toggle(entry.id); }} />
                  <label htmlFor={`part-${entry.id}`}>{entry.text[language].name}</label>
                  <button type="button" className="explore__pick" onClick={() => { setSelected(entry.id); }} aria-pressed={entry.id === selected} aria-label={`${text.about} ${entry.text[language].name}`}>
                    ?
                  </button>
                </div>
              ))}
            </fieldset>
          ))}
        </section>

        <Link className="text-link" to="/docs/assembly">
          {text.build}
        </Link>
      </div>
    </div>
  );
}

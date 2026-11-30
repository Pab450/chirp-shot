import { useEffect } from "react";
import Markdown, { type Components } from "react-markdown";
import { Link, Navigate, NavLink, useLocation, useParams } from "react-router";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { CheckIcon } from "../components/CheckIcon.js";
import { TestPanel } from "../components/TestPanel.js";
import {
  GUIDE_FILES,
  GUIDE_LANGUAGES,
  guideMarkdown,
  pageKeyFromSlug,
  preferredLanguage,
  resolveGuideLink,
  splitGuide,
  type GuideLanguage,
  type GuidePageKey,
} from "../guide/guidePages.js";
import { GUIDE_TEXT } from "../guide/guideText.js";
import { useStepProgress } from "../guide/useStepProgress.js";
import { NotFoundPage } from "./NotFoundPage.js";

const PAGE_ORDER: GuidePageKey[] = ["setup", "everyday", "help"];

function markdownComponents(language: GuideLanguage): Components {
  return {
    a({ href = "", children }) {
      const target = resolveGuideLink(href, language);
      return target.kind === "internal" ? <Link to={target.to}>{children}</Link> : <a href={target.href}>{children}</a>;
    },
  };
}

function isGuideLanguage(value: string | undefined): value is GuideLanguage {
  return GUIDE_LANGUAGES.some((language) => language === value);
}

/** /guide: send the reader to the guide in their browser's language. */
export function GuideRedirect() {
  const language = preferredLanguage(navigator.languages.length > 0 ? navigator.languages : [navigator.language]);
  return <Navigate to={`/guide/${language}/${GUIDE_FILES[language].setup}`} replace />;
}

export function GuidePage() {
  const { language, page: fileSlug } = useParams();
  const { hash } = useLocation();
  const pageKey = isGuideLanguage(language) && fileSlug ? pageKeyFromSlug(language, fileSlug) : undefined;
  const markdown = isGuideLanguage(language) && pageKey ? guideMarkdown(language, pageKey) : undefined;
  const document_ = markdown ? splitGuide(markdown) : undefined;

  useEffect(() => {
    if (!document_) return;
    document.title = `${document_.title} · chirp-shot`;
    if (!hash) window.scrollTo({ top: 0 });
  }, [document_, hash]);

  if (!isGuideLanguage(language) || !pageKey || !document_) return <NotFoundPage />;

  const text = GUIDE_TEXT[language];
  const otherLanguage: GuideLanguage = language === "fr" ? "en" : "fr";
  const components = markdownComponents(language);

  return (
    <div className="guide" lang={language}>
      <header className="guide__head">
        <nav className="guide__tabs" aria-label={text.pagesLabel}>
          {PAGE_ORDER.map((key) => (
            <NavLink key={key} to={`/guide/${language}/${GUIDE_FILES[language][key]}`}>
              {text.tabs[key]}
            </NavLink>
          ))}
        </nav>
        <Link className="guide__language" to={`/guide/${otherLanguage}/${GUIDE_FILES[otherLanguage][pageKey]}`} lang={otherLanguage}>
          {text.otherLanguage}
        </Link>
      </header>

      <h1 className="guide__title">{document_.title}</h1>
      {document_.intro && (
        <div className="guide__intro">
          <Markdown remarkPlugins={[remarkGfm]} components={components}>
            {document_.intro}
          </Markdown>
        </div>
      )}

      {pageKey === "setup" ? (
        <SetupSteps language={language} steps={document_.steps} components={components} />
      ) : (
        document_.steps.map((step) => (
          <section key={step.id} className="guide__section" aria-labelledby={step.id}>
            <h2 id={step.id}>{step.title}</h2>
            <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components}>
              {step.body}
            </Markdown>
          </section>
        ))
      )}
    </div>
  );
}

function SetupSteps({ language, steps, components }: { language: GuideLanguage; steps: ReturnType<typeof splitGuide>["steps"]; components: Components }) {
  const text = GUIDE_TEXT[language];
  const { done, toggle } = useStepProgress();
  const current = steps.findIndex((_step, index) => !done.has(index));

  const markDone = (index: number) => {
    if (!done.has(index)) toggle(index);
    const next = steps[index + 1];
    if (next) document.getElementById(next.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <nav className="rail" aria-label={text.stepsLabel}>
        <ol style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
          {steps.map((step, index) => (
            <li key={step.id}>
              <a
                href={`#${step.id}`}
                className={done.has(index) ? "rail__step rail__step--done" : index === current ? "rail__step rail__step--current" : "rail__step"}
                aria-current={index === current ? "step" : undefined}
                title={step.title}
              >
                <span aria-hidden="true">{done.has(index) ? <CheckIcon /> : index + 1}</span>
                <span className="visually-hidden">
                  {text.stepOf(index + 1, steps.length)}: {step.title}
                  {done.has(index) ? ` (${text.done})` : ""}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {current === -1 && (
        <p className="guide__all-done" role="status">
          {text.allDone}
        </p>
      )}

      {steps.map((step, index) => (
        <section key={step.id} id={step.id} className={done.has(index) ? "step step--done" : "step"} aria-labelledby={`${step.id}-title`}>
          <h2 id={`${step.id}-title`}>
            <span className="step__number" aria-hidden="true">
              {index + 1}
            </span>
            <span className="visually-hidden">{text.stepOf(index + 1, steps.length)}: </span>
            {step.title}
          </h2>
          <Markdown remarkPlugins={[remarkGfm]} components={components}>
            {step.body}
          </Markdown>
          {step.hasTestPanel && <TestPanel language={language} />}
          {done.has(index) ? (
            <p className="step__done">
              <span className="step__done-label">
                <CheckIcon /> {text.done}
              </span>
              <button className="button button--quiet" type="button" onClick={() => {
                toggle(index);
              }}>
                {text.undo}
              </button>
            </p>
          ) : (
            <button className="button button--line button--large" type="button" onClick={() => {
              markDone(index);
            }}>
              {index === steps.length - 1 ? text.finish : text.markDone}
            </button>
          )}
        </section>
      ))}
    </>
  );
}

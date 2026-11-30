import { useEffect, useMemo } from "react";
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
  resolveGuideLink,
  splitGuide,
  type GuideLanguage,
  type GuidePageKey,
} from "../guide/guidePages.js";
import { GUIDE_TEXT } from "../guide/guideText.js";
import { useStepInView } from "../guide/useStepInView.js";
import { useStepProgress } from "../guide/useStepProgress.js";
import { useLanguage } from "../i18n/language.js";
import { NotFoundPage } from "./NotFoundPage.js";

const PAGE_ORDER: GuidePageKey[] = ["setup", "everyday", "help"];

function markdownComponents(language: GuideLanguage): Components {
  return {
    a({ href = "", children }) {
      const target = resolveGuideLink(href, language);
      return target.kind === "internal" ? <Link to={target.to}>{children}</Link> : <a href={target.href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>;
    },
  };
}

function isGuideLanguage(value: string | undefined): value is GuideLanguage {
  return GUIDE_LANGUAGES.some((language) => language === value);
}

/** /guide: send the reader to the guide in the site language (saved choice, else the browser's). */
export function GuideRedirect() {
  const { language } = useLanguage();
  return <Navigate to={`/guide/${language}/${GUIDE_FILES[language].setup}`} replace />;
}

export function GuidePage() {
  const { language, page: fileSlug } = useParams();
  const { hash } = useLocation();
  const pageKey = isGuideLanguage(language) && fileSlug ? pageKeyFromSlug(language, fileSlug) : undefined;
  const markdown = isGuideLanguage(language) && pageKey ? guideMarkdown(language, pageKey) : undefined;
  const document_ = markdown ? splitGuide(markdown) : undefined;
  const site = useLanguage();

  // A guide link shared in one language switches the whole site to it.
  useEffect(() => {
    if (isGuideLanguage(language) && language !== site.language) site.setLanguage(language);
  }, [language, site]);

  useEffect(() => {
    if (!document_) return;
    document.title = `${document_.title} · chirp-shot`;
    if (!hash) window.scrollTo({ top: 0 });
  }, [document_, hash]);

  if (!isGuideLanguage(language) || !pageKey || !document_) return <NotFoundPage />;

  const text = GUIDE_TEXT[language];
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
  const ids = useMemo(() => steps.map((step) => step.id), [steps]);
  const reading = useStepInView(ids, Math.max(current, 0));
  const readingStep = steps[reading];

  const markDone = (index: number) => {
    if (!done.has(index)) toggle(index);
    const next = steps[index + 1];
    if (next) document.getElementById(next.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* The rail follows the step on screen: its name on the left, one bar per step on the right. */}
      <nav className="rail" aria-label={text.stepsLabel}>
        <p className="rail__now" aria-live="polite">
          <span className="rail__count">
            {reading + 1}/{steps.length}
          </span>
          <span className="rail__title">{readingStep?.title}</span>
        </p>
        <ol className="rail__bars">
          {steps.map((step, index) => (
            <li key={step.id}>
              <a
                href={`#${step.id}`}
                className={["rail__step", done.has(index) ? "rail__step--done" : "", index === reading ? "rail__step--current" : ""].filter(Boolean).join(" ")}
                aria-current={index === reading ? "step" : undefined}
                title={step.title}
              >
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

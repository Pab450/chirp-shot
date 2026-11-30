import { useEffect } from "react";
import Markdown, { type Components } from "react-markdown";
import { Link, NavLink, useLocation, useParams } from "react-router";
import remarkGfm from "remark-gfm";
import { resolveDocImage, resolveDocLink } from "../docs/docLinks.js";
import { docPagesFor, readingOrder } from "../docs/docPages.js";
import { useLanguage, type SiteLanguage } from "../i18n/language.js";
import { NotFoundPage } from "./NotFoundPage.js";

const DOCS_TEXT: Record<SiteLanguage, { index: string; next: string; suffix: string; nav: string; table: string }> = {
  en: { index: "Instructions", next: "Next:", suffix: "chirp-shot docs", nav: "Documentation", table: "Table, scrolls sideways" },
  fr: { index: "Notice", next: "Suite :", suffix: "doc chirp-shot", nav: "Documentation", table: "Tableau, défile sur le côté" },
};

// French pages live one folder deeper, in docs/fr/.
const docsFolder = (language: SiteLanguage) => (language === "fr" ? ["docs", "fr"] : ["docs"]);

const markdownComponentsFor = (language: SiteLanguage): Components => ({
  a({ href = "", children }) {
    const target = resolveDocLink(href, docsFolder(language));
    return target.kind === "internal" ? (
      <Link to={target.to}>{children}</Link>
    ) : (
      <a href={target.href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
  img({ src = "", alt = "" }) {
    return <img src={resolveDocImage(src, docsFolder(language), import.meta.env.BASE_URL)} alt={alt} loading="lazy" />;
  },
  table({ children }) {
    // Wide tables scroll inside their own box instead of stretching the page on phones.
    return (
      <div className="table-scroll" tabIndex={0} role="region" aria-label={DOCS_TEXT[language].table}>
        <table>{children}</table>
      </div>
    );
  },
});

export function DocsPage() {
  const { slug = "" } = useParams();
  const { language } = useLanguage();
  const text = DOCS_TEXT[language];
  const docPages = docPagesFor(language);
  const { hash } = useLocation();
  const page = docPages.find((candidate) => candidate.slug === slug);
  const order = readingOrder(docPages);
  const position = order.findIndex((candidate) => candidate.slug === slug);
  const next = order[position + 1];

  useEffect(() => {
    if (!page) return;
    document.title = `${page.title} · ${text.suffix}`;
    if (!hash) window.scrollTo({ top: 0 });
  }, [page, hash, text]);

  if (!page) return <NotFoundPage />;

  return (
    <div className="docs">
      <nav className="docs__index" aria-label={text.nav}>
        <p className="docs__index-title">
          <NavLink to="/docs" end>
            {text.index}
          </NavLink>
        </p>
        <ol>
          {order.map((entry) => (
            <li key={entry.slug}>
              <NavLink to={`/docs/${entry.slug}`}>{entry.title}</NavLink>
            </li>
          ))}
        </ol>
      </nav>
      <article className="docs__article">
        <Markdown remarkPlugins={[remarkGfm]} components={markdownComponentsFor(language)}>
          {page.markdown}
        </Markdown>
        {next ? (
          <p className="docs__next">
            <Link to={`/docs/${next.slug}`}>
              {text.next} <strong>{next.title}</strong>
            </Link>
          </p>
        ) : null}
      </article>
    </div>
  );
}

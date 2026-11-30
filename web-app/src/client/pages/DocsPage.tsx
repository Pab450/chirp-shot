import { useEffect } from "react";
import Markdown, { type Components } from "react-markdown";
import { Link, NavLink, useLocation, useParams } from "react-router";
import remarkGfm from "remark-gfm";
import { resolveDocLink } from "../docs/docLinks.js";
import { docPages, readingOrder } from "../docs/docPages.js";
import { NotFoundPage } from "./NotFoundPage.js";

const markdownComponents: Components = {
  a({ href = "", children }) {
    const target = resolveDocLink(href);
    return target.kind === "internal" ? (
      <Link to={target.to}>{children}</Link>
    ) : (
      <a href={target.href} rel="noopener noreferrer">
        {children}
      </a>
    );
  },
  table({ children }) {
    // Wide tables scroll inside their own box instead of stretching the page on phones.
    return (
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Table">
        <table>{children}</table>
      </div>
    );
  },
};

export function DocsPage() {
  const { slug = "" } = useParams();
  const { hash } = useLocation();
  const page = docPages.find((candidate) => candidate.slug === slug);
  const order = readingOrder(docPages);
  const position = order.findIndex((candidate) => candidate.slug === slug);
  const next = order[position + 1];

  useEffect(() => {
    if (!page) return;
    document.title = `${page.title} · chirp-shot docs`;
    if (!hash) window.scrollTo({ top: 0 });
  }, [page, hash]);

  if (!page) return <NotFoundPage />;

  return (
    <div className="docs">
      <nav className="docs__index" aria-label="Documentation">
        <p className="docs__index-title">
          <NavLink to="/docs" end>
            Instructions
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
        <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {page.markdown}
        </Markdown>
        {next ? (
          <p className="docs__next">
            <Link to={`/docs/${next.slug}`}>
              Next: <strong>{next.title}</strong>
            </Link>
          </p>
        ) : null}
      </article>
    </div>
  );
}

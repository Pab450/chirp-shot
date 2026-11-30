import { Link } from "react-router";
import { useLanguage } from "../i18n/language.js";
import { SITE_TEXT } from "../i18n/siteText.js";

export function NotFoundPage() {
  const text = SITE_TEXT[useLanguage().language].notFound;
  return (
    <section className="sheet sheet--narrow">
      <h1>{text.title}</h1>
      <p>{text.text}</p>
      <Link className="button button--ink" to="/">
        {text.back}
      </Link>
    </section>
  );
}

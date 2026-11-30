import { useLocation, useNavigate } from "react-router";
import { GUIDE_FILES, GUIDE_LANGUAGES, pageKeyFromSlug } from "../guide/guidePages.js";
import { useLanguage, type SiteLanguage } from "../i18n/language.js";
import { SITE_TEXT } from "../i18n/siteText.js";

const NAMES: Record<SiteLanguage, string> = { fr: "Français", en: "English" };

/** FR / EN switch in the fold strip. On a guide page it also opens the same page in the other language. */
export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const choose = (next: SiteLanguage) => {
    setLanguage(next);
    const guide = /^\/guide\/(fr|en)\/([\w-]+)/.exec(pathname);
    const page = guide?.[1] && guide[2] ? pageKeyFromSlug(guide[1] as SiteLanguage, guide[2]) : undefined;
    if (page && guide?.[1] !== next) void navigate(`/guide/${next}/${GUIDE_FILES[next][page]}`);
  };

  return (
    <div className="language-switch" role="group" aria-label={SITE_TEXT[language].languageLabel}>
      {GUIDE_LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={option === language}
          aria-label={NAMES[option]}
          onClick={() => {
            choose(option);
          }}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

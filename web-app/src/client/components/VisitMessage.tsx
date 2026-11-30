import { useLanguage } from "../i18n/language.js";
import { SITE_TEXT } from "../i18n/siteText.js";
import { BirdMark } from "./BirdMark.js";

/** What a visit looks like once it lands in the group. The picture is a Blender render, and says so. */
export function VisitMessage() {
  const text = SITE_TEXT[useLanguage().language].arrival;
  return (
    <figure className="visit">
      <div className="visit__message">
        <p className="visit__sender">
          <BirdMark size={22} />
          {text.sender}
        </p>
        <img
          className="visit__photo"
          src={`${import.meta.env.BASE_URL}images/sample-visit.jpg`}
          width={1024}
          height={768}
          loading="lazy"
          alt={text.alt}
        />
        <p className="visit__caption">
          {text.caption}
          <time className="visit__time">10:42</time>
        </p>
      </div>
      <figcaption className="visit__note">{text.note}</figcaption>
    </figure>
  );
}

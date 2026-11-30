---
name: chirp-shot
description: A solar bird feeder that posts its visitors to your WhatsApp group, sold like a packet of seeds.
colors:
  millet: "#f2c230"
  ink: "#172235"
  leaf: "#2f6b3f"
  sky: "#9cc7e0"
  paper: "#fbf8ef"
  ink-soft: "#424b5a"
  ink-rule: "#c3c4c3"
  millet-pale: "#f9edcc"
  leaf-pale: "#e2e6d8"
  signal-red: "#b3261e"
  signal-red-pale: "#fbe3df"
  signal-red-deep: "#8c1d16"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Figtree, sans-serif"
    fontSize: "clamp(3.5rem, 18.5vw, 17rem)"
    fontWeight: 800
    lineHeight: 0.85
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, Figtree, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  promise:
    fontFamily: "Bricolage Grotesque, Figtree, sans-serif"
    fontSize: "clamp(1.375rem, 2.4vw, 2rem)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Bricolage Grotesque, Figtree, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 800
    letterSpacing: "0.08em"
  caption:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    letterSpacing: "0.02em"
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace"
    fontSize: "0.9em"
rounded:
  tag: "4px"
  stamp: "6px"
  field: "10px"
  panel: "14px"
  pill: "999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
  "8": "4.5rem"
  gutter: "clamp(1rem, 4vw, 3rem)"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.millet}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.paper}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
    height: "48px"
  button-line-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
    height: "48px"
  button-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
  stamp:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.stamp}"
    padding: "0.25rem 0.75rem"
  stamp-instructions:
    textColor: "{colors.leaf}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 0.75rem"
    height: "46px"
  input-disabled:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-soft}"
  fold:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "0.75rem clamp(1rem, 4vw, 3rem)"
  contents-panel:
    backgroundColor: "{colors.millet-pale}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "2rem"
  docs-index:
    backgroundColor: "{colors.millet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1.5rem"
  fieldset:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1.5rem"
  notice-ok:
    backgroundColor: "{colors.leaf-pale}"
    textColor: "{colors.leaf}"
    rounded: "{rounded.field}"
    padding: "0.75rem 1rem"
  notice-error:
    backgroundColor: "{colors.signal-red-pale}"
    textColor: "{colors.signal-red-deep}"
    rounded: "{rounded.field}"
    padding: "0.75rem 1rem"
  window:
    backgroundColor: "{colors.sky}"
    rounded: "{rounded.panel}"
---

# Design System: chirp-shot

## Overview

**Creative North Star: "The Seed Packet"**

chirp-shot is printed, not rendered. Every surface reads like a packet of seeds from a garden shop: flat spot-colour lithography, four inks on packet white, a die-cut window on the front and plain instructions on the back. The front promises the bird. The back tells you how to grow it. The landing page, the docs and the settings page all live in this one world: docs are the back-of-packet instructions, settings are the order form.

Density follows the packet. The front is loud and sparse: one enormous wordmark, one window, one promise, one price. The back is calm and dense: numbered steps, a contents list with ruled lines, stamped panel labels. Hierarchy comes from scale contrast alone. Nothing glows, floats or blurs. Depth is ink weight, not light.

The system refuses the dark maker landing with a spinning model beside a headline and three feature cards. The 3D model sits still in its window until the visitor drags it.

**Key Characteristics:**
- Four spot inks (millet, ink, leaf, sky) on packet white. Every other tone is a tint mixed from those inks.
- Scale contrast only: a wordmark up to 17rem against 13px utility labels.
- Printed rules (1px, 2px, 3px solid; 2px dashed perforation) carry structure instead of shadows.
- Stamped, outlined, uppercase panel labels that are themselves the section headings.
- One die-cut window, arched at the top, holding the draggable feeder on flat sky.
- One entrance motion: the window opens with a clip-path reveal.

## Colors

A litho palette of four flat inks on warm packet stock, with tints mixed from the inks and no free greys.

### Primary
- **Millet Yellow** (#f2c230): the packet front ground, the docs index card, the text of the primary button, the brand in the fold strip, the folder rules on the leaf strip, and text selection. It is the colour a visitor remembers.

### Secondary
- **Leaf Green** (#2f6b3f): the doing colour. Step numerals, the "How it works" stamp, text links, the primary button hover, focus rings, the range thumb and fill, checkbox accent, the caret, success notices and the "connected" status dot. It also fills the repository strip as a full-bleed band.

### Tertiary
- **Window Sky** (#9cc7e0): reserved for the die-cut window behind the 3D feeder. It appears nowhere else.

### Neutral
- **Ink Navy** (#172235): all text, the fold strip and footer bands, button outlines, form strokes, the window frame and heavy rules.
- **Packet White** (#fbf8ef): the page stock behind the packet back, docs, settings and form fields; text on ink and leaf bands.
- **Faded Ink** (#424b5a): ink mixed 78% into paper. Secondary prose, hints, the net-weight line, disabled text.
- **Ink Rule** (#c3c4c3): ink mixed 22% into paper. Hairline table rules, disabled borders, the range track, the disabled range thumb.
- **Pale Millet** (#f9edcc): millet mixed 22% into paper. The contents panel, docs blockquotes, the scrollbar track.
- **Pale Leaf** (#e2e6d8): leaf mixed 12% into paper. Inline code chips in docs and the success notice ground.

### Functional
- **Signal Red** (#b3261e), **Pale Signal Red** (#fbe3df), **Deep Signal Red** (#8c1d16): errors only. Invalid input borders, field error text, the error notice and the "disconnected" status dot. Never decorative.

### Named Rules
**The Four Inks Rule.** Millet, ink, leaf and sky are the only pigments. Any other tone is a `color-mix(in oklab, …)` of those inks into paper or into each other. No neutral greys, no new hues. Signal red is the one exception, and only for errors.

**The Window Sky Rule.** Sky blue belongs to the die-cut window. Use it nowhere else, so the window stays the one place you look through the packet.

**The Tints Not Opacity Rule.** Disabled and quiet states use ink tints (Faded Ink, Ink Rule), never `opacity`. A printed packet cannot be half-transparent.

## Typography

**Display Font:** Bricolage Grotesque (with Figtree, sans-serif), self-hosted variable woff2, weights 200 to 800.
**Body Font:** Figtree (with system-ui, sans-serif), self-hosted variable woff2, weights 300 to 900, with an italic.
**Label/Mono Font:** the platform monospace stack (ui-monospace, SF Mono, Menlo, Consolas), for code and folder names.

**Character:** Bricolage is the packet's printed name: chunky, inky and a bit quirky at huge sizes. Figtree is the small print on the back: friendly, plain and very legible. Body text uses tabular figures so prices and numbers line up.

### Hierarchy
- **Display** (800, clamp(3.5rem, 18.5vw, 17rem), line-height 0.85, -0.04em): the "chirp-shot" wordmark only, set on one line across the packet front. No font-stretch.
- **Headline** (800, clamp(2.25rem, 5vw, 3.5rem) in docs and clamp(2.5rem, 6vw, 4rem) on sheets, line-height 1.08, -0.02em): page titles in docs, settings and not-found.
- **Promise** (500, clamp(1.375rem, 2.4vw, 2rem), line-height 1.2, max 22ch): the one-line promise beside the window. Bricolage at a lighter weight.
- **Price** (Bricolage 800, clamp(2rem, 3.6vw, 2.75rem), line-height 1): the price band value.
- **Title** (Bricolage 700, 1.3rem to 1.75rem, line-height 1.08): step titles, docs section heads, fieldset legends (1.25rem, 800).
- **Step numeral** (Bricolage 800, 3.25rem, 2.5rem under 560px, line-height 0.9, leaf): the counters of the four steps.
- **Body** (Figtree 400, 1.0625rem, line-height 1.6): all prose. Docs articles cap at 70ch, step text at 52ch.
- **Label** (Figtree 800, 0.875rem, 0.08em, uppercase): stamped panel labels. The variety line uses 700, 0.8125rem, 0.06em, uppercase.
- **Caption** (Figtree 600, 0.8125rem, 0.02em): the window caption and the net-weight line.

### Named Rules
**The One Giant Rule.** One element per page is enormous, and on the landing page it is the wordmark. Everything else steps down hard to labels and body. Scale contrast does the hierarchy, not colour or weight noise.

**The Bricolage Is Printed Rule.** Headings, the wordmark, numerals, prices, legends and the docs index title use Bricolage. Body, buttons, labels and table cells use Figtree.

## Layout

The page is a stack of full-bleed printed bands: the ink fold strip, the millet packet front, the paper packet back, the leaf repository strip and the ink imprint footer. Inside each band, content sits on a fluid gutter (clamp(1rem, 4vw, 3rem)) and caps at 88rem on the landing page, 76rem in docs and 44rem on sheets.

- **Packet front:** wordmark across the top, then a two-column grid (1.35fr window, 1fr pitch). The pitch stacks promise, price band, actions and variety line.
- **Packet back:** two columns (1.5fr instructions, 1fr contents).
- **Repository strip:** four equal columns, two under 960px, one under 560px.
- **Docs:** a 15rem sticky index card beside a 70ch article. The index stops sticking under 960px.
- **Settings:** one 44rem column of fieldsets.

Spacing follows an eight-step scale from 0.25rem to 4.5rem. Band padding uses clamp() between steps 5 to 8, so vertical rhythm tightens on small screens.

Breakpoints: 960px collapses every two-column grid to one and makes the window square (1 / 1, max 70vh). 560px hides the brand name in the fold (the bird mark stays), drops the folders to one column and shrinks step numerals.

## Elevation & Depth

The system is flat. There are no drop shadows anywhere. Depth comes from printing: solid ink bands, tinted panels (Pale Millet) on paper, and rules of 1px, 2px and 3px. The one inset shadow is the window frame (`inset 0 0 0 6px` ink), which draws a printed border inside the die-cut edge rather than a lift.

### Named Rules
**The Flat Litho Rule.** Nothing floats. Separate things with ink rules, tint panels and colour bands. No `box-shadow` for elevation, no blur, no gradients.

**The Perforation Rule.** The fold strip ends in a 2px dashed rule (millet mixed 70% into ink), the line you tear to open the packet. Dashed rules belong to that edge only.

## Shapes

Corners are soft but printed. Panels and the window base use a 14px radius. Fields, notices, code blocks and the QR frame use 10px. Stamps use 6px. Inline code uses 4px. Buttons, range tracks and status dots are fully round. Borders are solid ink at 2px for controls, fieldsets, stamps and the price band. Table hairlines are 1px Ink Rule.

The signature silhouette is the die-cut window: an arch on top (40% / 46% elliptical radii on the top corners) over a 14px-radius base. It is flat sky inside, with no decorative shapes drawn in it.

## Components

### Buttons
Pill-shaped and inky, like a rubber stamp on card.
- **Shape:** fully round (999px), 48px minimum height, 1.5rem side padding, 2px ink border, Figtree 700 1rem.
- **Ink (primary):** ink fill with millet text. Hover turns leaf with paper text and a leaf border.
- **Line (secondary):** transparent with ink text and border. Hover fills ink with paper text.
- **Quiet:** transparent border, ink text, underlined. Used for sign-out.
- **Press:** moves down 1px. Transitions run 160ms on the ease-out curve.
- **Disabled:** transparent fill, Ink Rule border, Faded Ink text, not-allowed cursor. No opacity.

### Stamps (panel labels)
- **Style:** outlined box in currentColor, 2px border, 6px radius, Figtree 800 0.875rem, 0.08em tracking, uppercase. The stamp is the panel's real h2.
- **Variants:** ink by default ("Contents"); leaf on the instructions panel ("How it works").

### Cards / Containers
- **Contents panel:** Pale Millet fill, 14px radius, 2rem padding, no border. Holds a ruled table: part names in 500, prices in 700, right-aligned.
- **Docs index card:** solid millet fill, 14px radius, 1.5rem padding, sticky at 1.5rem from the top on wide screens.
- **Fieldset:** 2px ink border, 14px radius, 1.5rem padding, Bricolage 800 legend breaking the top rule.
- **Shadow Strategy:** none. See Elevation & Depth.

### Inputs / Fields
- **Style:** 2px ink stroke, 10px radius, paper fill, 46px minimum height, 0.75rem side padding, inherited font.
- **Focus:** the global focus ring (3px solid leaf, 3px offset). On ink and leaf bands the ring turns millet.
- **Error:** Signal Red border on `aria-invalid`, Signal Red field error text at 0.9rem 600.
- **Disabled:** Ink Rule border, paper fill, Faded Ink text, opacity held at 1.
- **Range:** 6px round track in Ink Rule, leaf progress fill (Firefox), 1.25rem leaf thumb with a 2px paper ring. Disabled thumb is Ink Rule.
- **Checkbox:** native, 1.25rem, tinted leaf through `accent-color`.

### Navigation
- **Fold strip:** the packet's top fold. Ink band, paper links in Figtree 600 0.95rem, millet brand (bird mark plus Bricolage 800 1.125rem name). Hover and current page show a 2px millet underline bar. A dashed millet perforation runs along the bottom edge. Under 560px only the bird mark shows.
- **Docs index:** numbered list on the millet card. The current page gets a thicker underline (0.16em).

### Notices and Status
- **Notice:** 10px radius, 0.75rem by 1rem padding, Figtree 600. Success is leaf on Pale Leaf. Error is Deep Signal Red on Pale Signal Red.
- **Status dot:** 0.75rem round dot with a 2px ink ring. Millet while connecting, leaf when connected, Signal Red when disconnected.

### Die-Cut Window (signature)
The arched window on the packet front holds the live GLB feeder on flat sky. A 6px inset ink frame draws its printed edge. The model starts on a fixed front three-quarter view and does not auto-rotate. The visitor drags to turn it (grab and grabbing cursors). Vertical page scroll still works over it on touch. On load the window opens once: a 900ms clip-path reveal from a small rounded inset to full size, on the ease-out curve (cubic-bezier(0.16, 1, 0.3, 1)). Reduced motion shows it open. A caption under the window says what it is and how to turn it. When WebGL or the model fails, a plain centred note replaces the model inside the same window.

### Price Band
The price sits between two 2px ink rules: a Bricolage 800 value followed by a Figtree 600 label on the same baseline.

## Do's and Don'ts

### Do:
- **Do** build every tone from the four inks: millet (#f2c230), ink (#172235), leaf (#2f6b3f), sky (#9cc7e0), on paper (#fbf8ef), with `color-mix(in oklab, …)` for tints.
- **Do** keep sky for the die-cut window only.
- **Do** separate content with printed rules (1px Ink Rule hairlines, 2px ink rules, 3px millet rules above docs sections) and tint panels instead of shadows.
- **Do** label back-of-packet panels with stamps: outlined, uppercase, 0.08em tracked, as the real section heading.
- **Do** show disabled controls with ink tints (Faded Ink text, Ink Rule borders and range thumb), with opacity left at 1.
- **Do** use leaf for focus rings (3px, 3px offset) on paper and millet, and millet for focus rings on ink and leaf bands.
- **Do** keep motion to one entrance per page and honour reduced motion.

### Don't:
- **Don't** add neutral greys or new hues. Signal red (#b3261e) is for errors only.
- **Don't** use `box-shadow` for elevation, blur, glass or gradients. The window's inset frame is the only shadow.
- **Don't** auto-rotate or animate the 3D model. It moves only when dragged.
- **Don't** draw shapes inside the window. It is flat sky behind the model.
- **Don't** stretch or condense the wordmark with font-stretch. Size it with clamp() only.
- **Don't** use opacity to fade disabled or secondary content.
- **Don't** invent photos, users, testimonials or press. The real 3D model, docs and parts list are the proof.

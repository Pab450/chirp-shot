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
  body-large:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.65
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
  button-large:
    rounded: "{rounded.pill}"
    height: "56px"
    width: "100%"
  door-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.millet}"
    rounded: "{rounded.panel}"
    padding: "1rem 1.5rem"
  door-ink-hover:
    backgroundColor: "{colors.leaf}"
  door-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1rem 1.5rem"
  door-line-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.millet}"
  message-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "18px 18px 18px 4px"
    padding: "0.75rem"
  language-switch:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "8px"
    height: "32px"
  language-switch-pressed:
    backgroundColor: "{colors.millet}"
    textColor: "{colors.ink}"
  guide-tabs:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "12px"
    height: "48px"
  guide-tab-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.millet}"
  rail:
    backgroundColor: "{colors.millet}"
    padding: "0.75rem clamp(1rem, 4vw, 3rem)"
  rail-step:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "2.75rem"
  rail-step-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.millet}"
  rail-step-done:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.paper}"
  test-panel:
    backgroundColor: "{colors.millet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "1.5rem"
  imprint:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding: "calc(2rem + 7px) clamp(1rem, 4vw, 3rem) 2rem"
---

# Design System: chirp-shot

## Overview

**Creative North Star: "The Seed Packet"**

chirp-shot is printed, not rendered. Every surface reads like a packet of seeds from a garden shop: flat spot-colour lithography, four inks on packet white, a die-cut window on the front and plain instructions on the back. The front promises the bird. The back tells you how to grow it. The landing page, the docs, the owner guide and the settings page all live in this one world: docs are the back-of-packet instructions, the guide is the sowing card for the person who receives a finished feeder, settings are the order form.

Density follows the packet. The front is loud and sparse: one enormous wordmark, one window, one promise, one price, two doors. Its bottom edge is heat-sealed: a crimped row of teeth, the way a real packet is closed. The back is calm and dense: numbered steps, a contents list with ruled lines, stamped panel labels. Hierarchy comes from scale contrast alone. Nothing glows, floats or blurs. Depth is ink weight, not light.

The system refuses the dark maker landing with a spinning model beside a headline and three feature cards. The 3D model sits still in its window until the visitor drags it.

**Key Characteristics:**
- Four spot inks (millet, ink, leaf, sky) on packet white. Every other tone is a tint mixed from those inks.
- Scale contrast only: a wordmark up to 17rem against 13px utility labels.
- Printed rules (1px, 2px, 3px solid; 2px dashed perforation) carry structure instead of shadows.
- Stamped, outlined, uppercase panel labels that are themselves the section headings.
- One die-cut window, arched at the top, holding the draggable feeder on flat sky.
- Crimped heat-seal edges close the packet: under the packet front and on top of the footer.
- Motion is a small set of printed gestures (the window opens, the page turns, the bird pecks, a ticked step is stamped). Each one means something, and all of them stop under reduced motion.

## Colors

A litho palette of four flat inks on warm packet stock, with tints mixed from the inks and no free greys.

### Primary
- **Millet Yellow** (#f2c230): the packet front ground, the docs index card, the text of the primary button and the ink door title, the brand in the fold strip, the step rail band, the guide test panel, the pressed language cell, the folder rules on the leaf strip, and text selection. It is the colour a visitor remembers.

### Secondary
- **Leaf Green** (#2f6b3f): the doing colour. Step numerals, the step pictograms, the "How it works" stamp, the message sender line, text links on paper, the primary button and ink door hover, done bars on the step rail, the guide "all done" band, the listening ring, focus rings, the range thumb and fill, checkbox accent, the caret, success notices and the "connected" status dot. It also fills the repository strip as a full-bleed band.

### Tertiary
- **Window Sky** (#9cc7e0): reserved for the die-cut window behind the 3D feeder. It appears nowhere else.

### Neutral
- **Ink Navy** (#172235): all text, the fold strip and footer bands, button and door outlines, form strokes, the window frame, the message card border, the current guide tab and current rail bar, and heavy rules. Links on millet are set in ink.
- **Packet White** (#fbf8ef): the page stock behind the packet back, docs, settings and form fields; text on ink and leaf bands.
- **Faded Ink** (#424b5a): ink mixed 78% into paper. Secondary prose, hints, the net-weight line, the arrival text and message time, done step titles in the guide, disabled text.
- **Ink Rule** (#c3c4c3): ink mixed 22% into paper. Hairline table rules, disabled borders, the range track, the disabled range thumb.
- **Pale Millet** (#f9edcc): millet mixed 22% into paper. The contents panel, the guide "Have ready" panel, docs and guide blockquotes, the scrollbar track.
- **Pale Leaf** (#e2e6d8): leaf mixed 12% into paper. Inline code chips in docs and the success notice ground.

### Functional
- **Signal Red** (#b3261e), **Pale Signal Red** (#fbe3df), **Deep Signal Red** (#8c1d16): errors only. Invalid input borders, field error text, the error notice and the "disconnected" status dot. Never decorative.

### Named Rules
**The Four Inks Rule.** Millet, ink, leaf and sky are the only pigments. Any other tone is a `color-mix(in oklab, …)` of those inks into paper or into each other. No neutral greys, no new hues. Signal red is the one exception, and only for errors.

**The Window Sky Rule.** Sky blue belongs to the die-cut window. Use it nowhere else, so the window stays the one place you look through the packet.

**The Ink On Millet Rule.** Leaf is under 4.5:1 on millet. A link or a label set on millet uses ink, never leaf. Leaf links belong on paper.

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
- **Arrival headline** (Bricolage 800, clamp(2.25rem, 5vw, 4rem), -0.03em, max 14ch): the heading beside the message card.
- **Door title** (Bricolage 800, 1.375rem, line-height 1.1): the two doors on the packet front. The door text under it is Figtree 500 0.9375rem.
- **Body** (Figtree 400, 1.0625rem, line-height 1.6): all prose. Docs articles cap at 70ch, step text at 52ch.
- **Body large** (Figtree 400, 1.1875rem, line-height 1.65): the owner guide reading column. Guide titles are Bricolage 800 clamp(2.5rem, 8vw, 4rem), step headings clamp(1.75rem, 5vw, 2.25rem) with a leaf numeral at 1.6em.
- **Packed line** (Bricolage 800, clamp(1.125rem, 2.4vw, 1.5rem), line-height 1.2): the "Packed for the season" tagline in the footer.
- **Label** (Figtree 800, 0.875rem, 0.08em, uppercase): stamped panel labels. The variety line uses 700, 0.8125rem, 0.06em, uppercase.
- **Caption** (Figtree 600, 0.8125rem, 0.02em): the window caption and the net-weight line.

### Named Rules
**The One Giant Rule.** One element per page is enormous, and on the landing page it is the wordmark. Everything else steps down hard to labels and body. Scale contrast does the hierarchy, not colour or weight noise.

**The Bricolage Is Printed Rule.** Headings, the wordmark, numerals, prices, legends, door titles, the rail step count, the footer tagline and the docs index title use Bricolage. Body, buttons, labels, tabs and table cells use Figtree.

**The Large Print Rule.** The owner guide is read on a phone by people who may not see small type well. Its body is 19px (1.1875rem) at line-height 1.65, one instruction per line, and its main buttons are full width at 56px.

## Layout

The page is a stack of full-bleed printed bands: the ink fold strip, the millet packet front (crimped at the bottom), the paper arrival section, the paper packet back, the leaf repository strip and the ink imprint footer (crimped at the top). Inside each band, content sits on a fluid gutter (clamp(1rem, 4vw, 3rem)) and caps at 88rem on the landing page, 76rem in docs, 46rem in the guide and 44rem on sheets.

- **Packet front:** wordmark across the top, then a two-column grid (1.35fr window, 1fr pitch). The pitch stacks promise, price band, the two doors (side by side), an ink GitHub link and the variety line.
- **Arrival:** two columns (1fr text, 26rem message card), one under 960px.
- **Packet back:** two columns (1.5fr instructions, 1fr contents).
- **Repository strip:** four equal columns, two under 960px, one under 560px.
- **Docs:** a 15rem sticky index card beside a 70ch article. The index stops sticking under 960px.
- **Guide:** one 46rem reading column. Three segmented tabs on top, then the title, the intro and the "Have ready" panel, then a millet step rail that sticks to the top of the viewport while the steps scroll under it. Each step starts on a 2px ink rule and keeps 5rem of scroll margin for the rail.
- **Settings:** one 44rem column of fieldsets.

Spacing follows an eight-step scale from 0.25rem to 4.5rem. Band padding uses clamp() between steps 5 to 8, so vertical rhythm tightens on small screens.

Breakpoints: 960px collapses every two-column grid to one (packet front, arrival, packet back, docs) and makes the window square (1 / 1, max 70vh). 560px hides the brand name and the GitHub link in the fold (the bird mark, the links and the language switch stay on one line), stacks the doors and the last-visit block, drops the folders to one column and shrinks step numerals.

## Elevation & Depth

The system is flat. There are no drop shadows anywhere. Depth comes from printing: solid ink bands, tinted panels (Pale Millet) on paper, and rules of 1px, 2px and 3px. The one inset shadow is the window frame (`inset 0 0 0 6px` ink), which draws a printed border inside the die-cut edge rather than a lift.

### Named Rules
**The Flat Litho Rule.** Nothing floats. Separate things with ink rules, tint panels and colour bands. No `box-shadow` for elevation, no blur, no visible gradients. A gradient may appear only as a mask that cuts a crimped edge; it never shows as colour.

**The Perforation Rule.** The fold strip ends in a 2px dashed rule (millet mixed 70% into ink), the line you tear to open the packet. Dashed rules belong to that edge only.

**The Crimp Rule.** A heat-sealed crimp closes the packet at two places only: the bottom of the packet front and the top of the footer. It is a CSS mask of conic-gradient teeth, 14px wide, with half a tooth of extra padding so no content is cut. Do not crimp other bands.

## Shapes

Corners are soft but printed. Panels, doors, the test panel, the "all done" band and the window base use a 14px radius. Fields, notices, code blocks, the message photo and the QR frame use 10px. The guide tabs use 12px and the language switch 8px. Stamps use 6px. Inline code uses 4px. Buttons, range tracks and status dots are fully round. Borders are solid ink at 2px for controls, fieldsets, stamps and the price band. Table hairlines are 1px Ink Rule.

The signature silhouette is the die-cut window: an arch on top (40% / 46% elliptical radii on the top corners) over a 14px-radius base. It is flat sky inside, with no decorative shapes drawn in it.

Two more silhouettes belong to the world. The crimp is a row of 14px square teeth cut into an edge. The message card is a chat bubble: 18px corners with a 4px tail corner at bottom left, tilted -2deg.

## Components

### Buttons
Pill-shaped and inky, like a rubber stamp on card.
- **Shape:** fully round (999px), 48px minimum height, 1.5rem side padding, 2px ink border, Figtree 700 1rem.
- **Ink (primary):** ink fill with millet text. Hover turns leaf with paper text and a leaf border.
- **Line (secondary):** transparent with ink text and border. Hover fills ink with paper text.
- **Quiet:** transparent border, ink text, underlined. Used for sign-out.
- **Press:** moves down 1px. Transitions run 160ms on the ease-out curve.
- **Large:** full width, 56px high, Figtree 700 1.125rem. Used for the main action of a guide step and the test toggle.
- **Disabled:** transparent fill, Ink Rule border, Faded Ink text, not-allowed cursor. No opacity.

### Doors
Two large links on the packet front that sort visitors: "I have a feeder" goes to the guide, "I want to build one" goes to the docs.
- **Shape:** 14px radius, 2px ink border, 1rem by 1.5rem padding. A Bricolage 800 title over a Figtree 500 line of text.
- **Ink door:** ink fill, millet title, paper text. Hover turns the fill and border leaf.
- **Outlined door:** transparent with ink text. Hover fills ink, with a millet title and paper text.
- **Transition:** colour only, 160ms on the ease-out curve. Side by side, stacked under 560px.

### Stamps (panel labels)
- **Style:** outlined box in currentColor, 2px border, 6px radius, Figtree 800 0.875rem, 0.08em tracking, uppercase. The stamp is the panel's real h2.
- **Variants:** ink by default ("Contents"); leaf on the instructions panel ("How it works").

### Cards / Containers
- **Message card (arrival):** a paper chat bubble with a 2px ink border, 18px 18px 18px 4px corners and 0.75rem padding. It holds a leaf sender line with the bird mark, the photo (10px corners), the caption and a small Faded Ink time. It sits tilted at -2deg and straightens on hover in 300ms. A Faded Ink note under it says the picture is a rendered example, not a real photo.
- **Contents panel:** Pale Millet fill, 14px radius, 2rem padding, no border. Holds a ruled table: part names in 500, prices in 700, right-aligned.
- **Docs index card:** solid millet fill, 14px radius, 1.5rem padding, sticky at 1.5rem from the top on wide screens.
- **Fieldset:** 2px ink border, 14px radius, 1.5rem padding, Bricolage 800 legend breaking the top rule.
- **"Have ready" panel (guide):** the last intro paragraph on Pale Millet, 14px radius, 1rem by 1.5rem padding.
- **All-done band (guide):** leaf fill, paper Bricolage 800 1.5rem, 14px radius.
- **Shadow Strategy:** none. See Elevation & Depth.

### Inputs / Fields
- **Style:** 2px ink stroke, 10px radius, paper fill, 46px minimum height, 0.75rem side padding, inherited font.
- **Focus:** the global focus ring (3px solid leaf, 3px offset). On ink and leaf bands the ring turns millet.
- **Error:** Signal Red border on `aria-invalid`, Signal Red field error text at 0.9rem 600.
- **Disabled:** Ink Rule border, paper fill, Faded Ink text, opacity held at 1.
- **Range:** 6px round track in Ink Rule, leaf progress fill (Firefox), 1.25rem leaf thumb with a 2px paper ring. Disabled thumb is Ink Rule.
- **Checkbox:** native, 1.25rem, tinted leaf through `accent-color`.

### Navigation
- **Fold strip:** the packet's top fold. Ink band, millet brand (bird mark plus Bricolage 800 1.125rem name), paper links in Figtree 600 0.95rem (Guide, Build, Settings, GitHub), then the language switch at the end. Hover and current page show a 2px millet underline bar. A dashed millet perforation runs along the bottom edge. Under 560px the brand name and the GitHub link hide.
- **Language switch (FR | EN):** a two-cell toggle with a 2px border (millet mixed 70% into ink), 8px radius, cells 2.5rem wide and 32px high, Figtree 700 0.8125rem, 0.04em. Paper text by default, millet text on hover. The pressed cell is millet with ink text (`aria-pressed`).
- **Guide tabs:** three pages as one segmented strip that always stays on one line. 2px ink border, 12px radius, 2px ink dividers, 48px cells, Figtree 700 0.9375rem. The current page is filled ink with millet text.
- **Docs index:** numbered list on the millet card. The current page gets a thicker underline (0.16em).

### Step Rail (guide signature)
The back of the packet as a rail: the reader always sees which step they are on and what comes next.
- **Band:** a full-bleed millet band that sticks to the top of the viewport. It follows the step on screen (the last section whose top passed 40% of the viewport height).
- **Now:** on the left, "3/8" in Bricolage 800 1.5rem and the step name in Figtree 700, cut with an ellipsis.
- **Bars:** on the right, one 6px round bar per step, 4px apart, inside a 44px-high tap target. Pale ink by default, leaf when done, ink and 1.6× taller for the step on screen.
- **Stamp:** when a step is ticked, its bar is stamped once (280ms, from scale 1.25 and -6deg to rest).
- **Steps below:** each step opens on a 2px ink rule with a leaf numeral. A done step fades its title and numeral to Faded Ink and shows a leaf "done" label with a quiet undo button.

### Test Panel
- **In the guide:** a millet panel, 14px radius, 1.5rem padding. The "last contact" line sits on a 2px ink rule, its value in Bricolage 1.375rem. A large ink button starts the test. While the test runs, the button becomes a line button and a listening ring breathes around a leaf dot.
- **In settings:** inside the Feeder fieldset the same controls are a ruled section, not a second box: a 2px ink top rule, no fill, no radius, 1rem type.

### Step Pictograms
Flat ink pictograms for the four "How it works" steps on the packet back. Each is an inline SVG on a 48px grid, with a 2.5px round stroke and round joins, filled shapes in currentColor and cut-outs in paper. They are set in leaf. No icon fonts and no outside icon packs.

### Footer (imprint)
The packet's sealed back edge. An ink band crimped at the top, with a millet seal line: the 36px bird mark beside the "Packed for the season" tagline in Bricolage 800. Small print sits under a hairline (paper mixed 25% into ink) at 0.875rem in paper mixed 82% into ink: the licence on the left, the self-hosted note on the right. Focus rings on the band are millet.

### Notices and Status
- **Notice:** 10px radius, 0.75rem by 1rem padding, Figtree 600. Success is leaf on Pale Leaf. Error is Deep Signal Red on Pale Signal Red.
- **Status dot:** 0.75rem round dot with a 2px ink ring. Millet while connecting, leaf when connected, Signal Red when disconnected.

### Die-Cut Window (signature)
The arched window on the packet front holds the live GLB feeder on flat sky. A 6px inset ink frame draws its printed edge. The model starts on a front three-quarter view and turns slowly by itself until the visitor grabs it. The visitor drags to turn it (grab and grabbing cursors). Vertical page scroll still works over it on touch. On load the window opens once: a 900ms clip-path reveal from a small rounded inset to full size, on the ease-out curve (cubic-bezier(0.16, 1, 0.3, 1)). Reduced motion shows it open. When WebGL or the model fails, a plain centred note replaces the model inside the same window.

### Motion
Motion is a short list of printed gestures. Each has one meaning and one trigger. All of them use the ease-out curve (cubic-bezier(0.16, 1, 0.3, 1)) unless noted.
- **Window opens:** the die-cut window clip-path reveal on load (900ms).
- **Page turn:** a React view transition (`update="page-turn"`) wraps the main area. It is a short cross-fade only: the old page fades out in 90ms, the new page fades in over 160ms. Nothing moves, so the content never jumps. The fold strip and the footer stay still.
- **Peck:** the bird mark in the fold strip pecks once when the brand is hovered or focused (520ms).
- **Stamp:** a rail bar is stamped when its step is ticked (280ms).
- **Listening ring:** a leaf ring breathes around the status dot (1.6s loop) only while test mode runs. The loop exists in no other state.
- **Message card:** the tilted card straightens on hover (300ms).
- **Reduced motion:** view transitions are off, the listening ring is hidden, and every other animation and transition runs in 1ms.
- **The 3D model turns slowly** (autoRotateSpeed 0.6). It stops for good when the visitor grabs it, and never turns under reduced motion.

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
- **Do** set links and labels on millet in ink. Leaf links go on paper only.
- **Do** keep motion to the named gestures (window opens, page turn, peck, stamp, listening ring, card tilt), give each one a meaning, and turn all of them off under reduced motion.
- **Do** close the packet with a crimp at the bottom of the packet front and the top of the footer only.
- **Do** draw step pictograms as flat inline SVG on a 48px grid with a 2.5px round stroke, in leaf.
- **Do** label a rendered picture as a rendered example, as the arrival note does.

### Don't:
- **Don't** add neutral greys or new hues. Signal red (#b3261e) is for errors only.
- **Don't** use `box-shadow` for elevation, blur, glass or visible gradients. The window's inset frame is the only shadow. Gradients exist only as crimp masks.
- **Don't** speed up the 3D model or animate its parts. It only turns slowly, and stops once grabbed.
- **Don't** draw shapes inside the window. It is flat sky behind the model.
- **Don't** stretch or condense the wordmark with font-stretch. Size it with clamp() only.
- **Don't** use opacity to fade disabled or secondary content.
- **Don't** invent photos, users, testimonials or press. The real 3D model, docs and parts list are the proof.
- **Don't** add a looping animation outside the listening state, or animate anything on a timer.
- **Don't** put a second box inside a fieldset. Inside settings, nested controls get a ruled section.

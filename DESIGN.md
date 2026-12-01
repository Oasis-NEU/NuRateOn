---
name: NURateOn
description: Northeastern's dining halls as a campus guide map, with each hall a lobe of flat land colour on pond-blue water and the menu living inside it.
colors:
  water: "#EAF3FA"
  surface: "#FFFFFF"
  surface-2: "#DDEBF5"
  surface-3: "#CBDFEE"
  ink: "#1E231F"
  ink-muted: "#46504A"
  ink-subtle: "#535D57"
  line: "#D6E4EE"
  line-strong: "#6B7A82"
  card-line: "#2A302B"
  land: "#8ED462"
  coral: "#FF705D"
  lilac: "#D2B0FF"
  sun: "#F5E211"
  pond: "#2BA0FF"
  land-soft: "#DCF3CC"
  coral-soft: "#FFE0DA"
  lilac-soft: "#EFE3FF"
  sun-soft: "#FCF6B8"
  pond-soft: "#D3EAFF"
  on-land: "#17201A"
  on-land-muted: "#2F3A33"
  nu-red: "#D41F35"
  brand-text: "#2C6A0E"
  score-high: "#1C7010"
  score-mid: "#8A5E00"
  score-low: "#C42E1F"
  danger: "#B3261A"
  warn: "#9A4D00"
  series-1: "#1A6FB8"
  night-water: "#0C1820"
  night-surface: "#14232C"
  night-surface-2: "#1C2F3A"
  night-ink: "#EEF3EC"
  night-ink-muted: "#AEBCB4"
  night-card-line: "#71858F"
  night-land: "#84C95A"
  night-coral: "#F7695A"
  night-lilac: "#C4A1F5"
  night-sun: "#EAD80F"
  night-brand-text: "#A5DF7E"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "5rem"
    fontWeight: 760
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 96"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "3rem"
    fontWeight: 760
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage Grotesque Variable, Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  title-small:
    fontFamily: "Bricolage Grotesque Variable, Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: "Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 560
    lineHeight: 1.375
  control:
    fontFamily: "Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 620
    lineHeight: 1.45
  label:
    fontFamily: "Archivo Variable, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  inset: "12px"
  photo: "14px"
  card: "24px"
  capsule: "9999px"
spacing:
  hair: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  section: "40px"
  page: "48px"
components:
  button-primary:
    backgroundColor: "{colors.land}"
    textColor: "{colors.on-land}"
    typography: "{typography.control}"
    rounded: "{rounded.capsule}"
    padding: "0 24px"
    height: "44px"
  button-primary-on-land:
    backgroundColor: "{colors.on-land}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.capsule}"
    padding: "8px 8px 8px 20px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.capsule}"
    padding: "0 24px"
    height: "44px"
  button-ghost:
    textColor: "{colors.ink-muted}"
    typography: "{typography.control}"
    rounded: "{rounded.capsule}"
    padding: "0 24px"
    height: "44px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.capsule}"
    padding: "0 16px"
    height: "44px"
  chip-pressed:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.on-land}"
  status-capsule-open:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.on-land}"
    typography: "{typography.label}"
    rounded: "{rounded.capsule}"
    padding: "0 14px"
    height: "32px"
  status-capsule-soon:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.on-land}"
  status-capsule-closed:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px 20px"
  input-search:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.capsule}"
    height: "48px"
  nav-tab-active:
    backgroundColor: "{colors.land}"
    textColor: "{colors.on-land}"
    rounded: "{rounded.capsule}"
    size: "48px x 32px"
---

# Design System: NURateOn

## Overview

**Creative North Star: "The Campus Guide Map"**

The app is a printed campus guide map you can tap. The page is pond-blue water. Each dining hall is a lobe of flat land colour: Stetson East is green, International Village is coral and 60 Belvidere is lilac. Campus-wide content sits on sun yellow. A hall's lower edge is a wavy coastline where the water bites in, and its menu sits on solid land or on white cards set in the water. Real food photos are cropped into soft blob lobes, and they sit on the coast so they break over it. Controls are capsules. Everything is flat: the depth comes from colour, the ink outline and the photos lifting off the map, not from shadowed panels.

The density suits a phone that is opened in line, so the spacing is generous. One hall leads the page as a full-bleed land band, and the other halls follow as smaller lobe cards. The type has character on purpose: Bricolage Grotesque, set a little condensed and heavy, carries hall names and headings, and Archivo carries everything you read. Light is the default. Dark is a "night map" the visitor can choose, which is remembered and set before first paint. It deepens the water, dims the land slightly and keeps ink text on land.

The rejected categories are the grey app with one accent, the warm cream food app and the superseded dark "Late-Night Table" world. The serif menu and the red "Lineup" poster were also rejected.

**Key Characteristics:**
- Pond-blue water ground with flat land colour, one colour per hall.
- Coastline edges (SVG paths) that morph between halls in 0.4s with one overshoot.
- Food photos cropped into five stable blob lobes, never rectangles, on the map surfaces.
- White cards with a 1.5px ink outline and no shadow.
- Capsules for every control; a round ink arrow chip on primary links.
- Bricolage Grotesque display at weight 760, 96% width and -0.02em tracking over Archivo text.

## Colors

The palette is a children's-map set of flat, saturated land colours on pale water, with near-black ink as the only text colour on land.

### Primary
- **Stetson Meadow Green** (land): the main action colour and Stetson East's land. Used for primary capsules, the active nav disc, a met-goal day in the week strip, a goal-hitting chart bar and the selection highlight. Ink text is used on it, never white.
- **Fern Text Green** (brand-text): green that is dark enough for text. Used for inline links ("All hours", "Open the feed"), the focus ring and caret-adjacent accents on water and white. In the night map it becomes a pale fern green (night-brand-text).

### Secondary
- **Village Coral** (coral): International Village's land, the "opening soon" status capsule and the vote-down pressed state.
- **Belvidere Lilac** (lilac): 60 Belvidere's land.
- **Sun Yellow** (sun): the "open now" status capsule, pressed chips and filters, the dice "pick for me" control and campus-wide content.

### Tertiary
- **Pond Blue** (pond): the chart bar fill and the border of a logged day. It is a fill only. White text on it fails (2.77:1).
- **Soft land tints** (land-soft, coral-soft, lilac-soft, sun-soft, pond-soft): the ground behind pick-tile photos, the camera lobe used when there is no photo, want-to-try lines and notice boxes.
- **Northeastern Red** (nu-red): the logo flame, in both themes. It is never an action colour.

### Neutral
- **Pond Water** (water): the page ground in light mode, and also the material of the translucent header (at 90%, blurred).
- **Paper White** (surface): cards, sheets, the tab bar and secondary capsules.
- **Shallows** (surface-2, surface-3): the search field, segmented-control wells, hover fills and skeletons.
- **Map Ink** (ink): text on water and white. **Ink on Land** (on-land) is a fixed near-black used for text on every land colour in both themes.
- **Ink Muted / Subtle** (ink-muted, ink-subtle): secondary text. Both pass 4.5:1 on water and on white.
- **Card Ink Line** (card-line): the 1.5px outline on cards, chips and the tab bar. **Line** (line) is the hairline between list rows.
- **Score ring tones** (score-high, score-mid, score-low): the ring and number of a score badge. The number is always printed, so the colour never carries the meaning alone.

### Named Rules
**The Ink on Land Rule.** Text on any land, sun or coral fill is on-land (#17201A) in both themes, never white. Every pairing measures 5.6:1 or higher, from night coral up to sun yellow at 12.5:1.

**The One Hall, One Land Rule.** A hall's colour is its identity everywhere: its band, its card, its feed tag and its photo tints. Stetson East is land, International Village is coral, 60 Belvidere is lilac and campus is sun. Don't give a hall another hall's colour, and don't use a land colour for decoration that has nothing to do with its hall.

**The Red Flame Rule.** Northeastern red appears only in the logo flame. Actions are green.

## Typography

**Display Font:** Bricolage Grotesque Variable (falling back to Archivo, then the system UI stack)
**Body Font:** Archivo Variable (with the system UI stack)

**Character:** The heavy, slightly condensed Bricolage Grotesque (optical sizing on, 96% width) makes hall names read like labels on a printed map. Archivo is a sturdy, neutral grotesk for menus, facts and controls. The pairing was amended at the user's request for characterful, vibrant type. Text sizes are in rem on an Apple-style scale (13 / 15 / 17 / 20 / 22 / 32 / 48), so they follow the reader's text-size setting.

### Hierarchy
- **Display** (760, 3.25rem on phones to 5rem, line-height 0.9): the lead hall's name on its land band. On the menu page the hall name is 3rem to 4.25rem.
- **Headline** (760, 2.5rem on phones to 3rem, line-height 0.98): page titles ("Today's menus").
- **Title** (700, 1.75rem, line-height 1): section heads ("The other halls", picks shelf, sheet titles). Station names are 1.5rem and other-hall names on cards are 2rem.
- **Title small** (700, 1.125 to 1.25rem): pick-tile dish names, post dish names, the meal line on a card.
- **Body** (400, 17px, line-height 1.5): reading text, descriptions and post bodies. Reading blocks are capped near 42rem.
- **Body strong** (560, 17px): dish names in rows.
- **Control** (620, 15 to 17px): button and chip labels.
- **Label** (600, 13px): status capsules, hall tags and fact lines ("Cucina · 24 g protein"). Nutrition facts use tabular figures.

### Named Rules
**The Display Is for Names Rule.** Bricolage is used for hall names, page and section titles, dish names in tiles and posts, and big numbers (vote scores). Body text, facts and controls are always Archivo.

## Layout

The content column is centred with a maximum of 72rem (max-w-6xl), with 16px side padding on phones and 24px from the small breakpoint. The lead hall band breaks out of the column to full bleed and holds its content at the same 72rem. Pages open with a headline, then the lead band, then a 2-column grid of the other halls from the 640px breakpoint (1 column on phones). After that comes a feed strip, which is a horizontal snap row on phones and a 2- to 4-column grid on wider screens. Shelves of pick tiles scroll horizontally with snap and bleed to the screen edge on phones.

Spacing steps are 4 / 8 / 12 / 16 / 20 / 24 / 40 / 48px. Cards pad 16 to 20px, sections sit 40px apart and page headers have 32 to 48px below them. Every target is at least 44px: capsules are 44 to 48px tall and tab items are 56px. On phones the tab bar floats, so the footer reserves 112px at its foot.

## Elevation & Depth

The map is flat. The `--shadow` token is `none` in both themes, so cards, sheets and menus show depth through the 1.5px ink outline and the water around them. There is one lift. A food photo that breaks a coastline casts a soft drop shadow under its lobe, as though it were a cutout sticker on the map. Only the functional layer uses translucency: the header is water at 90% with a saturate(180%) blur(20px) material, which turns opaque for people who ask for reduced transparency.

### Shadow Vocabulary
- **Lobe lift, lead** (`filter: drop-shadow(0 10px 16px rgb(0 0 0 / 0.22))`): the lead dish photo crossing the coast of the lead hall band.
- **Lobe lift, card** (`filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.18))`): the dish photo on an other-hall card.

### Named Rules
**The Flat Map Rule.** Surfaces never cast box shadows. If something needs separating, give it the ink outline, a land fill or water around it. The only shadow follows a photo lobe's own silhouette.

## Shapes

There are three shape families, and each has one job:
- **Lobes**: five blob outlines in a 0 to 1 box, applied as SVG clip paths. A dish's name hashes to a lobe, so a dish keeps its shape everywhere.
- **Coastlines**: an SVG path along the lower edge of each hall's land, filled with the colour of the water below. The three halls share one set of path commands, so the coast morphs when the hall changes.
- **Capsules**: fully rounded (9999px) buttons, chips, status pills, hall tags, the search field and the tab bar.

Cards and the hall land on wide screens use generous rounding (24px). Sheets use 24px top corners on phones and all four corners when centred. Post photos inside cards use 14px. Small inset controls such as steppers and menu items use 12px.

## Components

### Buttons
Buttons are friendly and tactile: capsules that press in.
- **Shape:** a capsule (9999px), at least 44px tall (48px for large).
- **Primary:** land green with on-land text, at weight 620 and 24px side padding.
- **Primary on a hall's own land:** an on-land ink capsule with white text, so it doesn't vanish into green. Its arrow chip turns white with ink.
- **Arrow chip:** primary links that go somewhere ("Dinner menu") end in a round 32px chip. It is ink with a white arrow on light capsules and white with an ink arrow on ink capsules. The capsule keeps 8px of right padding so the chip sits in the end of the capsule.
- **Secondary:** white with a 1.5px card-line outline and ink text. On land it is white with an on-land outline.
- **Ghost / Danger:** ghost is muted ink text with a shallows hover. Danger is white with a 1.5px outline in danger red.
- **States:** hover brightens fills by 5 to 10%, press scales to 0.97 over 200ms on the Apple ease, and disabled drops to 50% opacity. The 2px focus ring in brand-text green, offset 2px, is never removed.

### Chips
- **Style:** a white capsule with a 1.5px outline at 40% ink (30% on composer hall choices), 44px tall, label at 600.
- **State:** pressed chips fill sun yellow with a full ink outline and on-land text, and they set `aria-pressed`. Hall-choice chips press to their hall's land colour instead.

### Status capsule (signature)
A 32px capsule that says a hall's state in words: sun yellow means open ("Open until 10 PM"), coral means opening soon, and white with an ink outline means closed. It sits above the hall's name on its land.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** paper white, set in the water.
- **Shadow Strategy:** none (see The Flat Map Rule).
- **Border:** 1.5px card-line ink.
- **Internal Padding:** 16 to 20px. List rows inside a card are split by hairline `line` dividers.
- **Hall card:** a card whose top is the hall's land with a coastline into the white. The dish photo hangs over the coast, and the actions sit at the card's foot.

### Dish row and pick tile
- **Row:** at least 56px tall, with a 56px lobe photo, the dish name in body strong, a 13px fact line, then a score ring or calories and a chevron.
- **Pick tile:** a 15.5rem card with a 144px band of the hall's soft tint holding a large lobe photo, the dish name in title small, and facts at the foot. When the dice lands on a tile, it lifts by 4px, scales to 1.03 and gets a 4px sun ring, using the map ease.

### Imagery
Imagery follows a strict precedence. A student's photo of the dish always wins. Next comes a CC0 or public-domain stock photo, but only when `foodPhotos.js` matches the dish name exactly ("Pepperoni Pizza" gets the photo and "Cheese Pizza" does not). Stock photos are labelled "Photo for illustration" wherever they could pass for the hall's own plate. Otherwise the slot is a plain lobe of the hall's soft tint with a faint camera that invites the first student photo. A wrong plate is worse than no plate.

### Score badge
A ring tinted by score (high 6.8 and up, mid 3.4 and up, low below that) with the number at weight 700 in tabular figures. It comes in 40, 48 and 112px sizes, and a perfect 10.0 steps its text down.

### Inputs / Fields
- **Style:** a shallows (surface-2) fill with no border. The search field is a 48px capsule and the composer textarea uses 12px corners. Placeholders use ink-subtle.
- **Focus:** a 2px brand-text outline.

### Navigation
- **Header:** sticky water material, 64px tall, with the logo (ink bowl and red flame, the "NURateOn" wordmark in Bricolage 760), then nav capsules from 768px, then the theme toggle and account menu. The active nav capsule is land green with on-land text at 600. Inactive capsules are muted ink at 500 with a shallows hover.
- **Phone tab bar:** a floating white capsule with an ink outline and five items, 56px tall. The active item's icon sits in a land-green disc (48 by 32px) that scales from 0.9 to 1 on the map ease.

### Sheets
Dialogs are bottom sheets on phones and centred panels from 640px. They are paper white with an ink outline and 24px corners, have a grabber on phones and a title in Bricolage at 1.75rem. They rise in 420ms on the gentle spring over a scrim at 45% (60% at night).

### Feed post
A white outlined card. It opens with a hall tag (a capsule in the hall's land colour), then "A student" and the time, the dish in title small, the text in body and an optional 4:3 photo with 14px corners. A vote column sits on the right: 44px round buttons around the score in Bricolage 760. A pressed vote-up fills land green and a pressed vote-down fills coral.

### Motion
- **Map ease** (cubic-bezier(0.34, 1.4, 0.64, 1), 400ms): the world's single overshoot. It drives the coastline morph, the active tab disc, vote presses, week-strip days and the lit pick tile. The detector's bounce-easing advisory on it is intentional.
- **Apple ease** (cubic-bezier(0.25, 0.1, 0.25, 1)): colour changes, button presses at 200ms, and page and content fades at 220 to 400ms.
- **Springs:** a gentle spring for sheets and steps, and a lively spring used only for a ranking's score landing.
- **Confetti:** a one-shot burst under 2 seconds in the five land colours. It never blocks taps and is skipped for reduced motion. Reduced motion turns all animation off.

## Do's and Don'ts

### Do:
- **Do** put on-land ink (#17201A) on every land, coral, lilac and sun fill, in both themes.
- **Do** give each hall its own land colour on every surface that names it.
- **Do** crop food photos into lobes and let the lead photo break the hall's coastline.
- **Do** use the 1.5px ink outline and water for separation, and keep `--shadow` at none.
- **Do** make every control a capsule at least 44px tall. Use a land-green primary on white or water, and an ink primary on the hall's own land.
- **Do** say status in words inside the status capsule. Colour backs up the words.
- **Do** reserve the map ease's overshoot (400ms) for map gestures: coast, tab disc, votes and the lit tile.
- **Do** show stock food photos only on a strict name match, label them for illustration, and let a student photo replace them.

### Don't:
- **Don't** put white text on land green, coral, lilac, sun or pond.
- **Don't** use Northeastern red for actions, links or status. It belongs to the logo flame.
- **Don't** put box shadows on cards, sheets or menus. The only shadow is the drop shadow that follows a photo lobe.
- **Don't** show a loosely matched stock photo. Use the camera lobe instead.
- **Don't** set body text, facts or controls in Bricolage Grotesque.
- **Don't** bring back the grey-plus-one-accent look, the warm cream look or the dark "Late-Night Table" look.

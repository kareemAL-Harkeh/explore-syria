# Language support (Arabic / English)

## Implementation

- `src/frontend/client/src/lib/LanguageContext.tsx` provides the language state, translation dictionary, persistence, and `document.documentElement.lang/dir` updates.
- `src/frontend/client/src/App.tsx` wraps the application in `LanguageProvider`.
- `src/frontend/client/src/components/Navbar.tsx` exposes the AR/EN switch in desktop navigation and the mobile drawer.
- `src/frontend/client/src/components/Footer.tsx` localizes the footer and follows the active direction.
- The homepage, About page, Places page, Posts page, Login, and Register pages use the shared translation function.
- Public region/city/place detail views and the places map select English or Arabic names when both are available.
- `src/frontend/client/src/index.css` selects a system sans-serif stack for English and keeps the existing Arabic font stack for Arabic.

## Persistence and direction

The selected language is stored under `explore-syria-language` in local storage. Arabic is the default. Switching language updates the root HTML `lang` and `dir` attributes, so pages without their own direction override inherit the correct writing direction.

## Content coverage notes

The UI dictionary covers the primary navigation and the main visitor flows listed above. Some admin forms, secondary components, map labels, and editorial content returned by the API may still be Arabic. API content is not automatically translated: English text should be supplied as English fields/content by the CMS or added to the translation dictionary where appropriate. This avoids silently machine-translating user-generated or editorial material.

## Validation

The modified TSX files were syntax-transpiled with the globally available TypeScript compiler. A full frontend type-check/build could not be completed in this environment because the uploaded archive did not include installed dependencies and dependency installation did not complete.

---

## Update: complete Arabic / English support

How the two languages work now:

- **UI text**: `useLanguage()` gives `t("key")` (dictionary in `LanguageContext.tsx`) and
  `tr("عربي", "English")` for inline strings. Every page, component and the admin panel use them.
- **Names**: records keep `name` (English) + `nameArabic`. `lib/localize.ts` picks the right one
  (`regionName`, `cityName`, `placeName`, `pairName`) and fixes a few English display names
  (e.g. Bosra, Al-Hasakah, Raqqa, Sayyidah Zaynab).
- **Descriptions**: the database stores English descriptions. Arabic descriptions (and complete
  region texts/highlights) live in `data/geoContent.ts`, keyed by record id. Records added later
  from the admin panel fall back to the text typed in the database.
- **Home content (hero stories, seasonal picks)**: English versions are dictionary entries keyed by
  the seeded Arabic text. Edited/new items show the text entered in the admin panel in both languages.
- **Server messages**: `lib/serverMessages.ts` translates the API's Arabic validation/status
  messages when the UI is English.
- **Layout**: direction flips with the language; use logical classes (`ms-`, `me-`, `start-`, `end-`,
  `text-start`) and `rtl:` / `ltr:` variants for icons.
- **Scroll**: the hero (`ScrollytellingSection`) pins at scroll 0 just under the 4rem header, uses
  `100svh`, and `ScrollToTop` disables browser scroll restoration.

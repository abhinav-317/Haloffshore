# HAL Offshore — Contact & International Presence

This README documents the two implemented areas in scope for this project:

- Contact Us: `/contact`
- International Presence: `/about/international-presence`

The pages are built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons, and React Router.

## Contact Us page

Route: `/contact`

The Contact Us page gives visitors multiple ways to reach HAL Offshore and includes a validated enquiry form.

### Features

- Displays the registered office, phone number, email address, and business hours.
- Provides a responsive contact form with fields for name, company, email, phone, subject, and message.
- Includes subject options for Offshore EPC, Onshore EPC, Marine Services, O&M Services, Careers, and Other.
- Shows loading, success, and error states after form submission.
- Includes client-side required-field validation and phone-number character filtering.
- Uses a hidden honeypot field to reject simple bot submissions.
- Supports RTL layout when Arabic is selected.
- Includes SEO metadata and a responsive dotted world map with location markers for KSA, UAE, and India.

### Implementation

- Page component: `src/pages/ContactPage.tsx`
- Page styles: `src/pages/ContactPage.css`
- API handler: `api/contact.ts`
- Route registration: `src/App.tsx`
- SEO configuration: `src/config/site.ts`

The form sends a `POST` request to `/api/contact` as JSON. The API validates the payload, escapes user-provided values for email HTML, and sends the enquiry through Resend.

Required API configuration:

```env
RESEND_API_KEY=your_resend_api_key
CONTACT_TO_EMAIL=recipient@example.com
CONTACT_FROM_EMAIL=HAL Offshore <noreply@haloffshore.in>
```

`CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` can be omitted to use the server defaults. Never commit a real `.env` file or API key.

## International Presence page

Route: `/about/international-presence`

The International Presence page presents HAL Group’s regional offices and provides location-specific company and contact information.

### Features

- Shows an animated, responsive world map with pins for Saudi Arabia and the UAE.
- Presents separate office cards for:
  - HAL Energy LLC — Al Khobar, Kingdom of Saudi Arabia
  - HAL Contracting LLC — Abu Dhabi, United Arab Emirates
- Displays registration, licensing, certification, vendor, and establishment details for each office.
- Shows office addresses, contact persons, telephone links, and email links.
- Includes leadership profiles below the office information.
- Uses scroll-based entrance animations with Framer Motion.
- Supports English, Hindi, and Arabic content through the project’s language context and translation files.
- Supports RTL layout for Arabic.
- Includes SEO metadata and a CTA linking visitors to the Contact Us page.

### Implementation

- Page component: `src/pages/InternationalPresencePage.tsx`
- Legacy/static office page: `src/pages/InternationalOfficesPage.tsx`
- Legacy/static office styles: `src/pages/InternationalOfficesPage.css`
- Translation content: `src/data/i18n-en.json`, `src/data/i18n-hi.json`, `src/data/i18n-ar.json`
- Map data: `src/data/ne_110m_land.geojson`
- Route registration: `src/App.tsx`
- SEO configuration: `src/config/site.ts`

The active route uses `InternationalPresencePage.tsx`; `/about/international-offices` redirects to `/about/international-presence` in `src/App.tsx`.

## Local development

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run build
npm run lint
npm run test:run
```

## Resume-ready project bullets

- Developed responsive React and TypeScript pages for HAL Offshore’s Contact Us and International Presence workflows using Vite, Tailwind CSS, and React Router.
- Built a validated contact enquiry flow with required-field validation, honeypot bot protection, API error handling, and Resend email integration.
- Implemented an interactive international office experience with responsive world-map visualizations, animated location markers, office details, and direct phone/email actions.
- Added multilingual and RTL support for English, Hindi, and Arabic, along with route-specific SEO metadata and accessible navigation patterns.

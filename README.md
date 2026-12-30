# ProbashBondhu · প্রবাসবন্ধু

**Know Before You Go.**  
বিদেশ যাওয়ার আগে, চুক্তি বুঝে নিন।

ProbashBondhu helps Bangladeshi migrant workers read overseas employment contracts, compare recruitment promises, estimate what they could save and export evidence for a follow-up conversation. Built for SEU CS SPARK 2026, Domain A and SDG target 8.8.

## Run locally

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Bangla-first interface, manual entry, financial calculator and synthetic samples work with no environment variables. The application has no database or sign-in.

### Enable live extraction

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local`. Set `GEMINI_API_KEY` on the server.
3. Optionally set `GEMINI_MODEL`. The default is [`gemini-3.5-flash-lite`](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite). The selected model must support PDF and image input with structured JSON output.
4. Restart Next.js. On the analyzer page, choose **Use for AI** on a sample, consent, then choose **Extract terms**. Check the returned values and supporting quotes against the source independently.

Review [Gemini API terms](https://ai.google.dev/gemini-api/terms) and [document-processing guidance](https://ai.google.dev/gemini-api/docs/document-processing) before processing documents. For the hackathon demo, use the included synthetic files.

## Architecture

| Location | Responsibility |
| --- | --- |
| `src/app` | Next.js pages, production headers, bilingual public docs and the upload endpoint |
| `src/components` | Responsive workflow, language preference, charts and in-memory analysis state |
| `src/lib/contract.ts` | Fields, Zod response schema, synthetic samples and normalized units |
| `src/lib/gemini.ts`, `src/lib/upload.ts` | Provider interface, Gemini REST adapter, MIME and size checks |
| `src/lib/compare.ts`, `src/lib/finance.ts` | Deterministic comparison, risk rules and cash-flow calculations |
| `src/lib/pdf.ts`, `src/app/report` | Report preview, print and browser-shaped downloadable PDF |
| `public/samples` | Three original PDF samples, including the Arabic Rahim contract |
| `tests` | Domain tests, Playwright production workflows and sample PDF generation |

`POST /api/analyze` accepts multipart fields `contract` (PDF, JPG or PNG, up to 4 MiB) and `consent=true`. The route bounds the request body while reading, checks the declared MIME type against file signatures and sends bytes to Gemini through a server-only adapter. It returns validated contract fields with literal clauses, page references, bilingual explanations and confidence status. Missing terms remain empty. Users confirm uncertain values in the review step before comparing.

Monthly pay uses 52 weeks per year for weekly pay and divides annual pay by 12. Cross-currency comparisons require explicit BDT rates. A zero-interest loan splits principal evenly over the repayment period. Projected net benefit deducts the initial migration costs and full loan interest once. Principal funds part of the initial expense, and installment payments affect available monthly cash. Recovery uses constant income and costs and includes full loan interest. Display rates in samples are illustrative.

## Testing

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright starts the built app on port 3147 with Gemini disabled for repeatable fallback tests. Set `PB_CHROMIUM_EXECUTABLE` to use an installed Chromium binary. Regenerate the three sample PDFs with `npm run samples` after installing Chromium. The sample generator uses FreeSerif for Arabic shaping and plain system fonts as fallback.

## Deploy to Vercel

1. Push this project to a repository and import it with the **Next.js** preset. If the repo contains several projects, set the root to this package directory.
2. Use `npm ci` for a reproducible install and the default Next.js build command. Select a supported Node.js version at or above 22.
3. Set `GEMINI_API_KEY` for the intended environments and set `GEMINI_MODEL` if needed.
4. Deploy and smoke-test the Bangla sample and a real Gemini request using the included Arabic PDF. The API consumes upload bodies up to approximately 4 MiB including small multipart overhead and uses a 40-second provider timeout.
5. Before wider public use, configure a shared rate limit or platform firewall and Gemini quota alerts. The current in-memory limiter is per server instance.

## Three-minute demo

| Time | Show |
| --- | --- |
| 0:00–0:25 | Open the homepage in Bangla. Select the sample CTA, then Rahim’s sample. If Gemini is configured, use the Arabic file through the upload route to show live extraction. |
| 0:25–0:55 | Review the written 1,200 SAR monthly salary, 12-hour workday and free housing. Expand an Arabic source clause. |
| 0:55–1:30 | Load or enter the promises. Compare the promised 2,000 SAR, eight-hour shift, free food and electrician role. Point out the 800 SAR monthly salary gap and the missing meal clause. |
| 1:30–2:20 | Open the linked calculator, check the illustrative exchange rate and the ৳550,000 initial investment. Apply the estimate to the analysis. |
| 2:20–3:00 | Preview and download the Bangla report. Show one recommended recruiter question and the official help center links. |

## Privacy and limitations

- Documents are processed in memory by the application, and the original is sent to Gemini only after consent. Google applies its own terms and data-handling policies. Never use contracts with real personal data in the public demo.
- The analysis is cleared by reload, tab closure or the clear button. Language persists in browser storage. Exported files stay where the user saves them.
- Model quotes and normalized values still require manual verification. Different wording for duties or benefits can need human interpretation. The assessment supports decisions and does not determine legality or fraud.
- The browser shapes Bangla and Arabic in the download using rendered pages. Print uses the HTML preview for selectable text. Device file sharing and speech support vary. Exchange rates are manually entered.
- The app has no government data integration. The help center links to official resources. The public project documentation is available at `/docs`.

## Attributions

- Runtime dependencies are Next.js, React, React DOM, Tailwind CSS and its PostCSS plugin, Motion, Recharts, Lucide React, Zod, jsPDF, Radix Slot, clsx and tailwind-merge. The Button follows the shadcn/ui composition pattern. The lockfile lists transitive dependencies.
- Fonts are Inter Variable, Hind Siliguri and Noto Sans Arabic, distributed through Fontsource. Sample generation also uses GNU FreeSerif and available system fonts.
- Development tooling includes TypeScript, TypeScript declaration packages, ESLint with eslint-config-next, tsx, Playwright and Chromium.
- Google Gemini Developer API powers live extraction. No third-party datasets, official API integrations, existing application source or external illustration assets were included.
- The requester supplied the project brief, target audience, product requirements and fictional Rahim scenario. OpenAI Codex generated the implementation, original SVG, translated copy, synthetic PDF text and tests. Labels in the app identify preset sample mode. Team review and submission remain separate.

Official resources include the [ministry helpline](https://probashi.gov.bd/pages/static-pages/694032d735ce18e1c056340d), the [Overseas Employment Platform agency directory](https://www.oep.gov.bd/agencies), the [Government Grievance Redress System](https://grs.gov.bd/) and the [ministry labour wing directory](https://probashi.gov.bd/pages/static-pages/694032df35ce18e1c0563b95).

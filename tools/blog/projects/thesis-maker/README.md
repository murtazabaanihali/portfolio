# Thesis Maker

- **Overview:** Murtaza Baanihali’s AI research, statistical analysis, and document generation platform for medical postgraduates (MD, MS, MDS, DNB, DM, MCh, DrNB, and Diploma). A guided wizard turns a study topic, degree, institution, supervisor details, and optional dataset or clinical case into a university-formatted thesis, research synopsis, or presentation.
- **Public links:** [Product and sample downloads](https://thesis.dhem.io/) · [Portfolio case study](https://dhem.io/projects/thesis-maker)

## Shipped features

- **Three document flows:**
    - **Thesis** (30–150 pages, default 60): full chapter-by-chapter dissertation with PubMed literature synthesis, dataset analysis, publication figures, structured tables, and mandatory front matter.
    - **Synopsis** (15–40 pages, default 20): forward-looking research protocol with study design, statistical analysis plan, and Institutional Ethics Committee (IEC) proforma; no dataset required.
    - **Presentation** (20–60 slides, default 30): editable PowerPoint (`.pptx`) and matching PDF decks for medical topics or de-identified clinical cases, with selectable diagram density (`balanced`, `diagram-led`, `text-led`) and direct-to-R2 case document uploads (JPG, PNG, WebP, or PDF).
- **Literature & citations:** Searches PubMed for peer-reviewed biomedical literature (with Crossref and Semantic Scholar fallbacks), grounds claims in retrieved studies, and formats numbered Vancouver-style citations.
- **University formatting:** Supports major Indian medical institutions (e.g. RGUHS, MUHS, AIIMS) with searchable university profiles controlling structure, certificates, declarations, and IEC proformas, plus a generic academic format fallback.
- **Dataset analysis:** Accepts de-identified CSV/XLSX datasets (up to 25 MB, 500 rows, 80 columns) to compute descriptive and inferential statistics (p-values, Chi-square, t-tests, ANOVA, regression) and generate publication-grade charts (bar charts, box plots, ROC curves) and tables inside the results chapter. An optional synthetic-dataset mode exists for exploration/education and is explicitly labeled as not real patient evidence.
- **Live generation & exports:** Background pipeline phases (`planning → researching → generating → verifying → rendering → completed`) stream live progress via SSE. Outputs download as editable `.docx` / `.pptx` alongside a matching PDF. The landing page includes free thesis, synopsis, and presentation samples.
- **Pricing & signup offer:** Pay-as-you-go one-time credits via Razorpay (`₹1,000` per credit base rate; Thesis = `3` credits, Synopsis = `0.5`, Presentation = `0.5`, with Starter/Plus/Pro packs and automatic refunds for up to 2 failed attempts per document). As of `def034c`, new signups receive `0.5` free credits—enough for one synopsis or presentation. Recheck live pricing/offer status before publishing.

## Stack and decisions

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui, Zustand, SWR, and Logto auth, deployed as Cloudflare Workers Static Assets (`wrangler.jsonc`). Uses strict CSP headers in `public/_headers` and privacy-sanitized, idle-loaded self-hosted Umami analytics in production.
- **Backend & worker:** Bun/Express API (`first-server`) enqueues BullMQ jobs and relays progress over SSE. A separate worker (`thesis-worker`) runs research, Python statistical analysis, Matplotlib charting, and document rendering, with PostgreSQL for job state and Cloudflare R2 for artifacts and staged presentation case uploads (private prefix, lifecycle expiration, short-lived signed GETs).
- **Document & AI pipeline:** OpenRouter handles model calls; Python executes statistical analysis and charts. The worker builds a canonical DOCX, updates its fields in LibreOffice, and exports the PDF from that same file so editable and submission copies stay in sync.

## Article angles

- Keeping a research pipeline reproducible by separating model-authored specifications from seeded Python sampling and statistical computation.
- Using one canonical editable document (DOCX/PPTX) as the source for both user edits and LibreOffice-rendered PDF exports.
- Handling clinical case uploads safely with direct-to-R2 presigned PUTs, private prefixes, lifecycle cleanup, and short-lived signed GETs for model extraction.
- Designing a multi-flow medical SaaS wizard (thesis, synopsis, presentation) with university profile search and real-time SSE job tracking.

## Sources

- Live site metadata: [thesis.dhem.io](https://thesis.dhem.io/) and [portfolio case study](https://dhem.io/projects/thesis-maker).
- Local frontend repo: `apps/frontend/thesis-maker` at commit `def034c` (README, `src/constants/{credits,landing,seo,thesis}.ts`).
- Prior backend/worker references: `servers/first-server/src/apps/thesis` (`8e99011`) and `servers/micro-services/thesis-worker` (`71f0c76`).

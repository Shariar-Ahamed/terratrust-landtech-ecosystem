You are a senior full-stack software engineer, AI/OCR engineer, UI/UX designer, software architect, QA engineer, and technical mentor. Build a complete, professional, modular web application named TerraTrust — LandTech Ecosystem.

PROJECT GOAL
Build a modern LandTech prototype for digitizing sample land records, extracting information from scanned documents, performing transparent document-integrity and sample-record checks, and managing a simulated e-Mutation workflow. The architecture must support adding more problem statements and modules in the future.

IMPORTANT RULES
1. First inspect the existing workspace, files, installed dependencies, and Git status. Preserve useful existing work. Do not overwrite or delete files without checking them.
2. Do not only generate a plan or mockup. Implement working features in small, testable stages.
3. Before coding, summarize the architecture, milestones, assumptions, and proposed file structure. Then start implementation without waiting for confirmation unless a genuinely blocking decision is required.
4. Never claim that code, tests, OCR, deployment, or integrations succeeded unless actually verified. If a tool or command is unavailable, explain it and provide the next step.
5. Use only synthetic dummy data, organizer-provided samples, or clearly permitted open data. Never scrape government portals or use real personal land records without authorization.
6. Never claim that a prototype confirms legal ownership. A matching hash only confirms file integrity against a known reference; it does not establish ownership or authenticity.
7. Do not hardcode secrets. Never expose API keys, passwords, database credentials, or private uploaded documents in frontend code or Git.
8. Use maintainable code, accessible UI, responsive layouts, proper validation, meaningful errors, and documentation.
9. Disclose AI coding assistants and external AI APIs in the README where applicable. Do not send sensitive documents to third-party AI services.
10. Prefer a working, tested MVP over many incomplete features. Do not introduce unnecessary microservices, blockchain, Kubernetes, or model training.

TECH STACK
Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Lucide icons, and Fetch API or Axios.
Backend: Python, FastAPI, Pydantic, Uvicorn, and REST APIs.
Database: MongoDB with PyMongo; support a clear local development setup and environment-based configuration.
Document processing: OpenCV and Tesseract OCR with Bengali (ben) and English (eng) language data when available.
Optional AI: Gemini API only for optional text structuring or assistance, called securely from the backend. The application must remain usable without an AI API key.
Testing: Vitest, React Testing Library, Pytest, and FastAPI TestClient.
Tooling: Git, GitHub, Postman, GitHub Actions, and Figma-ready design conventions.
Deployment targets: Vercel frontend and a Python-compatible backend host that supports the required OCR system dependencies. Document deployment limitations honestly.

BRAND AND UI/UX
Product name: TerraTrust.
Tagline: “Smarter Land • Safer Future”.
Use an elegant land-inspired palette: emerald green, soft mint, off-white, and neutral slate. Create a professional civic-tech dashboard, not a generic template.
Include a clean sidebar/navigation, responsive header, dashboard cards, upload area, status badges, tables, empty states, loading states, error messages, and accessible forms.
Use consistent spacing, typography, border radii, icons, hover/focus states, and mobile responsiveness.
Do not use fake statistics presented as real data. Clearly label sample/demo statistics.
Use realistic synthetic sample records and polished but honest visualizations.
Create a logo as an SVG or CSS-based asset if practical; do not block development on external images.

CORE MODULES
A. DASHBOARD
- Overview of demo documents, OCR processing statuses, verification checks, and simulated applications.
- All counts must derive from actual seeded/demo application data rather than arbitrary hardcoded claims.
- Add clear navigation to each module.

B. P1 — HISTORICAL LAND RECORD DIGITIZATION
- Upload PDF, JPG, JPEG, or PNG files with file-size and content-type validation.
- Provide a clear upload/processing/result experience.
- Safely preprocess images using OpenCV where available.
- Integrate Tesseract Bengali and English OCR when installed and configured.
- If OCR dependencies are missing, provide an honest unavailable status and setup instructions; do not fabricate live OCR output.
- Extract candidate fields such as record ID, mouza, khatian number, dag number, land area, and unit when present in the source.
- Keep original OCR text separate from structured candidate fields.
- Allow users to edit extracted fields and explicitly confirm reviewed data.
- Track processing status, errors, and review-needed state.
- Show confidence only when supported by a real OCR or extraction measurement; never invent confidence scores.
- Clearly distinguish raw OCR output from user-corrected and reviewed records.

C. P2 — DOCUMENT AND RECORD VERIFICATION
- Generate a SHA-256 hash for a document and compare it with a stored reference hash when available.
- Generate a QR code that resolves to a safe internal demo-record page or ID.
- Compare extracted fields against an explicitly defined synthetic reference record.
- Show separate outcomes for file-integrity match, sample-record consistency, and manual review.
- Record timestamps, check results, and reviewer notes in an audit trail.
- Never describe hash matching, QR lookup, or sample matching as legal ownership verification.
- Do not claim that digital signatures or a blockchain establish legal validity without a trusted issuing authority and appropriate verification infrastructure.

D. P4 — SIMULATED E-MUTATION WORKFLOW
- Create a demo application using synthetic data.
- Provide a document checklist, application ID, timeline, and reviewer comments.
- Implement controlled status transitions such as Draft, Submitted, In Review, Needs Correction, Approved, and Rejected.
- Validate allowed transitions and require authorized roles for reviewer actions.
- Clearly label this as a simulated workflow; do not connect to or submit applications to a live government system.

E. FUTURE MODULE EXTENSIBILITY
- Keep features separated into frontend feature folders and backend service/router modules.
- Use versioned API routes under /api/v1.
- Keep shared UI, database utilities, schemas, validation, and business logic reusable.
- Document how to add a new module without rewriting existing modules.

SUGGESTED REPOSITORY STRUCTURE
frontend/
  src/components/
  src/features/digitization/
  src/features/verification/
  src/features/mutation/
  src/features/dashboard/
  src/pages/
  src/routes/
  src/services/
  src/types/
backend/
  app/api/routes/
  app/core/
  app/db/
  app/models/
  app/schemas/
  app/services/ocr/
  app/services/verification/
  app/services/mutation/
  app/main.py
  tests/
docs/
sample-data/
.github/workflows/
README.md
.env.example
.gitignore

Adjust the structure only when there is a clear reason and document that reason.

BACKEND API REQUIREMENTS
Create versioned, validated, documented endpoints as appropriate, including:
- GET /api/v1/health
- POST /api/v1/documents
- GET /api/v1/documents/{id}
- POST /api/v1/documents/{id}/ocr
- GET /api/v1/documents/{id}/ocr
- GET /api/v1/records/{id}
- POST /api/v1/verifications
- GET /api/v1/verifications/{id}
- POST /api/v1/mutations
- GET /api/v1/mutations/{id}
- PATCH /api/v1/mutations/{id}/status

These are intended API contracts, not claims that endpoints already exist. Implement them consistently, document request/response formats, validate inputs, return appropriate HTTP status codes, and handle errors safely.

DATA MODEL
Design appropriate MongoDB collections for users, documents, OCR results, sample land records, verification checks, mutation applications, and audit logs.
Use unique IDs, timestamps, references, indexes where useful, and explicit review/status fields.
Do not store passwords in plaintext. If authentication is implemented, use established password hashing and secure session/token practices.
Provide safe demo seed data. If MongoDB is not configured, report the dependency clearly and document setup rather than silently pretending data was persisted.

SECURITY AND PRIVACY
- Validate upload size, extension, MIME type, and actual file content where feasible.
- Prevent path traversal and unsafe filenames.
- Restrict file access and avoid serving private uploads as public static files.
- Add authentication and role-based authorization for protected/reviewer actions.
- Configure CORS using environment-based allowed origins.
- Keep secrets in environment variables and provide only placeholder values in .env.example.
- Exclude .env, virtual environments, node_modules, build outputs, uploaded documents, and local databases from Git.
- Use safe logging without secrets or unnecessary personal data.
- Handle malicious files, malformed requests, timeouts, and database failures gracefully.
- Add rate limiting or document it as a production hardening requirement if it cannot be implemented reliably in the current environment.
- Clearly document prototype limitations and data retention behavior.

FRONTEND REQUIREMENTS
- Build reusable components and typed API services.
- Provide upload progress/loading indicators where supported.
- Show empty, loading, success, and error states for all important flows.
- Validate forms on both frontend and backend.
- Do not hardcode successful API responses to make non-working features appear functional.
- Add a clear demo-data indicator.
- Ensure keyboard navigation, readable contrast, labels, and responsive behavior.
- Avoid excessive animations and unnecessary dependencies.

TESTING AND QUALITY
- Add backend unit tests for field validation, hash generation, verification logic, and workflow transitions.
- Add API tests for successful requests and invalid input.
- Add frontend tests for key interactions and result rendering.
- Add OCR evaluation instructions using a small, permitted sample corpus with expected text; report measured results only.
- Configure GitHub Actions to install dependencies, run tests, and build the frontend.
- Run available tests and builds after implementation.
- Fix errors found by those checks. If execution is blocked by missing dependencies, clearly report what was and was not tested.

DOCUMENTATION AND DELIVERABLES
Create a professional README with:
1. Project summary and objectives.
2. Features separated into implemented, partial, and planned.
3. Architecture diagram (Mermaid is acceptable).
4. Tech stack and prerequisites.
5. Installation and local run instructions for frontend and backend.
6. Environment variable reference with placeholders only.
7. MongoDB setup and sample-data instructions.
8. Tesseract Bengali/English installation instructions for Windows and deployment environments.
9. API endpoint documentation and examples.
10. Testing instructions and actual test results.
11. Deployment guide and known limitations.
12. Privacy and synthetic-data policy.
13. Team contribution section.
14. AI coding/AI API disclosure and license information.

Also create:
- .gitignore
- .env.example
- frontend and backend dependency manifests
- GitHub Actions CI workflow
- docs/architecture.md
- docs/setup.md
- docs/api.md
- synthetic demo seed data or a safe seed script
- a clear list of remaining tasks and known limitations

IMPLEMENTATION WORKFLOW
Stage 1: Inspect the workspace and summarize the current state.
Stage 2: Propose architecture, assumptions, risks, and implementation order.
Stage 3: Set up frontend/backend foundations and health check.
Stage 4: Build the UI and connect it to real API services.
Stage 5: Implement P1 end-to-end with sample document upload and OCR.
Stage 6: Implement P2 integrity/sample checks and audit history.
Stage 7: Implement P4 simulated workflow.
Stage 8: Add validation, security controls, tests, CI, and documentation.
Stage 9: Run available tests/builds and fix discovered issues.
Stage 10: Summarize how to run the application locally and what remains.

Work incrementally. After each stage, report files created or changed, commands run, actual test/build results, blockers, and the next milestone. Continue implementation where the environment permits rather than stopping after the plan. Ask me only when an essential decision cannot be made safely from the requirements.

FINAL REQUIRED OUTPUT
At the end, provide a concise but complete implementation report with:
1. What was implemented and what is still incomplete.
2. Final project folder structure.
3. Exact commands to run the frontend and backend on Windows PowerShell.
4. Required environment variables, with secrets represented only as placeholders.
5. Database and OCR setup status.
6. API endpoints implemented.
7. Tests and build commands actually run, with pass/fail results.
8. Local URLs and deployment URLs only if actually available and verified.
9. Known limitations, security considerations, and next steps.
10. A short demo walkthrough suitable for a hackathon judge.

Do not merely print code in chat if you can create or edit files in the workspace. Work directly in the open project. Do not claim completion for features that remain mockups, untested, or unimplemented.

When finished, output a final section titled exactly: "TERRATRUST IMPLEMENTATION REPORT". I will review and share that report with another assistant for a second review.


---

## Update UI/UX

BANGLADESH-INSPIRED GOVERNMENT-STYLE UI/UX REQUIREMENTS — MANDATORY

Design TerraTrust as a credible, professional Bangladesh-focused LandTech public-service platform. The interface should feel like a carefully designed, production-quality civic technology product inspired by the visual conventions of Bangladeshi government digital services, not a generic AI-generated SaaS dashboard.

1. COLOR SYSTEM
- Use a restrained, Bangladesh-inspired palette: clean white, very light mint green, pale sage, and deep forest green.
- Suggested tokens:
  --color-primary: #176B45;
  --color-primary-hover: #125638;
  --color-primary-light: #E8F4EC;
  --color-page-bg: #F6F9F6;
  --color-surface: #FFFFFF;
  --color-border: #DCE6DE;
  --color-text: #24332A;
  --color-muted: #66736A;
- Use green for primary actions, active navigation, important statuses, and selected elements.
- Use white surfaces and light neutral backgrounds for readability.
- Red and amber may be used sparingly for errors, warnings, and pending action indicators.
- Avoid excessive gradients, neon colors, glassmorphism, glowing effects, and decorative color overload.

2. AUTHENTIC BANGLADESH CONTEXT
- Design for Bangladeshi citizens, land-service staff, and reviewers.
- Support Bengali and English interface text where practical, with a clear language switcher.
- Use correct Bangla Unicode text, readable Bengali typography, appropriate line height, and locale-friendly date/number formatting.
- Use locally meaningful labels such as ভূমি রেকর্ড, খতিয়ান, দাগ নম্বর, মৌজা, আবেদন নম্বর, নথি যাচাই, and নামজারি.
- Keep legal terminology clear and respectful.
- Use Bangladesh-specific context only where appropriate; never invent government endorsements, official integrations, legal authority, or official statistics.
- Do not imitate an official government logo, seal, or identity in a way that could imply that TerraTrust is an actual government website. Present it honestly as an independent prototype for a land-services ecosystem.

3. PROFESSIONAL INFORMATION ARCHITECTURE
- Build a clear header, left sidebar on desktop, compact responsive navigation on mobile, breadcrumbs, page titles, and meaningful content sections.
- Use realistic page layouts: dashboard, document upload, OCR review, record details, verification report, application tracking, and reviewer workspace.
- Use restrained cards, practical tables, filters, search fields, pagination where appropriate, status chips, form sections, and clear action buttons.
- Prioritize information density and task completion over decorative visuals.
- Avoid filling every page with cards. Use tables, structured forms, timelines, and whitespace where appropriate.
- Use consistent spacing, typography, borders, button sizes, iconography, and alignment throughout the application.

4. AVOID GENERIC AI-GENERATED DESIGN PATTERNS
- Do not create a generic landing page dominated by huge headings, floating glowing orbs, random gradients, excessive rounded cards, decorative blobs, or meaningless statistics.
- Do not use emojis as substitutes for professional interface icons.
- Avoid repeated identical card grids on every page.
- Do not generate fake testimonials, fake government partner logos, fabricated activity feeds, or unsupported performance statistics.
- Do not use filler text or placeholder paragraphs in finished pages.
- Use Lucide icons consistently and only when they help communicate an action or concept.
- Make the layout feel deliberately designed around real user tasks and public-service workflows.

5. ACCESSIBILITY AND RESPONSIVE BEHAVIOR
- Ensure readable contrast, visible keyboard focus, semantic HTML, form labels, useful validation messages, and accessible interactive controls.
- Ensure responsive behavior on desktop, tablet, and mobile.
- Use tables appropriately on desktop and provide sensible horizontal scrolling or mobile-friendly alternatives on narrow screens.
- Make loading, empty, error, success, disabled, and permission-denied states intentional and consistent.

6. COMPONENT AND DESIGN SYSTEM IMPLEMENTATION
- Define reusable color tokens, typography, spacing, border, radius, and shadow tokens.
- Create reusable components for buttons, inputs, selects, tables, status badges, alerts, page headers, breadcrumbs, dialogs, and loading states.
- Use a consistent Bengali-friendly font stack. If using an external font, ensure it is loaded reliably and provide suitable fallbacks.
- Keep UI components separate from business logic and API calls.
- Use realistic synthetic Bangladesh-context demo data and label it clearly as sample/demo data.

7. REQUIRED PAGE QUALITY
- Dashboard: clear summary of actual demo data, recent sample records, and pending review tasks.
- Digitization: clean upload form, document preview, OCR text, editable extracted fields, and review confirmation.
- Verification: transparent checks, file hash, sample-record comparison, limitations, and audit history.
- Mutation workflow: application details, checklist, timeline, status, and reviewer comments.
- Every page must have functional navigation, consistent styling, meaningful content, and working empty/error/loading states.

Before implementation, define the design tokens and a concise UI component system. Then implement the design consistently across the application. Review all pages together and remove generic template styling, visual inconsistencies, fabricated content, and unnecessary decoration. The final result should look like a polished, trustworthy, Bangladesh-focused civic technology product, while clearly identifying TerraTrust as a prototype rather than an official government service.
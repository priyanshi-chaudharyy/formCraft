# FormCraft — Remaining Work Implementation Plan

## Project Audit Summary

I've read every file in both `client/` and `server/`. Here's the full status:

### ✅ What's Built & Working
| Feature | Files |
|---------|-------|
| JWT Auth (register/login) | `authController.js`, `authRoutes.js`, `Login.jsx`, `Register.jsx` |
| Auto workspace creation | `authController.js` (on register) |
| Form CRUD (create/read/update/delete) | `formController.js`, `formRoutes.js` |
| Free tier: 3 form limit | `formController.js` → `createForm()` |
| Form Builder with DnD | `FormBuilder.jsx`, `SortableQuestion.jsx` |
| 6 question types in builder | SHORT_TEXT, LONG_TEXT, MULTIPLE_CHOICE, CHECKBOX, DATE, FILE_UPLOAD |
| Public form via slug `/f/:slug` | `publicController.js`, `PublicForm.jsx` |
| Response submission (no auth) | `publicController.js` → `submitResponse()` |
| Free tier: 100 response/form limit | `publicController.js` → `submitResponse()` |
| Prisma schema (6 models + 2 enums) | `schema.prisma` |
| Dashboard layout + sidebar | `DashboardLayout.jsx` |
| Bulk question save endpoint | `questionController.js` → `bulkUpsertQuestions()` |

### 🔴 What's Broken (Must Fix First)
| Bug | Root Cause | File |
|-----|-----------|------|
| Bulk save 404 | Zombie process was serving old code; server restarted but needs verification | `formRoutes.js` |
| Dashboard: `form.responses` shows `undefined` | API returns `_count: { responses: N }` but template reads `form.responses` | `Dashboard.jsx` L187 |
| MyForms: `form.responses` & `form.status` undefined | Same API mismatch — `status` doesn't exist, `isOpen` does | `MyForms.jsx` L88, L91 |
| Sidebar: hardcoded user info | Shows "User" / "user@email.com" instead of real data | `DashboardLayout.jsx` L111-112 |
| Logout button does nothing | No `onClick` handler to clear token | `DashboardLayout.jsx` L124 |
| PublicForm: missing renderers | CHECKBOX, DROPDOWN, RATING, DATE, FILE_UPLOAD questions render nothing | `PublicForm.jsx` |

### ❌ What's Completely Missing
| Feature | Priority | Complexity |
|---------|----------|------------|
| **Landing/Home page** | High | Medium |
| **Response table view** (owner sees submissions) | High | Medium |
| **AI Form Generation** (Gemini API) | High | Medium |
| **Analytics page** (Recharts) | High | High |
| **CSV export** | Medium | Low |
| **DROPDOWN + RATING** type in builder + renderer | Medium | Low |
| **Form open/close toggle** UI | Medium | Low |
| **Form theme color picker** in builder | Low | Low |
| **Pro/Free tier toggle** + upgrade modal | Medium | Medium |
| **Custom thank-you page** (Pro) | Low | Low |
| **Drop-off analytics** | Low | High |
| **Deployment** (Vercel + Render + Supabase) | High | Medium |
| **README** with architecture diagram | High | Low |

---

## Proposed Execution Order

### Phase 1: Fix All Bugs (Critical — ~1 hour)

#### 1.1 Fix Dashboard & MyForms data mapping
- [Dashboard.jsx](file:///e:/main/formCraft%20new/formCraft/client/src/pages/Dashboard.jsx): Change `form.responses` → `form._count?.responses || 0`, `form.status` → `form.isOpen ? "open" : "closed"`, `form.lastUpdated` → format `form.createdAt`
- [MyForms.jsx](file:///e:/main/formCraft%20new/formCraft/client/src/pages/MyForms.jsx): Same fixes for `form.responses` and `form.status`

#### 1.2 Fix DashboardLayout
- [DashboardLayout.jsx](file:///e:/main/formCraft%20new/formCraft/client/src/components/layout/DashboardLayout.jsx): Fetch real user data from `/auth/me`, display real name/email/plan. Wire logout button to clear localStorage + redirect to `/login`.

#### 1.3 Fix PublicForm missing question renderers
- [PublicForm.jsx](file:///e:/main/formCraft%20new/formCraft/client/src/pages/PublicForm.jsx): Add renderers for CHECKBOX, DROPDOWN, RATING, DATE, FILE_UPLOAD question types.

#### 1.4 Verify bulk save endpoint
- Confirm the `POST /api/forms/:formId/questions/bulk` route works after server restart.

---

### Phase 2: Response Table View (~1.5 hours)

#### 2.1 Backend: Response list endpoint
- **[NEW]** `server/controllers/responseController.js` — `getResponses(formId)`: Returns all responses for a form with their answers, paginated.
- **[NEW]** `server/routes/responseRoutes.js` — `GET /api/forms/:formId/responses`
- Wire into `formRoutes.js`

#### 2.2 Frontend: Responses page
- **[NEW]** `client/src/pages/Responses.jsx` — Table view showing all submissions with timestamp, expandable row to see individual answers.
- Add route `/forms/:formId/responses` in `App.jsx`
- Add "View Responses" button in MyForms and FormBuilder

---

### Phase 3: AI Form Generation (~1.5 hours)

#### 3.1 Backend: Gemini API integration
- **[NEW]** `server/controllers/aiController.js` — Takes a text prompt, calls Gemini 2.0 Flash API, returns structured questions array.
- **[NEW]** `server/routes/aiRoutes.js` — `POST /api/ai/generate`
- Wire into `index.js`

#### 3.2 Frontend: AI Generate modal
- **[NEW]** `client/src/components/builder/AIGenerateModal.jsx` — Dialog with text input, "Generate" button, loading state, then populates FormBuilder questions.
- Wire "AI Generate" button in Dashboard header and FormBuilder toolbar.

---

### Phase 4: Analytics Page (~2 hours)

#### 4.1 Backend: Analytics endpoint
- **[NEW]** `server/controllers/analyticsController.js` — Aggregates: total responses, per-question breakdowns, response trend over time.
- **[NEW]** `server/routes/analyticsRoutes.js` — `GET /api/forms/:formId/analytics`

#### 4.2 Frontend: Analytics page
- Install `recharts` package
- **[NEW]** `client/src/pages/Analytics.jsx` — Charts: response trend (line), per-question breakdown (bar for MCQ), completion rate, average response time.
- Add route `/analytics` and `/forms/:formId/analytics` in `App.jsx`

---

### Phase 5: Remaining Features (~2 hours)

#### 5.1 CSV Export
- Add "Export CSV" button in Responses page
- Backend endpoint: `GET /api/forms/:formId/responses/export` returns CSV

#### 5.2 Form Settings in Builder
- Add DROPDOWN + RATING to `questionTypes` array in `FormBuilder.jsx`
- Theme color picker (simple color input)
- Open/Close toggle switch
- These wire to existing `updateForm` API

#### 5.3 Pro/Free Tier UI
- Upgrade modal component with plan comparison
- Plan toggle in Settings page (demo only — just flips `plan` field)
- Gate analytics features behind Pro badge

#### 5.4 Custom Thank-You Page (Pro)
- Add `thankYouMessage` field to Form model
- Editable in FormBuilder settings panel
- Display in PublicForm after submission (Pro users only)

---

### Phase 6: Landing Page (~1.5 hours) (COMPLETE)

#### 6.1 Marketing home page (COMPLETE)
- **[DONE]** `client/src/pages/LandingPage.jsx` — Hero section, feature grid, pricing table (Free vs Pro), CTA buttons
- **[DONE]** Premium design with gradients, animations, glassmorphism
- **[DONE]** Added SVG logo matching reference design
- **[DONE]** Added motion animations using framer-motion

---

### Phase 7: Polish & Deploy (~2 hours)

#### 7.1 Deployment
- Vercel for frontend (add `vercel.json`)
- Render for backend
- Supabase PostgreSQL (already configured)
- Environment variables setup

#### 7.2 README
- Architecture diagram (Mermaid)
- Feature list with screenshots
- Setup instructions
- Live demo link

---

## Open Questions

> [!IMPORTANT]
> **Gemini API Key**: Do you already have a Gemini API key, or should I guide you through getting one? We need it for Phase 3.

> [!IMPORTANT]
> **Execution approach**: Should I start executing Phase 1 (bug fixes) immediately, or would you prefer I tackle a different phase first?

> [!IMPORTANT]
> **Landing page priority**: Your brief mentions the home page hasn't been developed. Would you like me to prioritize it before analytics/AI, or keep it later as planned above?

> [!IMPORTANT]
> **Deployment timing**: Should I set up deployment config now so you can test on a live URL, or save it for the very end?

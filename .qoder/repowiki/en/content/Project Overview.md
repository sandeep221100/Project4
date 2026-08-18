# Project Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [replit.md](file://replit.md)
- [artifacts/job-application-master-profile/package.json](file://artifacts/job-application-master-profile/package.json)
- [artifacts/job-application-master-profile/src/App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [artifacts/job-application-master-profile/src/Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [artifacts/job-application-master-profile/src/RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [artifacts/job-application-master-profile/src/ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [artifacts/job-application-master-profile/src/ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [artifacts/job-application-master-profile/src/questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [artifacts/job-application-master-profile/src/masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [artifacts/job-application-master-profile/src/resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [artifacts/job-application-master-profile/src/resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [artifacts/job-application-master-profile/src/resumeOptimizer.ts](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts)
- [questions.py](file://questions.py)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion

## Introduction
This project is a job application master profile builder that helps job seekers, students, and professionals create a single, centralized professional profile. From that profile, users can generate tailored resumes and CVs in multiple formats and reuse their data across applications. The tool guides users through role-specific question flows, persists progress locally in the browser, and provides export to PDF and Word documents. It also supports importing existing resumes to pre-fill answers for faster setup.

The target audience includes:
- Job seekers who want one source of truth for all applications
- Students and interns building early-career profiles
- Professionals seeking ATS-friendly or modern resume layouts
- Freelancers and contractors showcasing projects and tools

Key benefits:
- Guided questionnaire with conditional branching based on user responses
- Role-specific question ordering to emphasize relevant sections
- Local persistence so users can return anytime without losing progress
- Resume/CV generation in PDF and Word with template and length options
- Optional job-search and automation preferences captured after resume completion

**Section sources**
- [replit.md:25-33](file://replit.md#L25-L33)
- [artifacts/job-application-master-profile/package.json:78-83](file://artifacts/job-application-master-profile/package.json#L78-L83)

## Project Structure
The repository is a pnpm monorepo. The running application lives under artifacts/job-application-master-profile and is built with Vite and React. Supporting scripts and shared libraries exist at the workspace root.

```mermaid
graph TB
A["Workspace Root<br/>package.json"] --> B["Job Application Master Profile<br/>artifacts/job-application-master-profile"]
A --> C["API Server (artifact)<br/>artifacts/api-server"]
A --> D["Scripts<br/>scripts"]
B --> E["React App<br/>src/*"]
B --> F["Dependencies<br/>docx, jspdf, mammoth, pdfjs-dist"]
```

**Diagram sources**
- [package.json:1-19](file://package.json#L1-L19)
- [artifacts/job-application-master-profile/package.json:1-10](file://artifacts/job-application-master-profile/package.json#L1-L10)
- [artifacts/job-application-master-profile/package.json:78-83](file://artifacts/job-application-master-profile/package.json#L78-L83)

**Section sources**
- [package.json:1-19](file://package.json#L1-L19)
- [replit.md:14-27](file://replit.md#L14-L27)

## Core Components
- Landing page: Introduces the product and starts the flow.
- Role selection: Chooses a persona (students/interns, freshers, experienced, career switchers, freelance).
- Resume import: Upload PDF/DOCX to pre-fill answers via text extraction and parsing.
- Questionnaire: Guided, role-aware categories with conditional branches and progress tracking.
- Master profile normalization: Converts raw answers into a stable, typed profile model.
- Resume builder: Live preview, section toggles, templates, date formats, and tailoring helpers.
- Export: Generate PDF and Word documents from the mapped resume document.

**Section sources**
- [artifacts/job-application-master-profile/src/Landing.tsx:13-51](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L51)
- [artifacts/job-application-master-profile/src/RoleSelect.tsx:25-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L25-L61)
- [artifacts/job-application-master-profile/src/ResumeImport.tsx:51-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L99)
- [artifacts/job-application-master-profile/src/App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [artifacts/job-application-master-profile/src/masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)
- [artifacts/job-application-master-profile/src/ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [artifacts/job-application-master-profile/src/resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Architecture Overview
The app follows a clear pipeline:
- User input flows through a guided questionnaire with role-based category ordering and conditional visibility.
- Answers are normalized into a MasterProfile model.
- The MasterProfile maps to a ResumeDocument with configurable settings.
- The ResumeDocument renders a live preview and exports to PDF/Word.

```mermaid
sequenceDiagram
participant U as "User"
participant Q as "Questionnaire (App.tsx)"
participant M as "MasterProfile (masterProfile.ts)"
participant R as "ResumeBuilder (ResumeBuilder.tsx)"
participant D as "ResumeDocument (resumeDocument.ts)"
participant X as "Export (resumeMapper.ts)"
U->>Q : Answer questions (role-aware, conditional)
Q->>M : Normalize answers to MasterProfile
M-->>R : Provide typed profile
R->>D : Map MasterProfile + settings to ResumeDocument
D-->>R : Render preview (sections, template, length)
R->>X : Download PDF/Word
X-->>U : Generated files
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/App.tsx:508-631](file://artifacts/job-application-master-profile/src/App.tsx#L508-L631)
- [artifacts/job-application-master-profile/src/masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)
- [artifacts/job-application-master-profile/src/ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [artifacts/job-application-master-profile/src/resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [artifacts/job-application-master-profile/src/resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Detailed Component Analysis

### Guided Questionnaire and Role-Specific Flows
- Role selection determines which resume sections appear first and how many resume-only categories precede optional job-search categories.
- Conditional groups hide/show follow-up questions based on Yes/No answers.
- Progress UI shows per-category status and overall completion percentage.

```mermaid
flowchart TD
Start(["Start Questionnaire"]) --> Role["Select Role"]
Role --> BuildCategories["Build Categories for Role"]
BuildCategories --> ShowFirst["Show First Category"]
ShowFirst --> Answer{"Answer Given?"}
Answer --> |Yes| NextQ["Next Visible Question"]
Answer --> |No| Skip["Skip or Leave Blank"]
NextQ --> Cond{"Conditional Group?"}
Cond --> |Yes| Reveal["Reveal Dependent Questions"]
Cond --> |No| Continue["Continue"]
Reveal --> Continue
Continue --> EndCat{"End of Category?"}
EndCat --> |No| ShowFirst
EndCat --> |Yes| Gate{"Resume Complete Gate?"}
Gate --> |Yes| OptIn["Ask About Job Search Automation"]
Gate --> |No| NextCat["Next Category"]
OptIn --> NextCat
NextCat --> Review["Review Screen"]
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/questionnaire.ts:247-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L305)
- [artifacts/job-application-master-profile/src/App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [artifacts/job-application-master-profile/src/App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)

**Section sources**
- [artifacts/job-application-master-profile/src/questionnaire.ts:247-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L305)
- [artifacts/job-application-master-profile/src/App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [artifacts/job-application-master-profile/src/App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)

### Data Persistence and Draft Recovery
- Drafts are saved to localStorage with versioning and include answers, current category index, selected role, and job search opt-in state.
- On load, the app normalizes legacy formats and restores the last visited category.

```mermaid
sequenceDiagram
participant U as "User"
participant A as "App.tsx"
participant L as "localStorage"
U->>A : Edit answer / change category
A->>L : Save draft (answers, categoryIndex, role, jobSearchOptIn)
Note over A,L : Debounced save to avoid excessive writes
U->>A : Reload page
A->>L : Load draft
L-->>A : Draft object
A->>A : Normalize answers and restore state
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [artifacts/job-application-master-profile/src/App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)

**Section sources**
- [artifacts/job-application-master-profile/src/App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [artifacts/job-application-master-profile/src/App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)

### Resume Import and Pre-Fill
- Supports PDF and DOCX uploads; extracts text client-side and parses fields into the same answer map used by the questionnaire.
- Users review extracted fields before continuing to the questionnaire.

```mermaid
sequenceDiagram
participant U as "User"
participant I as "ResumeImport.tsx"
participant P as "resumeParser.ts"
participant A as "App.tsx"
U->>I : Upload PDF/DOCX
I->>P : Extract text and parse fields
P-->>I : Preview fields (questionId -> value)
U->>I : Confirm and continue
I->>A : Merge imported answers into profile
A->>A : Proceed to questionnaire
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/ResumeImport.tsx:51-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L99)
- [artifacts/job-application-master-profile/src/ResumeImport.tsx:93-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L93-L99)

**Section sources**
- [artifacts/job-application-master-profile/src/ResumeImport.tsx:51-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L99)

### Master Profile Normalization
- Maps questionnaire answers to a strongly typed MasterProfile using an explicit mapping registry.
- Handles lists, arrays, and optional sections; filters out empty entries.

```mermaid
classDiagram
class MasterProfile {
+contact
+professionalIdentity
+summary
+experience[]
+education[]
+skills
+certifications[]
+projects[]
+achievements[]
+publications[]
+leadershipVolunteering[]
+languages[]
+additionalProfessionalInformation
+nonResume
}
class masterProfileFromAnswers {
+normalize answers to MasterProfile
}
MasterProfile <.. masterProfileFromAnswers : "produced by"
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [artifacts/job-application-master-profile/src/masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

**Section sources**
- [artifacts/job-application-master-profile/src/masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [artifacts/job-application-master-profile/src/masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

### Resume Builder and Tailoring
- Live preview with selectable sections, templates (ATS and Modern), date formats, and document length.
- Optional job description input enables relevance scoring and content selection to tailor the resume.

```mermaid
flowchart TD
S(["Settings"]) --> Map["Map MasterProfile to ResumeDocument"]
Map --> Preview["Render Preview"]
Preview --> Tailor{"Job Description Provided?"}
Tailor --> |Yes| Score["Analyze Relevance & Select Entries"]
Tailor --> |No| Keep["Keep Default Selection"]
Score --> Update["Update Sections & Details"]
Keep --> Update
Update --> Export["Export PDF/Word"]
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [artifacts/job-application-master-profile/src/resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [artifacts/job-application-master-profile/src/resumeOptimizer.ts:93-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L162)

**Section sources**
- [artifacts/job-application-master-profile/src/ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [artifacts/job-application-master-profile/src/resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [artifacts/job-application-master-profile/src/resumeOptimizer.ts:93-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L162)

### Export to PDF and Word
- PDF export uses jsPDF to draw header, summary, sections, and entries with pagination and footers.
- Word export uses docx to build paragraphs and headings, then downloads a .docx file.

```mermaid
sequenceDiagram
participant RB as "ResumeBuilder.tsx"
participant RM as "resumeMapper.ts"
participant PDF as "jsPDF"
participant DOCX as "docx"
RB->>RM : downloadResumePdf(doc, mode, settings)
RM->>PDF : Draw pages and sections
PDF-->>RB : File saved
RB->>RM : downloadResumeDocx(doc, mode, settings)
RM->>DOCX : Build document structure
DOCX-->>RB : Blob downloaded as .docx
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [artifacts/job-application-master-profile/src/resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

**Section sources**
- [artifacts/job-application-master-profile/src/resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [artifacts/job-application-master-profile/src/resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

## Dependency Analysis
- Frontend runtime: React, Vite, TypeScript, Wouter routing, Radix UI primitives, Tailwind utilities.
- Document generation: docx for Word, jspdf for PDF, mammoth/pdfjs for resume import parsing.
- Workspace tooling: pnpm workspaces, TypeScript base config, scripts for typechecking and builds.

```mermaid
graph LR
App["App.tsx"] --> Quest["questionnaire.ts"]
App --> MP["masterProfile.ts"]
App --> RI["ResumeImport.tsx"]
App --> RB["ResumeBuilder.tsx"]
RB --> RD["resumeDocument.ts"]
RB --> RO["resumeOptimizer.ts"]
RB --> RM["resumeMapper.ts"]
RM --> PDF["jspdf"]
RM --> DOCX["docx"]
RI --> RP["resumeParser.ts"]
```

**Diagram sources**
- [artifacts/job-application-master-profile/src/App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [artifacts/job-application-master-profile/src/ResumeBuilder.tsx:1-17](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L17)
- [artifacts/job-application-master-profile/src/resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [artifacts/job-application-master-profile/package.json:78-83](file://artifacts/job-application-master-profile/package.json#L78-L83)

**Section sources**
- [artifacts/job-application-master-profile/package.json:12-76](file://artifacts/job-application-master-profile/package.json#L12-L76)
- [artifacts/job-application-master-profile/package.json:78-83](file://artifacts/job-application-master-profile/package.json#L78-L83)

## Performance Considerations
- Local storage autosave is debounced to reduce write frequency while preserving responsiveness.
- Resume preview measures block heights once and paginates efficiently using ResizeObserver and requestAnimationFrame.
- Content optimization selects top entries per section based on relevance, recency, evidence strength, and completeness to keep outputs concise.
- Client-side PDF/Word generation avoids network calls and keeps the experience fast and private.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- No data after reload: Ensure localStorage is enabled in the browser; the app saves drafts automatically but may fail if storage is restricted.
- Import fails: Only PDF and DOCX are supported; ensure the file is readable and not password-protected.
- Missing sections in preview: Toggle sections in Resume settings; only selected sections render.
- Incorrect dates: Use supported date inputs; invalid dates fall back to raw strings.
- Resetting: Use the “Start Over” action to clear local profile data.

**Section sources**
- [artifacts/job-application-master-profile/src/App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)
- [artifacts/job-application-master-profile/src/ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

## Conclusion
The Job Application Master Profile Builder centralizes career information into a reusable profile, streamlining resume creation and application preparation. With role-specific guidance, local persistence, and robust export capabilities, it serves job seekers, students, and professionals who need a reliable, flexible way to present their experience. The monorepo architecture keeps the frontend focused while enabling shared tooling and future expansion.

[No sources needed since this section summarizes without analyzing specific files]
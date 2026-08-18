# Component Hierarchy

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document explains the React component hierarchy and relationships for the job application master profile and resume builder. It focuses on how the introduction screen, role selection, resume import, and resume generation components compose together, how state is shared, and how parent-child communication occurs through props and local state. It also covers lifecycle patterns, event handling strategies, and reuse/customization approaches used across the app.

## Project Structure
The UI is driven by a single root component that orchestrates screens via boolean flags and state. The major screens are:
- Landing: marketing/introduction page with navigation and call-to-action buttons.
- RoleSelect: audience selection that determines which questionnaire categories to show.
- ResumeImport: optional upload path that parses PDF/DOCX resumes into pre-filled answers.
- App’s main flow: guided questionnaire, review, and resume builder.

```mermaid
graph TB
A["App.tsx"] --> B["Landing.tsx"]
A --> C["RoleSelect.tsx"]
A --> D["ResumeImport.tsx"]
A --> E["ResumeBuilder.tsx"]
A --> F["Questionnaire + Review (in App.tsx)"]
D --> G["resumeParser.ts"]
E --> H["resumeDocument.ts"]
E --> I["resumeOptimizer.ts"]
A --> J["masterProfile.ts"]
A --> K["questionnaire.ts"]
E --> L["resumeMapper.ts"]
```

**Diagram sources**
- [App.tsx:20-25](file://artifacts/job-application-master-profile/src/App.tsx#L20-L25)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [ResumeBuilder.tsx:1-16](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L16)
- [masterProfile.ts:1-8](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L8)
- [questionnaire.ts:1-13](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L13)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

**Section sources**
- [App.tsx:508-710](file://artifacts/job-application-master-profile/src/App.tsx#L508-L710)
- [Landing.tsx:13-34](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L34)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)
- [ResumeImport.tsx:32-110](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L110)
- [ResumeBuilder.tsx:122-199](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L199)

## Core Components
- App.tsx: Root orchestrator. Holds global state (answers, selected role, current category index, view flags), persists draft to localStorage, computes derived data (master profile, relevant question counts), and renders one of several screens based on state.
- Landing.tsx: Presentation-only landing page. Emits an onStart callback to begin the flow.
- RoleSelect.tsx: Presents role options and emits onSelect/onBack callbacks. Exposes types and labels consumed by App.
- ResumeImport.tsx: Handles file uploads, parsing, preview, and returns a merged AnswerMap to App.
- ResumeBuilder.tsx: Renders a live resume/CV from the MasterProfile, manages settings, pagination, and export actions.

State sharing strategy:
- Parent-driven composition: App owns all user-facing state and passes down handlers and data via props. No global context is used; prop drilling is intentional and bounded by a small component tree.
- Derived state: useMemo for expensive computations like master profile and category lists.
- Persistence: localStorage for draft answers and resume settings, with debounced autosave in App and immediate save for resume settings.

Event handling:
- Inline event handlers in child components call back into parent functions to mutate shared state.
- Keyboard and drag-and-drop events handled locally within components where appropriate.

Lifecycle:
- useEffect for side effects (autosave, persistence).
- useLayoutEffect for synchronous layout measurements in ResumeBuilder to compute page breaks.

Reuse and customization:
- Questionnaire categories are role-specific via configuration in questionnaire.ts.
- ResumeBuilder supports multiple templates, lengths, date formats, and selectable sections.
- ResumeImport reuses the same questionnaire model by mapping parsed fields to answer IDs.

**Section sources**
- [App.tsx:27-81](file://artifacts/job-application-master-profile/src/App.tsx#L27-L81)
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [RoleSelect.tsx:6-65](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L65)
- [ResumeImport.tsx:21-49](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L21-L49)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)

## Architecture Overview
The application follows a top-down, stateful orchestration pattern. App.tsx is the single source of truth for UI state and drives transitions between screens. Data flows downward via props; user interactions bubble up via callbacks.

```mermaid
sequenceDiagram
participant User as "User"
participant Landing as "Landing.tsx"
participant App as "App.tsx"
participant RoleSelect as "RoleSelect.tsx"
participant Import as "ResumeImport.tsx"
participant Parser as "resumeParser.ts"
participant Builder as "ResumeBuilder.tsx"
User->>Landing : Click "Start Building"
Landing-->>App : onStart()
App->>App : setShowLanding(false), setShowRoleSelect(true)
App-->>RoleSelect : render with selectedRole, onSelect, onBack
User->>RoleSelect : Choose role
RoleSelect-->>App : onSelect(roleId)
App->>App : setSelectedRole, reset states, setShowResumeImport(true)
App-->>Import : render with onCreateNew, onUpload, onBack
User->>Import : Upload PDF/DOCX
Import->>Parser : extractTextFromFile(file)
Parser-->>Import : text -> parseResumeText -> buildParsedPreview
Import-->>App : onUpload(merged AnswerMap)
App->>App : merge answers, proceed to questionnaire/review
User->>App : Navigate to Resume
App-->>Builder : render with profile, onBack, exports
Builder-->>User : Preview, tailor, export PDF/Word/CSV
```

**Diagram sources**
- [Landing.tsx:13-34](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L34)
- [App.tsx:653-710](file://artifacts/job-application-master-profile/src/App.tsx#L653-L710)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)
- [ResumeImport.tsx:51-110](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L110)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeBuilder.tsx:122-199](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L199)

## Detailed Component Analysis

### Landing.tsx
Purpose:
- Presents the introduction screen with branding, value proposition, and CTAs.
- Delegates navigation to App via an onStart callback.

Key behaviors:
- Prevents default link behavior and calls onStart to transition to RoleSelect.
- Uses semantic HTML and accessible attributes for links and headings.

Composition:
- Pure presentational component with no internal state beyond event handling.

Reusability:
- Can be reused as a standalone marketing page if needed; styling is isolated via its CSS module.

**Section sources**
- [Landing.tsx:13-34](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L34)
- [Landing.tsx:36-135](file://artifacts/job-application-master-profile/src/Landing.tsx#L36-L135)
- [Landing.tsx:142-247](file://artifacts/job-application-master-profile/src/Landing.tsx#L142-L247)

### RoleSelect.tsx
Purpose:
- Allows users to select their career stage/audience, which determines the questionnaire order and content.

Key behaviors:
- Exposes RoleId type and roleLabel utility for consistent labeling.
- Emits onSelect(roleId) to update App’s selected role and navigate to ResumeImport.

Composition:
- List of role cards rendered from a static configuration array. Each card uses an icon and tint variable for visual distinction.

Customization:
- Adding or modifying roles only requires updating the roleOptions array and corresponding questionnaire mappings.

**Section sources**
- [RoleSelect.tsx:6-65](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L65)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)

### ResumeImport.tsx
Purpose:
- Provides two paths: create new resume via questionnaire or upload existing resume to pre-fill answers.

Key behaviors:
- File validation for PDF/DOCX.
- Extracts text using pdfjs-dist and mammoth, then parses structured sections.
- Displays a preview of identified fields and merges them into an AnswerMap passed back to App.

Data flow:
- handleFile -> extractTextFromFile -> parseResumeText -> buildParsedPreview -> onUpload(answers).

Error handling:
- Shows error messages for unsupported formats or parsing failures.
- Gracefully handles empty previews and allows continuing to manual entry.

State management:
- Local state for mode, file name, processing status, errors, preview list, and drag-over state.

**Section sources**
- [ResumeImport.tsx:21-49](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L21-L49)
- [ResumeImport.tsx:51-110](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L110)
- [ResumeImport.tsx:121-284](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L121-L284)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)
- [resumeParser.ts:709-762](file://artifacts/job-application-master-profile/src/resumeParser.ts#L709-L762)

### ResumeBuilder.tsx
Purpose:
- Renders a live resume/CV preview from the MasterProfile, supports tailoring, section toggling, and exporting to PDF/Word/CSV.

Key behaviors:
- Loads and persists resume settings (template, length, date format, selected sections, target title, summary, job description).
- Computes pages dynamically by measuring block heights and fitting blocks into viewport capacity.
- Tailors resume relevance using job description terms and ranks evidence.

State management:
- Local state for mode (resume vs CV), settings, current page, and tailor message.
- Memoized document and blocks to avoid recomputation.

Export integration:
- Uses resumeMapper utilities to generate PDF and DOCX files.

**Section sources**
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:57-120](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L120)
- [ResumeBuilder.tsx:122-199](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L199)
- [ResumeBuilder.tsx:214-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L214-L313)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)

### App.tsx (Orchestrator)
Purpose:
- Central state holder and router-like controller for screens.
- Manages questionnaire progress, conditional visibility, and checkpoint gating.

Key responsibilities:
- Load/save draft to localStorage with versioning and normalization.
- Compute master profile from answers and derive relevant question counts.
- Render Landing, RoleSelect, ResumeImport, or the main questionnaire/review/resume flow based on flags.
- Handle next/back navigation, category jumping, and job-search opt-in gate.

Communication patterns:
- Props pass data down; callbacks bubble events up.
- Shared state includes answers map, selected role, category index, and view flags.

Lifecycle and persistence:
- Autosave effect writes draft to storage when answers or related state change.
- Immediate save on explicit user actions (e.g., advancing questions).

**Section sources**
- [App.tsx:27-81](file://artifacts/job-application-master-profile/src/App.tsx#L27-L81)
- [App.tsx:170-258](file://artifacts/job-application-master-profile/src/App.tsx#L170-L258)
- [App.tsx:260-333](file://artifacts/job-application-master-profile/src/App.tsx#L260-L333)
- [App.tsx:335-506](file://artifacts/job-application-master-profile/src/App.tsx#L335-L506)
- [App.tsx:508-651](file://artifacts/job-application-master-profile/src/App.tsx#L508-L651)
- [App.tsx:653-710](file://artifacts/job-application-master-profile/src/App.tsx#L653-L710)
- [App.tsx:711-799](file://artifacts/job-application-master-profile/src/App.tsx#L711-L799)

## Dependency Analysis
High-level dependencies:
- App depends on Landing, RoleSelect, ResumeImport, ResumeBuilder, masterProfile, questionnaire, and resumeMapper.
- ResumeImport depends on resumeParser for text extraction and parsing.
- ResumeBuilder depends on resumeDocument, resumeOptimizer, and resumeMapper for rendering and export.

```mermaid
graph LR
App["App.tsx"] --> Landing["Landing.tsx"]
App --> RoleSelect["RoleSelect.tsx"]
App --> ResumeImport["ResumeImport.tsx"]
App --> ResumeBuilder["ResumeBuilder.tsx"]
App --> MP["masterProfile.ts"]
App --> Q["questionnaire.ts"]
App --> RM["resumeMapper.ts"]
ResumeImport --> RP["resumeParser.ts"]
ResumeBuilder --> RD["resumeDocument.ts"]
ResumeBuilder --> RO["resumeOptimizer.ts"]
```

**Diagram sources**
- [App.tsx:20-25](file://artifacts/job-application-master-profile/src/App.tsx#L20-L25)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [ResumeBuilder.tsx:1-16](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L16)

Component coupling and cohesion:
- App has high cohesion around state orchestration but couples to many children via props; this keeps children simple and testable.
- ResumeImport and ResumeBuilder encapsulate domain logic (parsing, rendering/export) and expose minimal interfaces to App.

Potential circular dependencies:
- None observed; imports are unidirectional from UI to data modules.

External integrations:
- pdfjs-dist and mammoth for PDF/DOCX parsing.
- jsPDF and docx libraries for export.

**Section sources**
- [resumeParser.ts:12-17](file://artifacts/job-application-master-profile/src/resumeParser.ts#L12-L17)
- [resumeMapper.ts:1-3](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L3)

## Performance Considerations
- Memoization: App uses useMemo for master profile, categories, and counts to avoid recomputation on every render.
- Debounced autosave: App throttles localStorage writes to reduce I/O overhead.
- Layout measurement: ResumeBuilder uses requestAnimationFrame and ResizeObserver to measure content and paginate efficiently.
- Parsing efficiency: resumeParser processes PDFs line-by-line and groups by Y coordinates to reconstruct reading order; DOCX parsing uses raw text extraction.

Optimization opportunities:
- Consider virtualizing long lists in review or preview panels if they grow large.
- Cache parsed results per file hash to avoid re-parsing identical uploads.
- Lazy-load heavy libraries (pdfjs worker, mammoth) only when needed.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unsupported file format: Ensure uploaded files are PDF or DOCX; check file extension and MIME type.
- Parsing errors: Validate resume structure; parser is conservative and will not invent missing fields. Review preview and manually fill gaps.
- Storage quota exceeded: Autosave may fail silently; rely on manual CSV export and clear browser storage if necessary.
- Page break misalignment: ResumeBuilder measures blocks; resizing windows triggers recalculation. If pagination looks off, adjust template or content length.

Debugging tips:
- Use provided data-testid attributes to locate elements in tests or debugging tools.
- Inspect localStorage keys for draft and settings to verify persistence.
- Check console for errors during file parsing or export.

**Section sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [ResumeImport.tsx:202-284](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L202-L284)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [ResumeBuilder.tsx:147-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L191)

## Conclusion
The application uses a clear, parent-driven architecture where App.tsx orchestrates screens and shares state via props and callbacks. Components remain focused and reusable:
- Landing introduces the product and starts the flow.
- RoleSelect configures the questionnaire set.
- ResumeImport augments input by parsing existing resumes into the same answer model.
- ResumeBuilder renders and exports a tailored resume from a normalized MasterProfile.

This design favors simplicity, testability, and maintainability while enabling customization through configuration-driven categories and resume settings.
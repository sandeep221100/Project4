# Frontend Application

<cite>
**Referenced Files in This Document**
- [package.json](file://artifacts/job-application-master-profile/package.json)
- [vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [tsconfig.json](file://artifacts/job-application-master-profile/tsconfig.json)
- [main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [index.css](file://artifacts/job-application-master-profile/src/index.css)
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
10. Appendices

## Introduction
This document explains the React-based frontend application for building a reusable “master profile” that powers resumes and optional job-application questionnaires. It covers the application structure, state management with React hooks and browser local storage, component hierarchy, Vite build configuration, TypeScript setup, development workflow, routing/navigation patterns, UI organization, styling with Tailwind CSS, application lifecycle, error handling strategies, performance optimizations, and integration with browser APIs for file operations and local storage. It also provides guidance on extending the app with new features or customizing existing functionality.

## Project Structure
The project is a Vite + React + TypeScript application organized around feature modules:
- Entry point initializes React root and wraps the app in an error boundary.
- App orchestrates screens (landing, role selection, resume import, questionnaire, review, resume builder).
- Data layer normalizes answers into a typed MasterProfile used by resume builders and exporters.
- Resume parsing extracts content from uploaded PDF/DOCX files to pre-fill the questionnaire.
- Exporters generate PDF and DOCX documents from the normalized data.
- Styling uses Tailwind CSS with theme overrides and page-specific styles.

```mermaid
graph TB
A["main.tsx"] --> B["App.tsx"]
B --> C["Landing.tsx"]
B --> D["RoleSelect.tsx"]
B --> E["ResumeImport.tsx"]
B --> F["ResumeBuilder.tsx"]
B --> G["questionnaire.ts"]
B --> H["masterProfile.ts"]
E --> I["resumeParser.ts"]
F --> J["resumeDocument.ts"]
F --> K["resumeMapper.ts"]
A --> L["index.css"]
```

**Diagram sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [Landing.tsx:13-247](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L247)
- [RoleSelect.tsx:75-153](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L153)
- [ResumeImport.tsx:32-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L297)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)
- [index.css:1-4](file://artifacts/job-application-master-profile/src/index.css#L1-L4)

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [index.css:1-4](file://artifacts/job-application-master-profile/src/index.css#L1-L4)

## Core Components
- App: Central screen orchestrator using React state to manage flow between landing, role selection, resume import, questionnaire categories, review, and resume builder. Persists draft answers and settings to localStorage with debounced autosave.
- Landing: Marketing-style entry screen with calls to action to start building.
- RoleSelect: Presents audience roles that determine which questionnaire categories are shown.
- ResumeImport: Uploads PDF/DOCX, extracts text, parses sections, previews mapped fields, and continues to questionnaire with pre-filled answers.
- ResumeBuilder: Live preview of resume/CV built from MasterProfile; supports template, length, date format, section toggles, and export to PDF/DOCX/CSV.
- Data models: questionnaire defines questions and category ordering per role; masterProfile maps answers to a strongly typed MasterProfile; resumeDocument projects MasterProfile into a ResumeDocument; resumeMapper exports to PDF/DOCX.

Key responsibilities:
- State management via useState/useEffect/useMemo/useLayoutEffect.
- LocalStorage persistence for draft answers and resume settings.
- File reading via FileReader and libraries for PDF/DOCX parsing.
- Exporting via jsPDF and docx libraries.

**Section sources**
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [ResumeImport.tsx:32-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L297)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L222)

## Architecture Overview
The application follows a single-page, state-driven architecture:
- Routing/navigation is implemented as conditional rendering driven by state flags rather than a router library.
- Data flows from user input (questionnaire) → AnswerMap → MasterProfile → ResumeDocument → UI and exports.
- Import flow reads files → extracts text → parses sections → maps to AnswerMap → merges into current answers.
- Settings and drafts persist in localStorage for resilience across sessions.

```mermaid
sequenceDiagram
participant U as "User"
participant A as "App.tsx"
participant RI as "ResumeImport.tsx"
participant RP as "resumeParser.ts"
participant MP as "masterProfile.ts"
participant RB as "ResumeBuilder.tsx"
participant RM as "resumeMapper.ts"
U->>A : Start app
A->>RI : Show upload/import screen
RI->>RP : extractTextFromFile(file)
RP-->>RI : text
RI->>RP : parseResumeText(text)
RP-->>RI : parsed fields
RI->>A : onUpload(answers)
A->>A : merge answers, compute MasterProfile
A->>RB : render ResumeBuilder(profile)
RB->>RM : downloadResumePdf/docx(doc, settings)
RM-->>U : generated file
```

**Diagram sources**
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [ResumeImport.tsx:32-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L297)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeMapper.ts:47-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L222)

## Detailed Component Analysis

### App.tsx — Orchestrator and State Hub
- Manages screens via boolean flags and role selection state.
- Loads/saves draft to localStorage with key and versioned envelope.
- Computes progress metrics and visibility of questions based on conditional groups.
- Handles navigation between categories and checkpoints (resume complete gate).
- Integrates with ResumeBuilder and ReviewScreen for final outputs.

```mermaid
flowchart TD
Start([App Mount]) --> LoadDraft["Load Draft from localStorage"]
LoadDraft --> RenderFlow{"Which Screen?"}
RenderFlow --> |Landing| Landing["Show Landing"]
RenderFlow --> |Role Select| RoleSel["Show RoleSelect"]
RenderFlow --> |Import| Import["Show ResumeImport"]
RenderFlow --> |Questionnaire| Q["Render Current Category"]
RenderFlow --> |Review| Rev["Render Review"]
RenderFlow --> |Resume| Res["Render ResumeBuilder"]
Q --> Save["Debounce Save to localStorage"]
Save --> Next{"Advance?"}
Next --> |Yes| MoveCat["Move to Next Category"]
Next --> |No| Stay["Stay on Current"]
MoveCat --> CheckGate{"Resume Complete Gate?"}
CheckGate --> |Yes| Gate["Show JobSearchGate"]
CheckGate --> |No| NextCat["Next Category"]
Gate --> OptIn{"Opt-in?"}
OptIn --> |Yes| Continue["Continue to Job Search Categories"]
OptIn --> |No| Finish["Finish and View Resume"]
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)

### ResumeImport.tsx — File Upload and Parsing
- Accepts PDF/DOCX via drag-and-drop or file picker.
- Extracts text using pdfjs-dist and mammoth.
- Parses sections and maps to AnswerMap for pre-filling.
- Displays preview of identified fields and allows continuation.

```mermaid
sequenceDiagram
participant U as "User"
participant RI as "ResumeImport.tsx"
participant FS as "File System"
participant RP as "resumeParser.ts"
U->>RI : Drop/click file
RI->>FS : Read file
FS-->>RI : File object
RI->>RP : extractTextFromFile(file)
RP-->>RI : text
RI->>RP : parseResumeText(text)
RP-->>RI : parsed fields
RI->>RI : buildParsedPreview()
U->>RI : Continue
RI-->>App : onUpload(answers)
```

**Diagram sources**
- [ResumeImport.tsx:32-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L297)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)

**Section sources**
- [ResumeImport.tsx:32-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L297)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)

### ResumeBuilder.tsx — Live Preview and Export
- Builds ResumeDocument from MasterProfile and settings.
- Measures blocks to paginate content across pages.
- Persists settings to localStorage.
- Exports to PDF/DOCX/CSV via resumeMapper utilities.

```mermaid
classDiagram
class ResumeBuilder {
+mode
+settings
+page
+doc
+blocks
+pages
+relevance
+updateSetting(key,value)
+toggleSection(key)
}
class ResumeDocument {
+header
+summary
+experience
+skills
+education
+certifications
+projects
+achievements
+leadership
+languages
+publications
+additionalSections
+sectionOrder
}
ResumeBuilder --> ResumeDocument : "maps from MasterProfile"
```

**Diagram sources**
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)

**Section sources**
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)

### Questionnaire and Master Profile Mapping
- questionnaire.ts defines questions, categories, and role-specific ordering.
- masterProfile.ts maps answers to a strongly typed MasterProfile, enabling consistent downstream usage.

```mermaid
flowchart TD
Answers["AnswerMap (questionId -> string)"] --> Normalize["normalizeAnswerMap()"]
Normalize --> Map["masterProfileFromAnswers()"]
Map --> Profile["MasterProfile (typed)"]
Profile --> Doc["mapMasterProfileToResumeDocument()"]
Doc --> Sections["resumeSections(mode,length)"]
```

**Diagram sources**
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)

**Section sources**
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)

### Conceptual Overview
The application centers on a single source of truth: the MasterProfile. All views and exports derive from this model, ensuring consistency and reducing duplication. Users can start from scratch or upload an existing resume to pre-fill answers, then refine and export polished documents.

[No sources needed since this diagram shows conceptual workflow, not actual code structure]

## Dependency Analysis
- Build and dev tooling:
  - Vite configured with React plugin, Tailwind CSS, and Replit plugins for error overlay and dev banner.
  - Base path and port configurable via environment variables.
  - Output directory set to dist/public for static hosting.
- TypeScript:
  - Extends base config, includes src, preserves JSX, resolves JSON modules, sets moduleResolution to bundler, and adds path aliases.
- Dependencies:
  - UI and interactions: React, React DOM, Lucide icons, Radix primitives, Wouter (not used here), form helpers, toast, animations.
  - File handling: pdfjs-dist, mammoth.
  - Export: jspdf, docx.
  - Styling: Tailwind CSS via @tailwindcss/vite, tw-animate-css, fonts.

```mermaid
graph LR
Vite["vite.config.ts"] --> Plugins["@vitejs/plugin-react", "@tailwindcss/vite", "runtime-error-overlay"]
TS["tsconfig.json"] --> Paths["@/* alias", "types", "moduleResolution"]
Pkg["package.json"] --> Deps["react, react-dom, lucide-react, tailwindcss, jspdf, docx, pdfjs-dist, mammoth"]
```

**Diagram sources**
- [vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [tsconfig.json:1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)
- [package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)

**Section sources**
- [vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [tsconfig.json:1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)
- [package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)

## Performance Considerations
- Debounced persistence: Autosave to localStorage is throttled via setTimeout to avoid excessive writes during rapid typing.
- Memoization: useMemo computes derived values like MasterProfile, categories, relevant question counts, and resume document to minimize recomputation.
- Efficient pagination: useLayoutEffect measures block heights and uses ResizeObserver to paginate resume content without layout thrashing.
- Conditional rendering: Screens are conditionally rendered based on state flags to reduce unnecessary work.
- Minimal re-renders: State updates are granular (e.g., answer map updates) to limit component tree updates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Error boundaries: The app is wrapped in an ErrorBoundary at the root to catch render errors and log them without crashing the entire app.
- Runtime errors: Vite runtime error overlay is enabled in development to surface issues quickly.
- LocalStorage failures: Autosave and settings load are wrapped in try/catch to prevent corrupt storage from breaking the app.
- File parsing errors: ResumeImport handles unsupported formats and parsing exceptions, surfacing user-friendly messages.

**Section sources**
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)
- [vite.config.ts:21-24](file://artifacts/job-application-master-profile/vite.config.ts#L21-L24)
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

## Conclusion
This frontend implements a robust, extensible system for capturing user information into a normalized MasterProfile and generating tailored resume/CV documents. It leverages React hooks for stateful workflows, local storage for persistence, and browser APIs plus libraries for file parsing and export. The modular design separates concerns cleanly, making it straightforward to add new questionnaire categories, templates, or export formats.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Development Workflow
- Scripts:
  - dev: Starts Vite dev server with host binding.
  - build: Produces optimized assets to dist/public.
  - serve: Previews production build locally.
  - typecheck: Runs TypeScript checks without emitting.
- Environment:
  - PORT controls dev server port.
  - BASE_PATH sets asset base URL.
- Aliases:
  - @ maps to src for clean imports.
  - @assets maps to attached assets folder.

**Section sources**
- [package.json:6-10](file://artifacts/job-application-master-profile/package.json#L6-L10)
- [vite.config.ts:9-17](file://artifacts/job-application-master-profile/vite.config.ts#L9-L17)
- [vite.config.ts:39-48](file://artifacts/job-application-master-profile/vite.config.ts#L39-L48)

### Routing and Navigation Patterns
- Navigation is state-driven:
  - showLanding, showRoleSelect, showResumeImport, review, showResume, showJobSearchGate control visible screens.
- Category navigation:
  - moveToCategory advances through grouped questions with smooth scrolling.
- Checkpoints:
  - After completing resume categories, a gate prompts opt-in for job-search questionnaire before proceeding.

**Section sources**
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)

### Styling Approach with Tailwind CSS
- Global imports include Google Fonts, Tailwind CSS, animation utilities, and theme overrides.
- Page-specific styles are imported within components (e.g., landing.css, roleSelect.css, resumeImport.css).
- Utility-first classes compose layouts and responsive behavior consistently.

**Section sources**
- [index.css:1-4](file://artifacts/job-application-master-profile/src/index.css#L1-L4)
- [Landing.tsx:3](file://artifacts/job-application-master-profile/src/Landing.tsx#L3)
- [RoleSelect.tsx:4](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L4)
- [ResumeImport.tsx:12](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12)

### Integration with Browser APIs
- LocalStorage:
  - Draft answers saved under a versioned key; settings persisted separately for resume preferences.
- File operations:
  - FileReader and drag-and-drop APIs handle uploads.
  - pdfjs-dist extracts text from PDFs; mammoth extracts text from DOCX.
- Export:
  - jsPDF generates PDFs with headers, sections, and footers.
  - docx builds Word documents with headings, paragraphs, and bullet lists.

**Section sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)
- [resumeParser.ts:80-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L80-L141)
- [resumeMapper.ts:47-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L222)

### Extending the Frontend
- Add new questionnaire categories:
  - Update questionnaire.ts with new semantic mappings and role-specific ordering.
  - Ensure masterProfile.ts maps new fields into MasterProfile.
- Customize resume templates:
  - Extend resumeDocument.ts with new section orders or display logic.
  - Adjust resumeMapper.ts for export formatting if needed.
- Enhance import parsing:
  - Improve resumeParser.ts heuristics to recognize more sections or formats.
- Add new exports:
  - Implement additional export functions in resumeMapper.ts using appropriate libraries.
- Introduce routing:
  - If desired, integrate a router (e.g., Wouter) for URL-based navigation while preserving state synchronization.

[No sources needed since this section provides general guidance]
# Application Architecture

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [error-boundary.tsx](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx)
- [vite.config.ts](file://artifacts/job-application-master-profile/vite.config.ts)
- [tsconfig.json](file://artifacts/job-application-master-profile/tsconfig.json)
- [package.json](file://artifacts/job-application-master-profile/package.json)
- [index.html](file://artifacts/job-application-master-profile/index.html)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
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
This document explains the React application architecture for a resume and job application profile builder. The app guides users through role selection, optional resume import, a guided questionnaire, review, and a live resume/CV builder with export to PDF and Word. It uses local storage for persistence, TypeScript for type safety, Vite for building, and Tailwind CSS for styling. State is managed with React hooks, and routing between screens is handled via component state rather than a client router.

## Project Structure
The frontend lives under artifacts/job-application-master-profile. The entry point mounts the root App inside an error boundary and applies global styles. Screens are co-located with their styles and share data models and utilities in src.

```mermaid
graph TB
HTML["index.html"] --> Main["main.tsx"]
Main --> ErrorBoundary["ErrorBoundary"]
ErrorBoundary --> App["App.tsx"]
App --> Landing["Landing.tsx"]
App --> RoleSelect["RoleSelect.tsx"]
App --> ResumeImport["ResumeImport.tsx"]
App --> ResumeBuilder["ResumeBuilder.tsx"]
App --> MasterProfile["masterProfile.ts"]
App --> Questionnaire["questionnaire.ts"]
App --> ResumeMapper["resumeMapper.ts"]
```

**Diagram sources**
- [index.html:1-25](file://artifacts/job-application-master-profile/index.html#L1-L25)
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [App.tsx:1-800](file://artifacts/job-application-master-profile/src/App.tsx#L1-L800)
- [Landing.tsx:1-247](file://artifacts/job-application-master-profile/src/Landing.tsx#L1-L247)
- [RoleSelect.tsx:1-153](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L1-L153)
- [ResumeImport.tsx:1-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L297)
- [ResumeBuilder.tsx:1-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L313)
- [masterProfile.ts:1-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L733)
- [questionnaire.ts:1-200](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L200)
- [resumeMapper.ts:1-200](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L200)

**Section sources**
- [index.html:1-25](file://artifacts/job-application-master-profile/index.html#L1-L25)
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [package.json:1-85](file://artifacts/job-application-master-profile/package.json#L1-L85)

## Core Components
- App.tsx: Central controller that orchestrates screens, manages user answers, category navigation, progress, job search opt-in, and exports. Persists draft to localStorage and computes a normalized MasterProfile from answers.
- Landing.tsx: Marketing-style landing page that starts the flow.
- RoleSelect.tsx: Audience selection screen that determines which question set to present.
- ResumeImport.tsx: Optional upload path that parses PDF/DOCX resumes into pre-filled answers.
- ResumeBuilder.tsx: Live resume/CV builder with settings, page measurement, tailoring hints, and export to PDF/Word/CSV.
- ErrorBoundary: Catches render errors and provides a recoverable UI.

State management patterns:
- Local state via useState for each screen flag and data (answers, categoryIndex, selectedRole, etc.).
- Derived state via useMemo for computed values like categories, counts, and MasterProfile.
- Side effects via useEffect for autosave to localStorage and settings persistence.
- Controlled inputs with onChange handlers updating answer maps and triggering immediate or debounced saves.

Data model:
- Answers are stored as a map from question id to string.
- masterProfileFromAnswers normalizes answers into a strongly typed MasterProfile used by the resume builder and exports.

**Section sources**
- [App.tsx:1-800](file://artifacts/job-application-master-profile/src/App.tsx#L1-L800)
- [masterProfile.ts:1-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L733)

## Architecture Overview
The app follows a single-page, state-driven routing pattern. App.tsx renders one of several screens based on boolean flags. Data flows downward via props; user actions bubble up via callbacks. A normalized MasterProfile acts as the canonical data layer between questionnaire answers and resume generation.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.tsx"
participant LS as "localStorage"
participant Import as "ResumeImport.tsx"
participant Builder as "ResumeBuilder.tsx"
User->>App : Start / Select Role
App->>LS : Load draft (answers, categoryIndex, role)
App-->>User : Render RoleSelect or ResumeImport
User->>Import : Upload PDF/DOCX (optional)
Import-->>App : Merged answers
App->>LS : Autosave answers + MasterProfile
App-->>User : Navigate to Review or Job Search Gate
User->>App : View Resume
App->>Builder : Render with MasterProfile + Settings
Builder->>LS : Persist settings
Builder-->>User : Export PDF/Word/CSV
```

**Diagram sources**
- [App.tsx:508-800](file://artifacts/job-application-master-profile/src/App.tsx#L508-L800)
- [ResumeImport.tsx:51-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L100)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Detailed Component Analysis

### App.tsx: Central Controller and Flow
Responsibilities:
- Loads and persists draft data to localStorage.
- Manages category-based questionnaire flow with conditional visibility.
- Computes progress metrics and shows a “job search gate” after resume sections.
- Renders Review screen with CSV/Word/PDF downloads.
- Navigates to ResumeBuilder for live preview and exports.

Key behaviors:
- Conditional groups hide/show follow-up questions based on prior answers.
- Auto-focus next question after input to streamline flow.
- Debounced autosave using setTimeout to avoid excessive writes.
- Immediate save on explicit advances to ensure continuity if storage is restricted.

```mermaid
flowchart TD
Start(["App mount"]) --> LoadDraft["Load draft from localStorage"]
LoadDraft --> ShowScreen{"Which screen?"}
ShowScreen --> |Landing| Landing["Render Landing"]
ShowScreen --> |RoleSelect| RoleSel["Render RoleSelect"]
ShowScreen --> |ResumeImport| Import["Render ResumeImport"]
ShowScreen --> |Questionnaire| QFlow["Render current category"]
QFlow --> Advance{"Next action?"}
Advance --> |Next Category| NextCat["Move to next category"]
Advance --> |Last Resume Cat| Gate{"Job search gate?"}
Gate --> |Yes| JobGate["Show JobSearchGate"]
Gate --> |No| Review["Show Review"]
JobGate --> |Continue| MoreQ["Continue to job-search questions"]
JobGate --> |Skip| ResumeView["Open ResumeBuilder"]
Review --> |View Resume| ResumeView
ResumeView --> Export["Export PDF/Word/CSV"]
```

**Diagram sources**
- [App.tsx:61-85](file://artifacts/job-application-master-profile/src/App.tsx#L61-L85)
- [App.tsx:133-168](file://artifacts/job-application-master-profile/src/App.tsx#L133-L168)
- [App.tsx:542-631](file://artifacts/job-application-master-profile/src/App.tsx#L542-L631)
- [App.tsx:653-800](file://artifacts/job-application-master-profile/src/App.tsx#L653-L800)

**Section sources**
- [App.tsx:1-800](file://artifacts/job-application-master-profile/src/App.tsx#L1-L800)

### ResumeImport.tsx: File Parsing and Pre-fill
Responsibilities:
- Accepts drag-and-drop or file input for PDF/DOCX.
- Extracts text, parses structured fields, and builds a preview list.
- Converts parsed fields back into answers to merge with existing draft.

Processing logic:
- Validates file type and handles errors gracefully.
- Shows loading state while parsing and displays identified fields for review.
- On continue, reconstructs answers from the preview and returns to App.

```mermaid
sequenceDiagram
participant U as "User"
participant RI as "ResumeImport.tsx"
participant RP as "resumeParser"
participant A as "App.tsx"
U->>RI : Drop/select PDF/DOCX
RI->>RP : extractTextFromFile(file)
RP-->>RI : raw text
RI->>RP : parseResumeText(text)
RP-->>RI : parsed fields
RI-->>U : Preview fields
U->>RI : Continue
RI->>A : onUpload(answers)
A-->>U : Resume questionnaire or Review
```

**Diagram sources**
- [ResumeImport.tsx:51-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L100)
- [ResumeImport.tsx:121-283](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L121-L283)

**Section sources**
- [ResumeImport.tsx:1-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L297)

### ResumeBuilder.tsx: Live Document Studio
Responsibilities:
- Builds a ResumeDocument from MasterProfile and settings.
- Measures content height to paginate blocks across pages.
- Persists settings to localStorage.
- Exports to PDF and Word via resumeMapper.
- Provides tailoring feedback based on target title and optional job description.

Page measurement:
- Uses ResizeObserver and requestAnimationFrame to measure block heights and split into pages.
- Maintains page index and navigational controls.

```mermaid
classDiagram
class ResumeBuilder {
+mode : "resume" | "cv"
+settings : ResumeSettings
+page : number
+doc : ResumeDocument
+pages : ResumeBlock[][]
+relevance : Relevance[]
+buildResumeBlocks(doc, mode, settings)
+toggleSection(key)
+updateSetting(key, value)
}
class ResumePaper {
+doc : ResumeDocument
+mode : "resume" | "cv"
+settings : ResumeSettings
+page : number
+blocks : ResumeBlock[]
}
ResumeBuilder --> ResumePaper : "renders"
```

**Diagram sources**
- [ResumeBuilder.tsx:57-120](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L120)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)

**Section sources**
- [ResumeBuilder.tsx:1-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L313)

### Error Handling Strategy
- Global error boundary wraps the entire app to catch rendering errors and provide a fallback UI with a reset action.
- Root render config logs caught errors without surfacing them to dev overlays.
- File parsing and storage operations use try/catch to prevent crashes and degrade gracefully.

```mermaid
sequenceDiagram
participant R as "React Root"
participant EB as "ErrorBoundary"
participant C as "Child Component"
R->>EB : Render <App />
EB->>C : Render children
C-->>EB : Throw error
EB-->>R : Fallback UI with reset
R-->>User : Recoverable error state
```

**Diagram sources**
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [error-boundary.tsx:1-107](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L1-L107)

## Dependency Analysis
High-level dependencies:
- App depends on screens and shared modules: questionnaire, masterProfile, resumeMapper.
- ResumeImport depends on resumeParser for extraction and mapping.
- ResumeBuilder depends on resumeDocument types and resumeMapper for exports.
- Build tooling includes Vite plugins for React, Tailwind, runtime error overlay, and optional Replit dev tools.

```mermaid
graph LR
App["App.tsx"] --> QS["questionnaire.ts"]
App --> MP["masterProfile.ts"]
App --> RM["resumeMapper.ts"]
App --> RS["RoleSelect.tsx"]
App --> LI["Landing.tsx"]
App --> RI["ResumeImport.tsx"]
App --> RB["ResumeBuilder.tsx"]
RI --> RP["resumeParser.ts"]
RB --> RD["resumeDocument.ts"]
RB --> RO["resumeOptimizer.ts"]
```

**Diagram sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [ResumeImport.tsx:13-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L13-L19)
- [ResumeBuilder.tsx:1-17](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L17)

**Section sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [ResumeImport.tsx:1-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L297)
- [ResumeBuilder.tsx:1-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L313)

## Performance Considerations
- Debounced autosave: App throttles localStorage writes to reduce I/O overhead.
- Computed state: useMemo prevents unnecessary recalculations of categories, counts, and MasterProfile.
- Efficient pagination: ResumeBuilder measures DOM nodes once per change and batches updates via requestAnimationFrame and ResizeObserver.
- Minimal re-renders: Screen flags in App control rendering of large components conditionally.
- Storage resilience: Try/catch around localStorage ensures UI remains functional even when storage is restricted.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Storage quota exceeded or blocked: Autosave catches exceptions; the app continues but may not persist changes. Clearing browser data can resolve stale entries.
- Unsupported file format: ResumeImport validates PDF/DOCX and shows an error message; accept only supported types.
- Corrupt settings: ResumeBuilder loads default settings if stored JSON is invalid, preventing startup failure.
- Runtime errors: ErrorBoundary displays a friendly fallback and allows resetting to recover.

**Section sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)
- [error-boundary.tsx:38-65](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L38-L65)

## Conclusion
The application uses a clear, modular architecture centered around a single controller component that coordinates screens and data. Strong typing via TypeScript, robust error boundaries, and thoughtful performance optimizations make it maintainable and resilient. Extending the app involves adding new questionnaire categories, integrating additional parsers, or enhancing the resume builder’s templates and export options.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Vite Build Configuration and Development Workflow
- Entry: index.html loads main.tsx.
- Plugins: React, Tailwind, runtime error overlay, optional Replit dev tools.
- Aliases: @ resolves to src; @assets resolves to attached assets.
- Dev server: configurable port, strict host, allowed hosts, and filesystem access.
- Build output: dist/public directory.

Scripts:
- dev: start development server.
- build: production build.
- serve: preview built output.
- typecheck: run TypeScript checks.

**Section sources**
- [vite.config.ts:1-71](file://artifacts/job-application-master-profile/vite.config.ts#L1-L71)
- [package.json:6-11](file://artifacts/job-application-master-profile/package.json#L6-L11)
- [index.html:1-25](file://artifacts/job-application-master-profile/index.html#L1-L25)

### TypeScript Setup
- Extends base tsconfig.
- Includes src/**/*, excludes node_modules and tests.
- JSX preserved for Vite pipeline.
- Module resolution set to bundler; types include node and vite/client.
- Path alias @ mapped to src.

**Section sources**
- [tsconfig.json:1-23](file://artifacts/job-application-master-profile/tsconfig.json#L1-L23)

### Routing and Navigation Patterns
- No client-side router; navigation is driven by boolean flags in App state.
- Flow: Landing -> RoleSelect -> ResumeImport (optional) -> Questionnaire -> Review -> ResumeBuilder.
- Back navigation resets relevant flags and scrolls to top for consistent UX.

**Section sources**
- [App.tsx:653-800](file://artifacts/job-application-master-profile/src/App.tsx#L653-L800)

### Browser APIs Integration
- LocalStorage: Used for draft persistence and resume settings.
- File API: Drag-and-drop and file input for resume uploads.
- DOM APIs: Creating anchors for CSV download, scrolling behavior, and focus management.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [ResumeImport.tsx:86-91](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L86-L91)

### Extending the Frontend
Adding features:
- New questionnaire categories: Add entries in questionnaire and update conditional groups in App.
- New roles: Extend RoleId and roleOptions in RoleSelect; ensure role-specific categories exist.
- Additional parsers: Integrate new file formats in ResumeImport and map outputs to AnswerMap.
- Resume templates: Extend template options in ResumeBuilder and adjust PDF/Word generation in resumeMapper.

Customizing functionality:
- Styling: Update CSS modules/stylesheets per screen.
- Persistence: Adjust STORAGE_KEY or migration logic in loadDraft.
- Validation: Enhance field detection and case sensitivity rules in App helpers.

[No sources needed since this section provides general guidance]
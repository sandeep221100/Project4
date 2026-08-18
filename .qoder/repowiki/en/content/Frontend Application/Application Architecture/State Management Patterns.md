# State Management Patterns

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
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

## Introduction
This document explains the React state management patterns used across the application, focusing on:
- Local component state with useState for UI and workflow state
- Computed values with useMemo to avoid unnecessary recalculations
- Side effects and persistence with useEffect and localStorage
- The AnswerMap data structure for questionnaire responses
- MasterProfile normalization from raw answers into a stable schema
- Draft persistence and synchronization between components
- Conditional state updates and performance optimizations through memoization

The goal is to help both technical and non-technical readers understand how user input flows through the app, how it is persisted, and how derived views are efficiently computed.

## Project Structure
At a high level:
- App.tsx orchestrates the questionnaire flow, holds global draft state, persists drafts, and renders subcomponents based on current screen state.
- masterProfile.ts defines the normalized MasterProfile schema and provides functions to normalize answers and build a profile from them.
- questionnaire.ts defines question metadata, categories, and role-specific ordering.
- ResumeBuilder.tsx manages resume settings and rendering, persisting settings to localStorage.
- ResumeImport.tsx handles file upload, parsing, and merging parsed answers back into the main flow.
- resumeMapper.ts exports mapping utilities and download helpers that consume the normalized profile.

```mermaid
graph TB
App["App.tsx"] --> Questionnaire["Questionnaire (categories, questions)"]
App --> MasterProfile["masterProfile.ts"]
App --> ResumeBuilder["ResumeBuilder.tsx"]
App --> ResumeImport["ResumeImport.tsx"]
ResumeBuilder --> ResumeMapper["resumeMapper.ts"]
App --> ResumeMapper
```

**Diagram sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [masterProfile.ts:1-20](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L20)
- [questionnaire.ts:1-10](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L10)
- [ResumeBuilder.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L20)
- [ResumeImport.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L20)
- [resumeMapper.ts:1-25](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L25)

**Section sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [masterProfile.ts:1-20](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L20)
- [questionnaire.ts:1-10](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L10)
- [ResumeBuilder.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L20)
- [ResumeImport.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L20)
- [resumeMapper.ts:1-25](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L25)

## Core Components
- App.tsx: Central state container for the questionnaire and review flow. It uses useState for answers, category navigation, role selection, job search opt-in, and UI flags. It computes derived values with useMemo and persists changes via useEffect and immediate writes on key actions.
- masterProfile.ts: Defines the canonical MasterProfile type and exposes functions to normalize answer maps and build a normalized profile from answers.
- questionnaire.ts: Provides question definitions, category groupings, and role-based ordering. Used by App to render the correct set of questions and compute progress.
- ResumeBuilder.tsx: Owns resume settings and preview state; persists settings to localStorage; computes pages and relevance using useMemo/useLayoutEffect.
- ResumeImport.tsx: Manages upload mode, parsing status, and merges parsed answers into the parent flow.
- resumeMapper.ts: Exports mapping and export utilities consumed by App and ResumeBuilder.

Key state patterns:
- Local vs global: App holds the authoritative draft (answers, categoryIndex, selectedRole, jobSearchOptIn). Subcomponents receive callbacks to update this central state.
- Derived state: useMemo for masterProfile, categories, relevant/answered counts, resume blocks, page layout, and relevance analysis.
- Persistence: useEffect autosaves draft to localStorage; immediate saves on critical transitions; ResumeBuilder persists settings separately.

**Section sources**
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [ResumeBuilder.tsx:122-195](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L195)
- [ResumeImport.tsx:32-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L100)
- [resumeMapper.ts:42-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L45)

## Architecture Overview
The application follows a unidirectional data flow:
- User interactions update local component state or call parent-provided handlers.
- App consolidates state and triggers side effects (persistence, navigation).
- Derived data is computed with useMemo to minimize re-renders.
- Normalized MasterProfile is built from answers and passed down to consumers like ResumeBuilder.

```mermaid
sequenceDiagram
participant U as "User"
participant A as "App.tsx"
participant Q as "questionnaire.ts"
participant M as "masterProfile.ts"
participant LS as "localStorage"
participant RB as "ResumeBuilder.tsx"
U->>A : Update answer / navigate
A->>A : setAnswers / setCategoryIndex
A->>LS : Persist draft (immediate or debounced)
A->>M : masterProfileFromAnswers(answers)
M-->>A : MasterProfile
A->>RB : Pass profile + settings
RB->>RB : useMemo(doc, blocks, relevance)
RB->>LS : Persist settings
```

**Diagram sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [ResumeBuilder.tsx:133-195](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L133-L195)

## Detailed Component Analysis

### App.tsx: Central State Orchestrator
Responsibilities:
- Holds draft state: answers (AnswerMap), categoryIndex, selectedRole, jobSearchOptIn, and UI flags.
- Computes derived values: masterProfile, categories, relevant/answered counts, resumeCategoryCount.
- Persists draft to localStorage via an effect and immediate writes on key transitions.
- Controls conditional flows: job search gate after resume categories, review screen, resume builder view.

State synchronization:
- Answers are updated via a helper that returns a new map with the changed questionId.
- Category navigation scrolls to top and focuses next question when applicable.
- Job search opt-in is stored and influences whether optional sections are shown.

Conditional state updates:
- When advancing past the last resume category, shows the job search gate if not yet opted in.
- After opting in or skipping, navigates to next section or opens resume builder.

Performance optimizations:
- useMemo for masterProfile, categories, relevant/answered counts, and resumeCategoryCount.
- Debounced autosave via setTimeout to reduce localStorage writes.

Persistence:
- loadDraft normalizes legacy formats and initializes state.
- Autosave effect serializes versioned envelope including answers, masterProfile, categoryIndex, selectedRole, and jobSearchOptIn.
- Immediate save on answer advancement ensures resilience if storage is restricted.

```mermaid
flowchart TD
Start(["User interaction"]) --> Update["Update answers/category/role"]
Update --> Compute["Compute derived values<br/>useMemo(masterProfile, categories, counts)"]
Compute --> Persist{"Is critical action?"}
Persist --> |Yes| SaveImmediate["Save to localStorage immediately"]
Persist --> |No| ScheduleSave["Schedule autosave via setTimeout"]
SaveImmediate --> NextStep["Navigate or show next screen"]
ScheduleSave --> NextStep
NextStep --> End(["Render UI"])
```

**Diagram sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [App.tsx:591-631](file://artifacts/job-application-master-profile/src/App.tsx#L591-L631)

**Section sources**
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [App.tsx:591-631](file://artifacts/job-application-master-profile/src/App.tsx#L591-L631)

### masterProfile.ts: Normalization and Schema
Responsibilities:
- Defines the canonical MasterProfile types for contact, identity, experience, education, skills, certifications, projects, achievements, publications, leadership/volunteering, languages, memberships, additional info, and non-resume data.
- Maps questionnaire IDs to semantic fields and then to normalized paths.
- Provides normalizeAnswerMap to ensure consistent keys and string values.
- Builds MasterProfile from answers, handling lists, arrays, and optional sections.

Complex transformations:
- Lists are split by newlines and bullet-like separators and filtered for empty entries.
- Experience entries are conditionally included only if any field is present.
- Languages are paired by index with proficiency entries.
- Non-resume data aggregates multiple question groups into structured objects.

Best practices:
- Single source of truth for mappings ensures consistency across UI and exports.
- Defensive parsing avoids crashes on malformed inputs.

**Section sources**
- [masterProfile.ts:9-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L383)
- [masterProfile.ts:385-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L456)
- [masterProfile.ts:458-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L458-L598)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

### questionnaire.ts: Categories and Role-Based Ordering
Responsibilities:
- Defines human-readable labels for sections.
- Generates QuestionnaireQuestion list from semantic mappings.
- Groups questions by category and builds role-specific sequences.
- Provides resumeCategoryCount to determine where the “resume complete” checkpoint occurs.

Integration points:
- App uses categoriesForRole to select which questions to show based on selectedRole.
- App uses resumeCategoryCount to decide when to show the job search gate.

**Section sources**
- [questionnaire.ts:14-45](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L45)
- [questionnaire.ts:214-245](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L245)
- [questionnaire.ts:247-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L306)

### ResumeBuilder.tsx: Settings, Preview, and Page Layout
Responsibilities:
- Manages resume mode (resume/CV), settings (template, length, date format, target title, summary, job description), and page navigation.
- Computes resume document and blocks with useMemo.
- Uses useLayoutEffect to measure content and paginate blocks based on available height.
- Persists settings to localStorage and adjusts page index when pageCount changes.

Performance considerations:
- Memoize doc, blocks, and relevance to avoid recomputation on unrelated state changes.
- Measure once per layout change and guard against redundant page updates.

**Section sources**
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)
- [ResumeBuilder.tsx:57-70](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L70)
- [ResumeBuilder.tsx:122-195](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L195)
- [ResumeBuilder.tsx:197-212](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L197-L212)

### ResumeImport.tsx: Upload, Parsing, and Merge
Responsibilities:
- Handles file selection/drag-and-drop, validates format, extracts text, parses fields, and shows preview.
- On continue, reconstructs AnswerMap from parsed fields and passes to parent via onUpload.
- Maintains local states for mode, file name, processing status, error, preview, and drag-over.

Integration points:
- Parent (App) merges imported answers into existing draft and proceeds to questionnaire or review.

**Section sources**
- [ResumeImport.tsx:32-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L100)
- [ResumeImport.tsx:121-284](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L121-L284)

### resumeMapper.ts: Mapping and Export Utilities
Responsibilities:
- Exposes defaultResumeSettings, mapMasterProfileToResumeDocument, resumeSections, and entry display helpers.
- Provides PDF and DOCX export functions that consume the normalized resume document.

Integration points:
- App and ResumeBuilder use these to generate downloadable documents.

**Section sources**
- [resumeMapper.ts:1-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L45)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)

## Dependency Analysis
High-level dependencies:
- App depends on questionnaire for categories/questions and on masterProfile for normalization.
- ResumeBuilder depends on resumeMapper for document generation and on resumeOptimizer for relevance analysis.
- ResumeImport depends on resumeParser to extract fields and produce AnswerMap.
- All components rely on localStorage for persistence.

```mermaid
graph LR
App["App.tsx"] --> Q["questionnaire.ts"]
App --> MP["masterProfile.ts"]
App --> RM["resumeMapper.ts"]
RB["ResumeBuilder.tsx"] --> RM
RB --> RO["resumeOptimizer.ts"]
RI["ResumeImport.tsx"] --> RP["resumeParser.ts"]
```

**Diagram sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [ResumeBuilder.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L20)
- [ResumeImport.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L20)

**Section sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [ResumeBuilder.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L20)
- [ResumeImport.tsx:1-20](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L20)

## Performance Considerations
- Memoization:
  - useMemo for masterProfile, categories, relevant/answered counts, resume document, blocks, and relevance analysis reduces unnecessary recalculations.
- Debounced persistence:
  - Autosave uses setTimeout to batch writes and avoid excessive localStorage operations.
- Efficient pagination:
  - useLayoutEffect measures DOM heights and paginates blocks only when necessary, guarding against redundant updates.
- Conditional rendering:
  - Visible questions are filtered based on conditional groups and answers to limit UI work.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- Corrupt or missing localStorage:
  - loadDraft safely parses and falls back to defaults; ResumeBuilder’s settings loader catches parse errors and resets to defaults.
- Storage quota exceeded:
  - Immediate saves catch exceptions; autosave remains a fallback. Consider clearing old drafts or reducing payload size.
- Inconsistent state after import:
  - Ensure imported answers are merged into existing answers rather than replacing them entirely.
- Stale computed values:
  - Verify useMemo dependencies include all inputs that affect derived data (e.g., answers, settings).

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)

## Conclusion
The application employs a clear separation of concerns:
- Centralized draft state in App with robust persistence and derived computations.
- Strong normalization layer in masterProfile ensuring consistent downstream consumption.
- Efficient memoization and measured pagination in ResumeBuilder for responsive previews.
- Flexible import flow that merges parsed data without disrupting the single source of truth.

These patterns maintain consistency, optimize performance, and provide a resilient user experience across sessions and devices.
# State Management

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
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
This document explains the frontend state management approach for the job application master profile application. It focuses on a React hooks-based pattern using useState and useEffect to manage local UI state, synchronize with browser localStorage, persist drafts across sessions, and normalize user answers into a canonical MasterProfile structure. It also covers conditional question visibility, form validation helpers, draft saving mechanisms, error handling for storage operations, and performance considerations for large datasets.

## Project Structure
The application is a single-page React app centered around App.tsx as the root component. Supporting modules provide:
- Questionnaire definitions and role-specific category ordering
- Normalization from questionnaire answers to a typed MasterProfile
- Resume builder and export utilities
- Role selection and import flows that feed into the same state model

```mermaid
graph TB
A["App.tsx"] --> B["questionnaire.ts"]
A --> C["masterProfile.ts"]
A --> D["ResumeBuilder.tsx"]
A --> E["RoleSelect.tsx"]
A --> F["Landing.tsx"]
A --> G["ResumeImport.tsx"]
D --> H["resumeMapper.ts"]
A --> I["localStorage (draft persistence)"]
D --> J["localStorage (resume settings)"]
```

**Diagram sources**
- [App.tsx:1-800](file://artifacts/job-application-master-profile/src/App.tsx#L1-L800)
- [questionnaire.ts:1-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L306)
- [masterProfile.ts:1-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L733)
- [ResumeBuilder.tsx:1-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L313)
- [resumeMapper.ts:1-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L222)

**Section sources**
- [App.tsx:1-800](file://artifacts/job-application-master-profile/src/App.tsx#L1-L800)
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)

## Core Components
- App.tsx: Central state container for the questionnaire flow, including answers, current category index, selected role, job search opt-in, review mode, resume preview toggles, and save status. It persists a versioned draft to localStorage and computes derived data like progress metrics and the normalized MasterProfile.
- masterProfile.ts: Defines the canonical MasterProfile type and mapping rules from questionnaire IDs to semantic fields. Provides normalization utilities and a function to build MasterProfile from raw answers.
- questionnaire.ts: Defines the full set of questions, categories, and role-specific ordering. Supplies helpers to compute visible questions and category counts.
- ResumeBuilder.tsx: Owns resume settings state, renders a live preview, paginates content by measuring DOM heights, and persists settings to localStorage.
- RoleSelect.tsx, Landing.tsx, ResumeImport.tsx: Flow components that update App.tsx state via callbacks and integrate with the shared answer map and MasterProfile pipeline.

Key state concepts:
- AnswerMap: Record<number, string> keyed by question id; persisted and migrated across versions.
- Draft envelope: Versioned object containing answers, categoryIndex, selectedRole, jobSearchOptIn, and optional masterProfile snapshot.
- MasterProfile: Normalized, strongly-typed representation used by resume builders and exports.

**Section sources**
- [App.tsx:27-80](file://artifacts/job-application-master-profile/src/App.tsx#L27-L80)
- [masterProfile.ts:9-15](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L15)
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)

## Architecture Overview
The application follows a unidirectional data flow:
- User interactions update local state via useState setters.
- Derived values are computed with useMemo for performance.
- Side effects persist changes to localStorage with debounced autosave and immediate saves on explicit actions.
- The normalized MasterProfile is recomputed from answers and consumed by resume views and exports.

```mermaid
sequenceDiagram
participant U as "User"
participant A as "App.tsx"
participant Q as "questionnaire.ts"
participant M as "masterProfile.ts"
participant LS as "localStorage"
U->>A : "Answer a question"
A->>A : "setAnswers(prev => updated)"
A->>LS : "Autosave draft (debounced)"
A->>M : "masterProfileFromAnswers(answers)"
M-->>A : "MasterProfile"
A->>A : "Render UI with derived values"
Note over A,LS : "Versioned draft stored under a stable key"
```

**Diagram sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

## Detailed Component Analysis

### App.tsx: Central State and Persistence
- Local state includes answers, categoryIndex, selectedRole, jobSearchOptIn, view flags (landing, role select, resume import, review, resume), pages modal, and saveState.
- loadDraft reads from localStorage, normalizes legacy or current formats, and returns a safe default if parsing fails.
- Autosave effect writes a versioned draft to localStorage with a short debounce to avoid excessive writes. Immediate writes occur on explicit advances to keep UI responsive.
- Conditional logic:
  - visibleForQuestion filters questions based on yes/no gates defined in conditionalGroups.
  - fieldType and isLongAnswer determine input types and rendering.
  - isCaseSensitive influences styling and behavior for certain inputs.
- Progress calculations use filtered visible questions to compute answered vs relevant counts and percentages.
- Navigation handles job-search gate boundary after resume categories and transitions to review or next category.

```mermaid
flowchart TD
Start(["User interaction"]) --> Update["Update answers via setState"]
Update --> Debounce{"Autosave timer active?"}
Debounce --> |No| SaveTimer["Start debounce timer"]
Debounce --> |Yes| SkipSave["Skip duplicate save"]
SaveTimer --> Persist["Write versioned draft to localStorage"]
Persist --> Recompute["Recompute MasterProfile and progress"]
Recompute --> Render["Re-render UI"]
SkipSave --> Render
```

**Diagram sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-631](file://artifacts/job-application-master-profile/src/App.tsx#L593-L631)

**Section sources**
- [App.tsx:27-80](file://artifacts/job-application-master-profile/src/App.tsx#L27-L80)
- [App.tsx:133-140](file://artifacts/job-application-master-profile/src/App.tsx#L133-L140)
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [App.tsx:562-631](file://artifacts/job-application-master-profile/src/App.tsx#L562-L631)

### masterProfile.ts: Normalization and Mapping
- QUESTION_SEMANTIC_MAPPINGS maps each questionnaire id to a semantic field path and a normalized MasterProfile field.
- normalizeAnswerMap ensures stored answers conform to the expected numeric-keyed record.
- masterProfileFromAnswers builds a fully typed MasterProfile, aggregating lists, filtering empty entries, and composing nested structures like experience, education, skills, certifications, projects, achievements, publications, leadership/volunteering, languages, memberships, and non-resume sections.
- Utility functions handle list splitting, presence checks, and building empty structures for optional sections.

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
+memberships[]
+additionalProfessionalInformation
+nonResume
}
class QuestionSemanticMapping {
+questionId
+semanticField
+masterProfileField
}
MasterProfile <.. QuestionSemanticMapping : "built from"
```

**Diagram sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [masterProfile.ts:11-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L11-L22)

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

### questionnaire.ts: Categories and Visibility
- Defines human-readable labels for sections and constructs QuestionnaireQuestion objects from mappings.
- Groups questions into categories and provides role-specific ordering for resume sections and optional job-search sections.
- Exposes resumeCategoryCount to help App.tsx insert the “resume complete” checkpoint at the right point.

```mermaid
flowchart TD
Q["questionnaire.ts"] --> RQ["roleQuestionnaires"]
RQ --> CAT["categoriesForRole(role)"]
CAT --> VIS["visibleForQuestion(id, answers)"]
VIS --> UI["UI renders only visible questions"]
```

**Diagram sources**
- [questionnaire.ts:214-221](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L221)
- [questionnaire.ts:238-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L238-L297)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)

**Section sources**
- [questionnaire.ts:14-45](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L45)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)

### ResumeBuilder.tsx: Settings State and Page Pagination
- Loads and persists resume settings to localStorage with a separate key.
- Builds a ResumeDocument from MasterProfile and settings, then measures DOM blocks to paginate content dynamically.
- Updates page index when total pages change and allows toggling sections and target title for tailored resumes.

```mermaid
sequenceDiagram
participant RB as "ResumeBuilder.tsx"
participant LS as "localStorage"
participant MD as "masterProfile.ts"
participant RM as "resumeMapper.ts"
RB->>LS : "loadSettings()"
RB->>MD : "mapMasterProfileToResumeDocument(profile, settings)"
MD-->>RB : "ResumeDocument"
RB->>RB : "measure blocks and paginate"
RB->>LS : "persist settings on change"
```

**Diagram sources**
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)
- [ResumeBuilder.tsx:138-195](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L138-L195)
- [resumeMapper.ts:42-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L45)

**Section sources**
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:122-195](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L195)

### RoleSelect.tsx, Landing.tsx, ResumeImport.tsx: Flow Integration
- RoleSelect updates selectedRole in App.tsx, which drives category selection and resume order.
- Landing initiates the flow and navigates to role selection.
- ResumeImport parses uploaded files, previews extracted fields, and merges parsed answers into the global answer map before continuing to the questionnaire.

**Section sources**
- [RoleSelect.tsx:6-65](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L65)
- [Landing.tsx:13-33](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L33)
- [ResumeImport.tsx:32-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L100)

## Dependency Analysis
- App.tsx depends on:
  - questionnaire.ts for categories, role ordering, and question metadata
  - masterProfile.ts for normalization and MasterProfile construction
  - resumeMapper.ts for resume generation and exports
  - localStorage for draft persistence
- ResumeBuilder.tsx depends on:
  - masterProfile.ts indirectly through resumeMapper.ts
  - localStorage for settings persistence
- main.tsx wraps App.tsx with an ErrorBoundary and custom error handler.

```mermaid
graph LR
App["App.tsx"] --> Q["questionnaire.ts"]
App --> MP["masterProfile.ts"]
App --> RM["resumeMapper.ts"]
App --> LS["localStorage"]
RB["ResumeBuilder.tsx"] --> RM
RB --> LS
Main["main.tsx"] --> App
```

**Diagram sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [ResumeBuilder.tsx:1-17](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L17)
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)

**Section sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [ResumeBuilder.tsx:1-17](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L17)
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)

## Performance Considerations
- Memoization:
  - useMemo for initial draft loading, MasterProfile computation, category selection, resume count, and relevant/answered counts reduces unnecessary recalculations.
- Debounced persistence:
  - Autosave uses a timeout to batch writes to localStorage, minimizing I/O overhead during rapid typing.
- Efficient filtering:
  - Visible question computations filter against the full questionnaire once per render cycle and reuse results for progress and navigation.
- Resume pagination:
  - Uses requestAnimationFrame and ResizeObserver to measure block heights and paginate without blocking the main thread.
- Large datasets:
  - For very long answer sets, consider batching updates and avoiding heavy computations inside tight loops. The current design keeps heavy work in pure functions and memoized contexts.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Storage errors:
  - Autosave catches exceptions and falls back gracefully; the UI remains usable even if localStorage is unavailable or quota exceeded.
  - Resume settings loader catches parse errors and resets to defaults so resume viewing is not blocked.
- Corrupt or legacy data:
  - normalizeAnswerMap ensures stored answers conform to the expected format, allowing migration from older versions without breaking the app.
- Import failures:
  - ResumeImport shows clear error messages for unsupported file types and parsing failures, allowing users to retry or proceed manually.
- Resetting state:
  - Clearing the profile removes the stored draft and resets all UI state to initial values.

**Section sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

## Conclusion
The application employs a robust, hooks-based state management strategy centered on a versioned draft persisted to localStorage and a normalized MasterProfile that decouples user input from downstream consumers like resume builders and exporters. Conditional visibility, input typing, and validation helpers ensure a smooth questionnaire experience. Robust error handling and performance optimizations make the system resilient and efficient, even with large datasets. The modular separation between questionnaire, normalization, and resume generation enables maintainability and future extensibility.
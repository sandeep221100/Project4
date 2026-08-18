# Main Application Structure

<cite>
**Referenced Files in This Document**
- [main.tsx](file://artifacts/job-application-master-profile/src/main.tsx)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [error-boundary.tsx](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx)
- [Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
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
This document explains the main application structure centered on App.tsx and main.tsx. It details how App.tsx acts as the central controller for application state, component rendering, user flow navigation, and global event handling. It also documents the entry point configuration in main.tsx, including React root setup and initial rendering, and describes the application lifecycle from initialization through user interactions to cleanup. Error boundaries, loading states, and storage persistence are covered with concrete examples of how the app coordinates between screens and manages global state transitions.

## Project Structure
At a high level:
- main.tsx bootstraps the React application, mounts the root, and wraps the app in an error boundary.
- App.tsx is the central orchestrator that renders different screens based on user flow state (landing, role selection, resume import, questionnaire builder, review, resume preview).
- Supporting components include Landing.tsx, RoleSelect.tsx, ResumeImport.tsx, ResumeBuilder.tsx, and a reusable ErrorBoundary component.
- Questionnaire data and category mapping drive dynamic question rendering and conditional visibility.

```mermaid
graph TB
A["main.tsx"] --> B["ErrorBoundary"]
B --> C["App.tsx"]
C --> D["Landing.tsx"]
C --> E["RoleSelect.tsx"]
C --> F["ResumeImport.tsx"]
C --> G["ResumeBuilder.tsx"]
C --> H["Questionnaire UI<br/>Categories & Questions"]
C --> I["Review Screen"]
C --> J["Job Search Gate"]
C --> K["Category Jump Panel"]
```

**Diagram sources**
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)
- [App.tsx:508-879](file://artifacts/job-application-master-profile/src/App.tsx#L508-L879)

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [App.tsx:1-879](file://artifacts/job-application-master-profile/src/App.tsx#L1-L879)

## Core Components
- main.tsx: Creates the React root, configures error capture behavior, and renders the app inside an ErrorBoundary.
- App.tsx: Holds all global state (answers, selected role, current category index, flags for screens), persists data to localStorage, computes derived values (master profile, progress metrics), and controls navigation between screens.
- ErrorBoundary: Captures runtime errors within its subtree, shows a fallback UI, and exposes reset functionality.
- Supporting screens: Landing.tsx, RoleSelect.tsx, ResumeImport.tsx, ResumeBuilder.tsx render specific flows and communicate back to App.tsx via callbacks.

Key responsibilities:
- Centralized state management for answers, role selection, and screen visibility.
- Conditional rendering based on user flow state.
- Autosave to localStorage with debounced effect and immediate save on answer updates.
- Computed progress and category visibility logic.
- Navigation helpers to move between categories and screens.

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)
- [App.tsx:508-879](file://artifacts/job-application-master-profile/src/App.tsx#L508-L879)
- [error-boundary.tsx:67-107](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L107)

## Architecture Overview
The application follows a single-root React architecture with a top-level error boundary. App.tsx maintains a cohesive state machine for user flow:
- Initialization: Load draft from localStorage; compute categories based on selected role.
- User flow: Landing → Role Select → Resume Import → Questionnaire Builder → Job Search Gate (optional) → Review → Resume Preview.
- Persistence: Debounced autosave to localStorage; immediate save on answer changes.
- Navigation: Controlled by boolean flags and category index; includes modal panels for page jumping and reset confirmation.

```mermaid
sequenceDiagram
participant Root as "React Root"
participant EB as "ErrorBoundary"
participant App as "App.tsx"
participant LS as "localStorage"
participant UI as "Screen Components"
Root->>EB : Render <App />
EB-->>Root : Mounted
App->>LS : loadDraft()
LS-->>App : Draft {answers, categoryIndex, selectedRole}
App->>UI : Render Landing / RoleSelect / Import / Builder
UI-->>App : Callbacks (onStart, onSelect, onUpload, onChange)
App->>LS : Save draft (debounced + immediate on change)
App->>App : Advance categories / show gate / review / resume
App-->>UI : Re-render with updated state
```

**Diagram sources**
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-631](file://artifacts/job-application-master-profile/src/App.tsx#L593-L631)

## Detailed Component Analysis

### Entry Point: main.tsx
- Creates the React root with createRoot and attaches it to the DOM element #root.
- Configures onCaughtError to log caught errors without surfacing them to dev overlays.
- Wraps App in ErrorBoundary to isolate component errors and provide recovery UI.

Lifecycle highlights:
- Mounting: Renders once at startup.
- Error handling: Any child error triggers ErrorBoundary fallback.
- Cleanup: Not explicitly implemented here; relies on React’s unmount behavior.

**Section sources**
- [main.tsx:1-18](file://artifacts/job-application-master-profile/src/main.tsx#L1-L18)

### Central Controller: App.tsx
State and screens:
- Global state includes answers map, category index, selected role, flags for landing, role select, resume import, review, resume preview, job search gate, pages panel, save state, and reset dialog.
- Derived computations: masterProfile, categories for role, resume category count, relevant question counts, answered counts.

Navigation and flow control:
- Conditional rendering switches between Landing, RoleSelect, ResumeImport, Questionnaire Builder, JobSearchGate, Review, and ResumeBuilder.
- Category advancement logic handles conditional gates and final review transition.
- Back navigation resets category index when possible.

Persistence and events:
- Autosave effect writes draft to localStorage with a debounce timer; immediate saves occur on answer updates.
- Keyboard handling advances focus to next visible question or moves to next category.
- Scroll-to-top behaviors ensure consistent UX across navigation.

Error handling:
- Local try/catch around localStorage operations to avoid crashes if storage is restricted.
- Reset clears all persisted state and resets flags.

Examples of coordination:
- From RoleSelect: onSelect sets role, resets related flags, and opens ResumeImport.
- From ResumeImport: onUpload merges imported answers into state and proceeds to builder.
- From Questionnaire: handleAdvanceQuestion updates answers, focuses next question, and navigates to next category or gate/review.
- From Review: actions trigger downloads (CSV, PDF, Word) and open resume preview.

```mermaid
flowchart TD
Start(["App mounted"]) --> LoadDraft["Load draft from localStorage"]
LoadDraft --> Compute["Compute categories & derived state"]
Compute --> ShowLanding{"showLanding?"}
ShowLanding --> |Yes| Landing["Render Landing"]
ShowLanding --> |No| RoleFlow{"showRoleSelect?"}
RoleFlow --> |Yes| RoleSelect["Render RoleSelect"]
RoleFlow --> |No| ImportFlow{"showResumeImport?"}
ImportFlow --> |Yes| ResumeImport["Render ResumeImport"]
ImportFlow --> |No| Builder{"Current category exists?"}
Builder --> |Yes| BuilderUI["Render Questionnaire Builder"]
Builder --> |No| End(["Idle"])
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:508-539](file://artifacts/job-application-master-profile/src/App.tsx#L508-L539)
- [App.tsx:653-711](file://artifacts/job-application-master-profile/src/App.tsx#L653-L711)
- [App.tsx:711-879](file://artifacts/job-application-master-profile/src/App.tsx#L711-L879)

**Section sources**
- [App.tsx:508-879](file://artifacts/job-application-master-profile/src/App.tsx#L508-L879)

### Error Boundary: error-boundary.tsx
- Class-based component capturing errors via getDerivedStateFromError and componentDidCatch.
- Provides a default fallback UI with a “Try again” button to reset error state.
- Supports custom fallback components and resetKey prop to clear errors on navigation or key changes.

Usage:
- Wrapped around App in main.tsx to catch any rendering or runtime errors during the entire app lifecycle.

**Section sources**
- [error-boundary.tsx:67-107](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L107)

### Supporting Screens
- Landing.tsx: Entry marketing page; calls onStart to transition to RoleSelect.
- RoleSelect.tsx: Presents audience options; onSelect drives role-specific questionnaire categories.
- ResumeImport.tsx: Allows importing answers; onUpload merges into global answers.
- ResumeBuilder.tsx: Displays generated resume from masterProfile; supports downloads and navigation back.

These components communicate with App.tsx via props and callbacks, keeping App.tsx as the single source of truth for state and navigation.

**Section sources**
- [Landing.tsx:13-34](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L34)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)
- [ResumeImport.tsx:1-200](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L1-L200)
- [ResumeBuilder.tsx:1-200](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L200)

## Dependency Analysis
App.tsx depends on:
- Questionnaire data and category mappings from questionnaire.ts to determine visible questions and categories.
- Role definitions and labels from RoleSelect.tsx to tailor content per audience.
- Resume mapping and download utilities from resumeMapper.ts (not listed here) to generate downloadable outputs.
- Master profile computation from masterProfile.ts (not listed here) to build structured resume data.

```mermaid
graph LR
Q["questionnaire.ts"] --> A["App.tsx"]
R["RoleSelect.tsx"] --> A
L["Landing.tsx"] --> A
I["ResumeImport.tsx"] --> A
B["ResumeBuilder.tsx"] --> A
A --> S["localStorage"]
```

**Diagram sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [questionnaire.ts:1-200](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L200)

**Section sources**
- [App.tsx:1-26](file://artifacts/job-application-master-profile/src/App.tsx#L1-L26)
- [questionnaire.ts:1-200](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L200)

## Performance Considerations
- Memoization: useMemo is used to compute categories, resume category count, master profile, and relevant question counts to minimize recomputation on re-renders.
- Debounced persistence: Autosave uses setTimeout to batch writes to localStorage, reducing frequent disk operations.
- Immediate save on answer changes: Ensures data durability even if autosave is delayed.
- Efficient list rendering: Question lists filter visible questions and map only necessary items.
- Focus management: Uses requestAnimationFrame and timeouts to focus next inputs smoothly after updates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and strategies:
- Storage restrictions: Try/catch blocks guard localStorage writes; fallback to in-memory state until storage is available.
- Errors in components: ErrorBoundary catches and displays a friendly message with a reset option; logs include component stack for debugging.
- Stuck navigation: Reset dialog clears all state and localStorage, returning the app to initial state.
- Progress inconsistencies: Recompute relevant and answered counts based on visible questions and current answers.

Operational tips:
- Use browser developer tools to inspect localStorage entries under the STORAGE_KEY.
- Check console logs for caught errors and component stacks from both main.tsx and ErrorBoundary.
- Validate questionnaire visibility rules and conditional groups if certain questions do not appear.

**Section sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-631](file://artifacts/job-application-master-profile/src/App.tsx#L593-L631)
- [error-boundary.tsx:77-96](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L77-L96)
- [main.tsx:8-17](file://artifacts/job-application-master-profile/src/main.tsx#L8-L17)

## Conclusion
App.tsx serves as the central controller for the application, managing global state, coordinating user flow across multiple screens, and persisting data to localStorage. main.tsx initializes the React root and installs an error boundary to protect the app from runtime failures. The lifecycle spans initialization (loading drafts), interactive phases (answering questions, navigating categories), and cleanup/reset actions. Robust error handling, memoization, and focused navigation contribute to a smooth user experience. For further customization, extend the questionnaire data, adjust category visibility rules, or integrate additional screens while maintaining App.tsx as the single source of truth for state and navigation.
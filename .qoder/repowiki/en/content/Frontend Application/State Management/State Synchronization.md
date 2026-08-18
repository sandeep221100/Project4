# State Synchronization

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [error-boundary.tsx](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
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
This document explains how the application synchronizes React component state with persistent browser storage (localStorage). It covers:
- Automatic saving via useEffect with debounced writes to avoid excessive storage operations
- Real-time state updates across components through shared state and derived data
- The end-to-end answer update flow from user input to storage persistence
- Error boundaries for UI resilience and graceful handling of failures
- Optimistic UI updates and recovery strategies when storage is restricted or corrupted
- SaveState management, performance optimizations for frequent updates, and debugging strategies

## Project Structure
The state synchronization logic spans a few key files:
- App.tsx: Central questionnaire state, debounced autosave to localStorage, and navigation flows
- ResumeBuilder.tsx: Resume settings persistence and live preview
- error-boundary.tsx: Reusable error boundary for resilient UI
- masterProfile.ts: Normalization from raw answers to a typed MasterProfile used by consumers
- questionnaire.ts: Question definitions and category ordering that drive visible questions and progress

```mermaid
graph TB
A["App.tsx<br/>Questionnaire state + debounced save"] --> B["masterProfile.ts<br/>Answers → MasterProfile"]
A --> C["ResumeBuilder.tsx<br/>Settings persistence"]
A --> D["questionnaire.ts<br/>Categories & visibility rules"]
A --> E["localStorage<br/>Draft persistence"]
C --> F["localStorage<br/>Resume settings"]
G["error-boundary.tsx<br/>UI error handling"] --> A
G --> C
```

**Diagram sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)

**Section sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)

## Core Components
- App component manages:
  - Local draft state (answers, category index, role selection, job search opt-in)
  - Debounced autosave to localStorage using setTimeout
  - Immediate write on explicit actions (e.g., advancing past a question)
  - Reset/clear behavior and UI status for save state
- ResumeBuilder component manages:
  - Resume settings persisted to localStorage
  - Live page measurement and pagination based on rendered content height
- ErrorBoundary provides:
  - Catching render errors and showing a fallback UI
  - Optional reset mechanism via prop changes

**Section sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

## Architecture Overview
The system uses a unidirectional data flow:
- User interactions update local React state
- Derived data (MasterProfile) is computed from answers
- Autosave persists the current draft to localStorage with a debounce
- ResumeBuilder independently persists its own settings
- ErrorBoundary wraps UI to prevent crashes from rendering errors

```mermaid
sequenceDiagram
participant U as "User"
participant Q as "QuestionCard (App.tsx)"
participant A as "App state"
participant M as "MasterProfile (masterProfile.ts)"
participant LS as "localStorage"
participant RB as "ResumeBuilder"
U->>Q : Type / select answer
Q->>A : setAnswers(...)
A->>M : compute MasterProfile(answers)
A->>LS : setTimeout(() => save draft)
Note over A,LS : Debounce prevents excessive writes
A-->>U : Show "Saving..." then "Saved"
RB->>LS : Persist resume settings on change
```

**Diagram sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:562-564](file://artifacts/job-application-master-profile/src/App.tsx#L562-L564)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)

## Detailed Component Analysis

### App: Answer Update Flow and Debounced Save
- Input handling:
  - Each question renders an input or yes/no buttons
  - onChange calls updateAnswer which merges into the answers map
  - onAdvance may also move focus or navigate categories
- State persistence:
  - useEffect watches answers, categoryIndex, masterProfile, selectedRole, jobSearchOptIn
  - Sets saveState to 'saving', schedules a setTimeout to persist to localStorage
  - On success, sets saveState to 'saved'; on failure, still resets to 'saved' to keep UI responsive
- Immediate persistence:
  - When advancing past a question, the app performs an immediate localStorage write for that updated answer set
  - This ensures critical transitions are persisted even if the next debounce is interrupted
- Recovery:
  - loadDraft reads from localStorage at startup and normalizes legacy formats
  - Errors during parsing return a safe default draft

```mermaid
flowchart TD
Start(["Input Change"]) --> Update["Update answers in state"]
Update --> Compute["Compute MasterProfile"]
Compute --> DeferSave["Defer save via setTimeout"]
DeferSave --> TryPersist{"Try localStorage.setItem"}
TryPersist --> |Success| MarkSaved["Set saveState = 'saved'"]
TryPersist --> |Error| MarkSaved
MarkSaved --> End(["UI reflects saved"])
```

**Diagram sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:562-564](file://artifacts/job-application-master-profile/src/App.tsx#L562-L564)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)

**Section sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)

### ResumeBuilder: Settings Persistence and Live Preview
- Loads resume settings from localStorage on mount; falls back to defaults if corrupt
- Persists settings to localStorage whenever they change
- Uses layout effects and ResizeObserver to measure rendered blocks and paginate pages
- Provides export actions (PDF, Word, CSV) driven by the current document model

```mermaid
sequenceDiagram
participant RB as "ResumeBuilder"
participant LS as "localStorage"
participant DOM as "DOM measurements"
RB->>LS : Load settings on mount
RB->>RB : Update settings via handlers
RB->>LS : Persist settings on change
RB->>DOM : Measure block heights
DOM-->>RB : Page breaks
RB-->>RB : Render paginated preview
```

**Diagram sources**
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:147-187](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L187)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)

**Section sources**
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:147-187](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L187)
- [ResumeBuilder.tsx:189-191](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L189-L191)

### Error Boundary: Resilience and Recovery
- Catches rendering errors within its subtree
- Displays a friendly fallback UI with a “Try again” action
- Supports resetting the error state when a prop key changes (e.g., route change)
- Logs errors in development for easier debugging

```mermaid
classDiagram
class ErrorBoundary {
+state.error
+getDerivedStateFromError(error)
+componentDidCatch(error, info)
+resetError()
+render()
}
```

**Diagram sources**
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

**Section sources**
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

### Data Layer: Answers to MasterProfile
- normalizeAnswerMap ensures stored answers conform to expected shape
- masterProfileFromAnswers maps normalized answers into a strongly-typed structure consumed by resume builders and exporters
- Mapping registry defines stable semantic fields for each questionnaire id, enabling robust evolution of the questionnaire without breaking consumers

```mermaid
flowchart LR
A["Raw answers (number→string)"] --> N["normalizeAnswerMap"]
N --> M["masterProfileFromAnswers"]
M --> P["MasterProfile (typed)"]
```

**Diagram sources**
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

**Section sources**
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)

### Visibility and Categories
- Visible questions depend on conditional groups and previous answers
- Categories are grouped per role and include both resume and optional job-search sections
- Progress calculations use visible vs answered counts

**Section sources**
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)

## Dependency Analysis
- App depends on:
  - masterProfile for derived data
  - questionnaire for category ordering and visibility
  - localStorage for persistence
- ResumeBuilder depends on:
  - masterProfile types and mapping utilities
  - localStorage for settings
  - DOM APIs for measurement and pagination
- ErrorBoundary is independent and can wrap any subtree

```mermaid
graph TB
App["App.tsx"] --> MP["masterProfile.ts"]
App --> Q["questionnaire.ts"]
App --> LS["localStorage"]
RB["ResumeBuilder.tsx"] --> LS
RB --> MP
EB["error-boundary.tsx"] --> App
EB --> RB
```

**Diagram sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

**Section sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

## Performance Considerations
- Debounced autosave:
  - Uses setTimeout to batch multiple rapid updates into a single localStorage write
  - Prevents excessive I/O and reduces risk of quota exceeded errors
- Immediate writes on critical transitions:
  - Ensures important state changes are persisted even if the next debounce is canceled
- Efficient derived data:
  - useMemo computes MasterProfile and category lists only when dependencies change
- Measurement optimization:
  - ResumeBuilder uses requestAnimationFrame and ResizeObserver to minimize layout thrashing
- Storage safety:
  - try/catch around localStorage operations avoids blocking UI on failures

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Symptoms:
  - Changes not persisting after typing
  - “Saving…” stuck indefinitely
  - Corrupted profile on reload
- Checks:
  - Verify localStorage quota and availability in the browser
  - Inspect network/dev tools for blocked storage
  - Confirm useEffect dependencies include all relevant state pieces
- Strategies:
  - Use the “Start over” action to clear stale drafts
  - Wrap risky UI with ErrorBoundary to recover from render errors
  - Log errors in development to identify problematic values or mappings
- Debugging tips:
  - Temporarily increase debounce interval to observe intermediate states
  - Validate stored JSON shape against normalizeAnswerMap expectations
  - Check that MasterProfile mapping keys match current questionnaire ids

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [error-boundary.tsx:67-106](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L67-L106)

## Conclusion
The application implements a robust state synchronization strategy:
- Debounced autosave minimizes storage overhead while keeping UI responsive
- Immediate writes ensure critical transitions persist reliably
- Derived MasterProfile decouples questionnaire inputs from downstream consumers
- ErrorBoundary protects the UI from rendering failures
- Clear separation between draft persistence and resume settings improves maintainability
For further improvements, consider adding explicit retry logic for failed saves, richer telemetry for storage errors, and unit tests around normalization and mapping functions.
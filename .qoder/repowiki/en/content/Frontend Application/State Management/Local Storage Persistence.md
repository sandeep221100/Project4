# Local Storage Persistence

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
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
This document explains the local storage persistence system used by the job application master profile to save and restore user progress. It covers:
- Draft saving via localStorage with a versioned envelope (v1 to v2 migration)
- Save state management ('saved' | 'saving')
- Debounced auto-save with a 320ms delay
- Error handling for storage operations
- Data structure normalization and backup/restore behavior
- STORAGE_KEY constant, JSON serialization/deserialization, and browser storage limitations
- Examples of quota exceeded handling and corrupted data recovery

## Project Structure
The persistence logic is implemented within the main application component and the normalized profile module:
- App-level draft loading, saving, and UI state are in the main app file
- Normalization utilities that ensure compatibility across stored formats live in the master profile module

```mermaid
graph TB
A["App.tsx<br/>Draft load/save, UI state"] --> B["localStorage<br/>STORAGE_KEY"]
A --> C["masterProfile.ts<br/>normalizeAnswerMap()"]
A --> D["masterProfile.ts<br/>masterProfileFromAnswers()"]
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

**Section sources**
- [App.tsx:28-39](file://artifacts/job-application-master-profile/src/App.tsx#L28-L39)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

## Core Components
- STORAGE_KEY: The unique key used to store the draft in localStorage.
- Draft envelope: A JSON object persisted under STORAGE_KEY containing version, answers, computed master profile, category index, selected role, and optional opt-in flags.
- normalizeAnswerMap(): Converts raw stored answers into a stable map keyed by question IDs, supporting both legacy v1 and current v2 envelopes.
- masterProfileFromAnswers(): Builds a normalized MasterProfile from the answer map for downstream consumers (resume builder, exports).
- Auto-save effect: Debounced write to localStorage triggered by changes to answers or related state.
- Save state: React state indicating whether the last write succeeded ('saved') or is in progress ('saving').

**Section sources**
- [App.tsx:28-39](file://artifacts/job-application-master-profile/src/App.tsx#L28-L39)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

## Architecture Overview
The persistence flow consists of three phases: load, transform, and save.

```mermaid
sequenceDiagram
participant UI as "UI"
participant App as "App.tsx"
participant LS as "localStorage"
participant Norm as "normalizeAnswerMap()"
participant MP as "masterProfileFromAnswers()"
UI->>App : Mount / Load
App->>LS : getItem(STORAGE_KEY)
alt Stored value exists
LS-->>App : JSON string
App->>App : JSON.parse()
App->>Norm : parsed.answers ?? parsed
Norm-->>App : AnswerMap
App->>MP : AnswerMap
MP-->>App : MasterProfile
App->>App : Initialize state (answers, categoryIndex, role, etc.)
else No stored value
App->>App : Initialize empty draft
end
UI->>App : User edits answers
App->>App : setSaveState('saving')
App->>App : setTimeout(320ms)
App->>LS : setItem(STORAGE_KEY, {version : 2, answers, masterProfile,...})
LS-->>App : success/failure
App->>App : setSaveState('saved')
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

## Detailed Component Analysis

### Draft Loading and Version Migration (v1 to v2)
- On mount, the app reads the draft from localStorage using STORAGE_KEY.
- If present, it parses JSON and normalizes answers:
  - If the stored payload has an answers field (v2 envelope), it uses that.
  - If not, it treats the entire object as a legacy v1 answer map and normalizes it.
- Category index, selected role, and job search opt-in are restored with safe defaults when missing or invalid.
- Any parse error falls back to an empty draft, ensuring the app remains usable.

Key behaviors:
- Backward compatibility: v1-only answer maps are supported alongside the current v2 envelope.
- Robustness: Invalid or malformed stored data is ignored; the app starts fresh without crashing.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

### Debounced Auto-Save with 320ms Delay
- A useEffect watches answers, category index, computed master profile, selected role, and job search opt-in.
- When any dependency changes:
  - The save state is set to 'saving'.
  - A 320ms timer is started.
  - After the delay, the app writes a v2 envelope to localStorage:
    - version: 2
    - answers: current answer map
    - masterProfile: normalized profile derived from answers
    - categoryIndex, selectedRole, jobSearchOptIn
  - On success, the save state is set to 'saved'.
  - On failure, the state is still reset to 'saved' to avoid being stuck in 'saving'.

Notes:
- Immediate saves on certain user actions also attempt a direct write to localStorage for responsiveness; failures are silently ignored because the debounced effect serves as a fallback.

**Section sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)

### Save State Management ('saved' | 'saving')
- The UI displays a status indicator based on saveState:
  - 'saved': shows a checkmark and text indicating saved locally.
  - 'saving': shows a message indicating changes are being saved.
- State transitions:
  - Set to 'saving' whenever a change triggers the auto-save effect.
  - Reset to 'saved' after a successful write or on any error during write.
  - Also reset to 'saved' immediately after certain immediate writes to keep UI responsive.

**Section sources**
- [App.tsx:522-560](file://artifacts/job-application-master-profile/src/App.tsx#L522-L560)
- [App.tsx:835-838](file://artifacts/job-application-master-profile/src/App.tsx#L835-L838)

### Data Structure Normalization
- normalizeAnswerMap ensures stored data conforms to a stable shape:
  - Accepts any object input and filters keys to numeric question IDs.
  - Ensures values are strings, converting non-string values safely.
  - Returns an empty map if input is invalid.
- masterProfileFromAnswers builds a strongly-typed MasterProfile from the normalized answer map for consistent consumption across features.

Benefits:
- Tolerates variations in stored formats (legacy vs current).
- Guarantees downstream code receives predictable structures.

**Section sources**
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

### Backup and Restore Behavior
- Backup: The v2 envelope written to localStorage acts as the persistent backup of the user’s draft, including the computed master profile snapshot at save time.
- Restore: On next load, the app restores the draft from localStorage, migrating legacy formats and initializing UI state accordingly.
- Clearing: A “start over” action removes the stored draft entirely, resetting the app state.

Operational notes:
- There is no explicit multi-version backup strategy beyond the single key; clearing the key removes all stored progress.
- Exporting CSV provides an off-browser backup of answers.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)

### STORAGE_KEY Constant and JSON Serialization
- STORAGE_KEY defines the exact localStorage key used for persistence.
- Serialization:
  - Saving: JSON.stringify of the v2 envelope before writing to localStorage.
  - Loading: JSON.parse of the stored string, then normalization.
- Deserialization errors are caught and result in a clean start.

**Section sources**
- [App.tsx:39](file://artifacts/job-application-master-profile/src/App.tsx#L39)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)

### Browser Storage Limitations
- localStorage is per-origin and typically limited to around 5–10 MB depending on the browser.
- Large drafts may approach these limits; the implementation does not enforce size checks but gracefully handles write failures by resetting save state.
- Users should be aware that clearing site data or switching browsers will lose the stored draft unless they export CSV.

[No sources needed since this section provides general guidance]

## Dependency Analysis
The persistence layer depends on:
- App-level state and effects for triggering saves and managing UI feedback
- Normalization utilities to ensure compatibility between stored formats and runtime types
- localStorage API for persistence

```mermaid
graph LR
App["App.tsx"] --> |reads/writes| LS["localStorage"]
App --> |uses| Norm["normalizeAnswerMap()"]
App --> |uses| MP["masterProfileFromAnswers()"]
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

## Performance Considerations
- Debounced autosave reduces frequent writes to localStorage, minimizing I/O overhead and potential blocking.
- Storing a snapshot of the computed master profile avoids recomputation on subsequent loads.
- Immediate writes on specific interactions improve perceived responsiveness while relying on the debounced effect as a safety net.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Common Issues and Resolutions
- Corrupted or malformed stored data:
  - Symptom: App starts with an empty draft instead of restoring previous work.
  - Cause: JSON parsing fails during load.
  - Resolution: The app catches parse errors and initializes a fresh draft. To recover, re-enter data or import from CSV if available.
- Storage quota exceeded:
  - Symptom: Changes do not persist; UI briefly shows “Saving changes…” then returns to “Saved locally.”
  - Cause: localStorage.setItem throws due to quota limits.
  - Resolution: The catch block resets save state to 'saved' to avoid getting stuck. Reduce draft size or clear old data. Use CSV export to back up answers externally.
- Inconsistent save state:
  - Symptom: UI remains in “Saving changes…” indefinitely.
  - Cause: Unhandled exception during write.
  - Resolution: The implementation resets to 'saved' on error. If observed, refresh the page; the debounced effect will retry on next change.

### Recovery Strategies
- Start over: Clears the stored draft and resets all UI state.
- Export CSV: Provides an offline backup of answers for later import or archival.
- Re-import resume: Allows importing structured data to rebuild answers.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)

## Conclusion
The local storage persistence system provides robust, user-friendly draft saving for the job application master profile. It supports backward-compatible migrations, debounced autosaving, and resilient error handling. While it relies on browser-local storage with inherent limitations, it offers practical safeguards such as graceful degradation on errors and easy export/import workflows for backup and recovery.
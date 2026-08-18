# Persistence Strategy

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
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
10. [Appendices](#appendices)

## Introduction
This document explains the local storage persistence strategy used to save and restore user progress while building a job application master profile. It covers:
- How drafts are persisted to localStorage with automatic debounced saves
- The draft envelope structure, including answers, category index, selected role, and job search preferences
- Versioning and migration from v1 to v2
- Error handling for storage quota exceeded scenarios and fallback behavior when localStorage is unavailable
- Save state management ('saved' vs 'saving')
- Data integrity checks during load operations
- Guidance for extending the persistence layer, adding new fields, and implementing custom storage backends

## Project Structure
The persistence logic is implemented within the main application component and supporting modules:
- App-level orchestration: loading/saving drafts, UI state, and debounced autosave
- Data normalization and mapping: converting raw answers into a normalized answer map and master profile
- Questionnaire definitions: categories and question metadata that drive rendering and validation

```mermaid
graph TB
A["App.tsx<br/>Draft lifecycle"] --> B["localStorage<br/>(browser storage)"]
A --> C["masterProfile.ts<br/>normalizeAnswerMap()"]
A --> D["questionnaire.ts<br/>categories & labels"]
C --> E["MasterProfile types<br/>(normalized shape)"]
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)

## Core Components
- Draft envelope: stores answers keyed by question id, current category index, selected role, and optional job search opt-in. On save, it also includes a version marker and a derived master profile snapshot.
- Load path: reads from localStorage, parses JSON, normalizes answers, validates and bounds category index, and coerces optional fields to safe defaults.
- Save path: debounced effect writes the full envelope to localStorage; immediate writes occur on certain user actions (e.g., advancing questions).
- Normalization: ensures legacy v1 data (raw answer map) and current envelopes both produce a consistent answer map keyed by numeric ids.

Key responsibilities:
- Safe parsing and defaulting on load
- Debounced autosave to reduce write frequency
- Immediate save on critical transitions
- Graceful error handling on storage failures

**Section sources**
- [App.tsx:27-39](file://artifacts/job-application-master-profile/src/App.tsx#L27-L39)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

## Architecture Overview
The persistence architecture centers around a single localStorage key and a typed draft envelope. Loading normalizes legacy formats and enforces data integrity. Saving uses a debounced effect plus targeted immediate writes to ensure responsiveness without overloading storage.

```mermaid
sequenceDiagram
participant UI as "UI"
participant App as "App.tsx"
participant LS as "localStorage"
participant Norm as "masterProfile.ts"
UI->>App : User edits answer / changes category
App->>App : setSaveState('saving')
App->>App : debounce timer (320ms)
Note right of App : Debounce coalesces rapid updates
App->>LS : setItem(STORAGE_KEY, {version : 2, answers, masterProfile, categoryIndex, selectedRole, jobSearchOptIn})
LS-->>App : success or throws
App->>App : setSaveState('saved') on success or catch
UI->>App : App mount
App->>LS : getItem(STORAGE_KEY)
LS-->>App : stored string or null
App->>Norm : normalizeAnswerMap(parsed.answers ?? parsed)
App->>App : validate categoryIndex, coerce optional fields
App-->>UI : render with restored draft
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

## Detailed Component Analysis

### Draft Envelope and Storage Key
- Storage key: a stable identifier for the localStorage entry.
- Envelope fields:
  - version: integer marker for schema evolution
  - answers: map from question id to answer text
  - masterProfile: derived normalized profile snapshot
  - categoryIndex: current section index, bounded to valid range
  - selectedRole: user’s chosen role (nullable)
  - jobSearchOptIn: 'yes', 'no', or null

Saving occurs via two paths:
- Debounced autosave effect: triggers after changes to answers, categoryIndex, masterProfile, selectedRole, or jobSearchOptIn
- Immediate save on question advancement: ensures continuity if the user navigates quickly

Error handling:
- Both save paths wrap storage calls in try/catch and mark state as saved even on failure, preventing UI stalls.

**Section sources**
- [App.tsx:27-39](file://artifacts/job-application-master-profile/src/App.tsx#L27-L39)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)

### Load Path and Data Integrity
- Reads the stored string and attempts JSON parse
- Normalizes answers using a function that accepts either the modern answers object or legacy raw maps
- Validates categoryIndex by clamping to the available categories
- Coerces optional fields to safe defaults (selectedRole, jobSearchOptIn)
- Returns a clean default draft if storage is empty or parsing fails

This guarantees resilience against malformed or partial data and maintains compatibility across versions.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

### Versioning and Migration (v1 to v2)
- v1 stored only a raw answer map keyed by question id
- v2 stores an envelope with explicit fields and a version marker
- On load, the code treats both v1 and v2 inputs uniformly by normalizing answers regardless of whether they arrive under an answers field or as the root object
- Optional fields (categoryIndex, selectedRole, jobSearchOptIn) are safely defaulted when missing

Migration is transparent to the user and preserves existing data without destructive transforms.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)

### Save State Management
- Before each scheduled save, the UI sets a transient saving indicator
- After successful or failed storage write, the state resets to saved
- Immediate saves on question advancement also reset to saved after writing

This provides clear feedback while avoiding blocking the UI during storage operations.

**Section sources**
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)

### Job Search Preferences Integration
- When users complete resume sections, a gate prompts them to opt in to additional job-search questions
- Opt-in choice is persisted alongside the draft envelope
- Categories beyond resume content are gated until this decision is made

This keeps the core resume flow uncluttered while enabling optional extended preferences.

**Section sources**
- [questionnaire.ts:258-280](file://artifacts/job-application-master-profile/src/questionnaire.ts#L258-L280)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)

### Class and Type Relationships
```mermaid
classDiagram
class Draft {
+answers : Record<number,string>
+categoryIndex : number
+masterProfile? : MasterProfile
+version? : number
+selectedRole? : string|null
+jobSearchOptIn? : 'yes'|'no'|null
}
class MasterProfile {
+contact
+professionalIdentity
+summary
+experience
+education
+skills
+certifications
+projects
+achievements
+publications
+leadershipVolunteering
+languages
+memberships
+additionalProfessionalInformation
+nonResume
}
class QuestionnaireQuestion {
+id : number
+category : string
+question : string
}
Draft --> MasterProfile : "contains snapshot"
Draft --> QuestionnaireQuestion : "answers keyed by id"
```

**Diagram sources**
- [App.tsx:27-39](file://artifacts/job-application-master-profile/src/App.tsx#L27-L39)
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)

## Dependency Analysis
- App.tsx depends on:
  - masterProfile.ts for answer normalization and profile derivation
  - questionnaire.ts for category definitions and labels
- masterProfile.ts defines mappings between questionnaire ids and semantic fields, enabling robust normalization and profile construction
- localStorage is the sole persistence backend in this implementation

```mermaid
graph LR
App["App.tsx"] --> MP["masterProfile.ts"]
App --> Q["questionnaire.ts"]
App --> LS["localStorage"]
MP --> Types["MasterProfile types"]
```

**Diagram sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [masterProfile.ts:1-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L22)
- [questionnaire.ts:1-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L8)

**Section sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [masterProfile.ts:1-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L22)
- [questionnaire.ts:1-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L8)

## Performance Considerations
- Debounced autosave reduces frequent writes by batching updates within a short window
- Immediate saves on navigation ensure continuity without relying solely on the debounce
- Minimal payload size by storing only necessary fields; masterProfile snapshot aids downstream consumers but should be kept concise
- Avoid heavy computations inside save paths; derive masterProfile outside the critical path where possible

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and mitigations:
- Storage quota exceeded:
  - Writes are wrapped in try/catch; the UI remains responsive and shows 'saved' even if storage fails
  - Consider reducing payload size (e.g., omitting large snapshots) or clearing old data
- localStorage unavailable:
  - If the environment lacks localStorage, reads return null and writes fail silently; the app continues with in-memory state
  - Implement a fallback backend (e.g., IndexedDB or memory store) behind a small abstraction to handle these cases gracefully
- Corrupted or partial data:
  - Load path normalizes answers and coerces optional fields to safe defaults
  - Category index is clamped to valid ranges; invalid values are ignored

Operational tips:
- Monitor browser storage usage and provide a “Start over” action to clear stale data
- Add telemetry or logging around storage errors for diagnostics

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)

## Conclusion
The persistence system balances reliability, performance, and usability:
- Robust load path with normalization and safe defaults
- Debounced autosave with immediate saves for critical transitions
- Transparent versioning from v1 to v2
- Graceful error handling for storage limitations
- Clear separation of concerns between UI state, data normalization, and storage

This design supports future extensions such as additional envelope fields, alternative storage backends, and enhanced analytics.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Extending the Persistence Layer
To add new fields to the draft envelope:
- Update the Draft type to include the new field
- Include the field in both the debounced save payload and any immediate save calls
- Ensure load path handles backward compatibility by defaulting the new field if absent
- If the field affects UI or downstream consumers, update related components accordingly

Example locations to modify:
- Draft type definition
- Save payloads in the autosave effect and immediate save path
- Load path defaults and normalization if needed

**Section sources**
- [App.tsx:27-39](file://artifacts/job-application-master-profile/src/App.tsx#L27-L39)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:593-610](file://artifacts/job-application-master-profile/src/App.tsx#L593-L610)

### Implementing Custom Storage Backends
To abstract localStorage behind a pluggable backend:
- Define a simple interface with get/set/remove methods
- Replace direct localStorage calls with backend calls
- Provide a localStorage adapter and an alternative adapter (e.g., IndexedDB or memory)
- Handle environment detection and fallbacks at startup

Considerations:
- Maintain the same envelope format to preserve compatibility
- Preserve debouncing semantics in the new backend
- Ensure error handling matches current behavior (fail open, keep UI responsive)

[No sources needed since this section provides general guidance]
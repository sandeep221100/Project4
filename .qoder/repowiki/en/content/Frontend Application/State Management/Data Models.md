# Data Models

<cite>
**Referenced Files in This Document**
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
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
This document explains the core data models that power the application’s questionnaire, normalization, and resume generation pipeline. It focuses on:
- AnswerMap for storing raw questionnaire responses keyed by question id
- MasterProfile as the normalized, schema-driven profile used across consumers
- Draft as the persisted state envelope including answers, categoryIndex, selectedRole, and jobSearchOptIn
- QuestionnaireQuestion structure, category definitions, and role-based question sets
- The mapping from raw answers to normalized master profiles
- Validation rules and type safety patterns
- End-to-end transformation flows from user input through normalization to export formats (PDF/DOCX/CSV)

## Project Structure
The relevant modules are organized around a clear separation of concerns:
- Questionnaire model and categories live in a dedicated module
- Normalization and MasterProfile types live in a central module
- Resume document model and mapping live in a separate module
- UI state and persistence live in the application shell

```mermaid
graph TB
A["App.tsx<br/>UI state, persistence"] --> B["questionnaire.ts<br/>QuestionnaireQuestion, categories"]
A --> C["masterProfile.ts<br/>AnswerMap, MasterProfile, normalizeAnswerMap"]
A --> D["resumeDocument.ts<br/>ResumeDocument, settings"]
D --> E["resumeMapper.ts<br/>Export helpers"]
C --> D
```

**Diagram sources**
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [masterProfile.ts:9-9](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L9)
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

**Section sources**
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [masterProfile.ts:9-9](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L9)
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

## Core Components
This section defines the primary data models and their roles.

- AnswerMap: Record<number, string> — stores raw user answers keyed by question id. It is intentionally simple and stable so localStorage and CSV exports remain compatible over time.
- MasterProfile: A strongly-typed, normalized representation of a candidate’s professional information. It includes contact details, professional identity, summary, experience, education, skills, certifications, projects, achievements, publications, leadership/volunteering, languages, memberships, additional professional information, and non-resume application preferences.
- Draft: Persisted state envelope containing answers, categoryIndex, optional masterProfile snapshot, version, selectedRole, and jobSearchOptIn. It enables resuming the questionnaire flow and gating the optional job-search questionnaire.
- QuestionnaireQuestion: Describes each question with id, category, and human-readable question text. Categories group questions into logical sections and drive per-role ordering.
- Role-based question sets: Per-role category orders define which resume sections appear first and how they are prioritized. An optional job-search set follows after resume completion.

Key relationships:
- Raw answers (AnswerMap) map to semantic fields via a registry, then normalize into MasterProfile.
- MasterProfile feeds ResumeDocument generation for PDF/DOCX/CSV exports.
- Draft persists UI progress and choices, enabling recovery and conditional flows.

**Section sources**
- [masterProfile.ts:9-9](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L9)
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [questionnaire.ts:250-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L292)

## Architecture Overview
The data flow moves from user input to normalized profile and finally to exportable documents.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.tsx"
participant Q as "questionnaire.ts"
participant M as "masterProfile.ts"
participant R as "resumeDocument.ts"
participant X as "resumeMapper.ts"
User->>App : Enter answers (AnswerMap)
App->>Q : Get categories/questions for role
App->>M : normalizeAnswerMap(answers)
M-->>App : MasterProfileAnswerMap
App->>M : masterProfileFromAnswers(answers)
M-->>App : MasterProfile
App->>R : mapMasterProfileToResumeDocument(profile, settings)
R-->>App : ResumeDocument
App->>X : downloadResumePdf/docx(doc, mode, settings)
X-->>User : Exported file
```

**Diagram sources**
- [App.tsx:508-560](file://artifacts/job-application-master-profile/src/App.tsx#L508-L560)
- [questionnaire.ts:214-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L292)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Detailed Component Analysis

### AnswerMap and Normalization
- AnswerMap is a simple map from question id to string answer. It preserves compatibility with existing storage and CSV exports.
- normalizeAnswerMap ensures keys are numeric strings and values are coerced to strings, guarding against malformed inputs.
- masterProfileFromAnswers uses a semantic mapping registry to project answers into a structured MasterProfile. It handles lists, gate fields, and optional sections robustly.

Validation and safety:
- Input normalization guards against non-object or non-string values.
- Semantic mapping provides a single source of truth between questionnaire ids and normalized fields.
- List parsing splits multi-line or delimited entries and filters empty items.

**Section sources**
- [masterProfile.ts:9-9](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L9)
- [masterProfile.ts:19-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L19-L22)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

### MasterProfile Types
MasterProfile is composed of typed sub-structures:
- Contact: name, resumeName, email, phone, location, linkedinUrl, portfolioUrl
- ProfessionalIdentity: headline, targetRole, alternativeRole, nextRole, strongestWork, qualities, industries, preferredProblems, differentiator, valueCreated, careerDirection, employerTakeaway
- Summary: free-text professional summary
- Experience: arrays of current, previous, and additional roles with responsibilities, achievements, results, tools, and more
- Education: qualifications, institutions, dates, honors, details
- Skills: categorized lists (professional, technical, business/domain, analytical, communication/leadership, tools, programming/systems, strongest, improving)
- Certifications, Projects, Achievements, Publications, Leadership/Volunteering, Languages, Memberships, AdditionalProfessionalInformation
- NonResume: job/location/salary preferences, availability, work authorization, application-only fields, automation information

These types enforce consistent shape downstream for resume generation and export.

**Section sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)

### QuestionnaireQuestion, Categories, and Role-Based Sets
- QuestionnaireQuestion defines id, category, and question text.
- Categories group questions by display label and order; per-role RESUME_CATEGORY_ORDER determines priority sections for resumes.
- JOB_SEARCH_CATEGORY_ORDER defines the optional post-resume questionnaire sections.
- categoriesForRole returns the ordered list of categories for a given role, combining resume sections and optional job-search sections.

Type safety:
- RoleId is imported and used to index role-specific configurations.
- Question texts and categories are derived deterministically from the semantic mapping, ensuring consistency.

**Section sources**
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [questionnaire.ts:214-245](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L245)
- [questionnaire.ts:250-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L292)

### Draft and Persisted State
Draft captures:
- answers: AnswerMap
- categoryIndex: number
- masterProfile?: MasterProfile (optional cached snapshot)
- version?: number
- selectedRole?: string | null
- jobSearchOptIn?: 'yes' | 'no' | null

Persistence:
- loadDraft reads from localStorage, normalizes legacy v1 shapes, and reconstructs Draft safely.
- Autosave effect writes a versioned envelope including answers, masterProfile, categoryIndex, selectedRole, and jobSearchOptIn.
- Reset clears all state and removes stored draft.

Flow control:
- Job search opt-in gates the optional job-search categories until the resume is complete.
- Category navigation respects resume vs job-search boundaries.

**Section sources**
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)

### ResumeDocument and Export Pipeline
ResumeDocument is a clean, resume-only projection of MasterProfile with:
- Header (name, targetTitle, contact, links)
- Summary
- Sections: experience, skills, education, certifications, projects, achievements, leadership, languages, publications, additional
- SectionOrder and selection controls

Mapping:
- mapMasterProfileToResumeDocument transforms MasterProfile into ResumeDocument using formatting rules (date formats, bullet optimization, deduplication).
- resumeSections selects visible sections based on mode (resume/CV) and length (1/2/full).
- resumeMapper exposes backward-compatible functions and download helpers for PDF and DOCX.

Export:
- downloadResumePdf builds a formatted PDF with headers, sections, and footers.
- downloadResumeDocx builds a Word document with headings and bullets.
- CSV export from App.tsx serializes answered questions for reuse.

**Section sources**
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:325-354](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L354)
- [resumeMapper.ts:24-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L24-L45)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

### Data Transformation Flows

#### From User Input to MasterProfile
```mermaid
flowchart TD
Start(["User enters answers"]) --> Normalize["normalizeAnswerMap(answers)"]
Normalize --> Map["masterProfileFromAnswers(answers)"]
Map --> Profile["MasterProfile"]
Profile --> ResumeDoc["mapMasterProfileToResumeDocument(profile, settings)"]
ResumeDoc --> Doc["ResumeDocument"]
Doc --> Export["downloadResumePdf/docx"]
```

**Diagram sources**
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

#### Role-Based Category Ordering
```mermaid
flowchart TD
Role["selectedRole"] --> Order["RESUME_CATEGORY_ORDER[role]"]
Order --> Combined["Combined with JOB_SEARCH_CATEGORY_ORDER"]
Combined --> Categories["categoriesForRole(role)"]
Categories --> UI["Render categories in order"]
```

**Diagram sources**
- [questionnaire.ts:250-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L292)

## Dependency Analysis
- App.tsx depends on questionnaire.ts for categories and visibility logic, masterProfile.ts for normalization and profile creation, and resumeMapper.ts for exports.
- masterProfile.ts defines the canonical mapping registry used by both questionnaire and normalization.
- resumeDocument.ts consumes MasterProfile and produces ResumeDocument consumed by resumeMapper exports.

```mermaid
graph LR
App["App.tsx"] --> Q["questionnaire.ts"]
App --> M["masterProfile.ts"]
App --> RM["resumeMapper.ts"]
M --> RD["resumeDocument.ts"]
RD --> RM
```

**Diagram sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [masterProfile.ts:1-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L22)
- [resumeDocument.ts:1-9](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L9)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

**Section sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [masterProfile.ts:1-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L22)
- [resumeDocument.ts:1-9](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L9)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

## Performance Considerations
- Normalization and mapping are pure functions operating on small datasets; complexity is linear in the number of questions and profile entries.
- List parsing and filtering avoid unnecessary allocations by trimming and filtering empty entries early.
- Resume rendering computes page breaks lazily and caches blocks to minimize reflows.
- Autosave throttles writes to localStorage to reduce I/O overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Corrupt or missing localStorage: loadDraft gracefully falls back to an empty draft and resets categoryIndex to 0.
- Legacy v1 storage: normalizeAnswerMap accepts both old and new envelopes without losing answers.
- Restricted storage environments: autosave effect catches errors and continues operation; immediate saves also catch errors to prevent blocking.
- Missing role configuration: categoriesForRole falls back to default categories when no role is selected.

Operational tips:
- Use reset to clear corrupted state if needed.
- Validate exported CSV to ensure only answered questions are included.
- Ensure date inputs are valid; invalid dates fall back to raw strings during formatting.

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [resumeDocument.ts:100-114](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L100-L114)

## Conclusion
The application’s data model centers on a stable AnswerMap for raw inputs, a comprehensive MasterProfile for normalized data, and a Draft envelope for persistent state. Strong typing, explicit semantic mappings, and role-based category ordering ensure type safety and predictable behavior. The pipeline cleanly transforms user input into a normalized profile and then into export-ready documents, supporting multiple formats and customizable presentation while preserving data integrity and usability.
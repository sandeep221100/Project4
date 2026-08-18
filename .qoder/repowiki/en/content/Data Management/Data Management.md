# Data Management

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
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
This document explains the data management system for building, persisting, importing, transforming, and exporting a job application master profile and resume artifacts. It covers:
- Local storage strategy for draft saving, version handling, and migration
- Data models including the master profile structure and answer mapping system
- Resume document schemas and transformation from master profile to resume
- Import functionality for existing resumes (PDF/DOCX), parsing, and mapping into questionnaire answers
- CSV export of answers and resume exports (PDF/DOCX)
- Backup and restore mechanisms via local storage and CSV
- Data integrity checks and error recovery strategies
- Guidance on extending data models, adding import formats, and implementing custom transformations

## Project Structure
The data management logic is implemented within the job application master profile artifact:
- Master profile model and normalization live in masterProfile.ts
- Resume document schema and mapping live in resumeDocument.ts
- Export utilities (PDF/DOCX) live in resumeMapper.ts
- Resume import and parsing live in resumeParser.ts
- UI flow for import lives in ResumeImport.tsx
- Questionnaire definitions and category ordering live in questionnaire.ts
- Application orchestration, persistence, and CSV export live in App.tsx

```mermaid
graph TB
A["App.tsx"] --> B["masterProfile.ts"]
A --> C["resumeMapper.ts"]
A --> D["ResumeImport.tsx"]
D --> E["resumeParser.ts"]
B --> F["resumeDocument.ts"]
C --> F
A --> G["questionnaire.ts"]
```

**Diagram sources**
- [App.tsx:20-26](file://artifacts/job-application-master-profile/src/App.tsx#L20-L26)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeDocument.ts:1-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L23)
- [masterProfile.ts:1-31](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L31)
- [questionnaire.ts:1-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L37)

**Section sources**
- [App.tsx:20-26](file://artifacts/job-application-master-profile/src/App.tsx#L20-L26)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeDocument.ts:1-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L23)
- [masterProfile.ts:1-31](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L31)
- [questionnaire.ts:1-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L37)

## Core Components
- Answer map and master profile normalization: Converts raw question-id answers into a normalized master profile with typed sections.
- Resume document generation: Projects master profile into a canonical resume document with configurable settings and section ordering.
- Resume import pipeline: Extracts text from PDF/DOCX, parses sections, and maps results back into question-id answers for pre-filling the questionnaire.
- Persistence layer: Autosaves drafts to localStorage with versioned envelope and migration support; supports reset and CSV export/import.
- Export layer: Generates downloadable PDF and DOCX resumes from the canonical resume document.

**Section sources**
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Architecture Overview
The system follows a layered architecture:
- Input layer: User answers or imported resume text
- Normalization layer: Map answers to master profile
- Transformation layer: Map master profile to resume document
- Output layer: Render resume views and generate downloadable files
- Storage layer: Persist drafts locally with versioning and migration

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "ResumeImport.tsx"
participant P as "resumeParser.ts"
participant Q as "App.tsx"
participant M as "masterProfile.ts"
participant R as "resumeDocument.ts"
participant X as "resumeMapper.ts"
U->>UI : Upload PDF/DOCX
UI->>P : extractTextFromFile(file)
P-->>UI : text
UI->>P : parseResumeText(text)
P-->>UI : parsed resume
UI->>Q : onUpload(answers)
Q->>M : masterProfileFromAnswers(answers)
Q->>R : defaultResumeSettings(profile)
Q->>R : mapMasterProfileToResumeDocument(profile, settings)
R-->>Q : ResumeDocument
Q->>X : downloadResumePdf/Docx(doc, mode, settings)
X-->>U : Downloaded file
```

**Diagram sources**
- [ResumeImport.tsx:51-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L99)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)
- [App.tsx:697-701](file://artifacts/job-application-master-profile/src/App.tsx#L697-L701)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Detailed Component Analysis

### Local Storage Strategy, Version Management, and Migration
- Draft envelope: Stores answers, category index, selected role, job search opt-in, and computed master profile under a versioned key.
- Versioning: The stored object includes a version field; loading normalizes legacy v1 envelopes that only contained an answer map.
- Migration: normalizeAnswerMap ensures backward compatibility by accepting both old and new shapes without losing legacy answers.
- Autosave: Debounced save to localStorage after changes; immediate save on certain user actions; graceful fallback if storage fails.
- Reset: Clears all persisted state when user chooses to start over.

```mermaid
flowchart TD
Start(["App load"]) --> Load["Read localStorage(STORAGE_KEY)"]
Load --> Parse{"Valid JSON?"}
Parse --> |No| Default["Use empty draft"]
Parse --> |Yes| Normalize["normalizeAnswerMap(parsed.answers ?? parsed)"]
Normalize --> Envelope["Build Draft envelope<br/>categoryIndex, selectedRole, jobSearchOptIn"]
Envelope --> SaveTimer["Debounced autosave effect"]
SaveTimer --> Write["Write {version:2, answers, masterProfile, ...}"]
Write --> End(["Ready"])
```

**Diagram sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:598-610](file://artifacts/job-application-master-profile/src/App.tsx#L598-L610)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:598-610](file://artifacts/job-application-master-profile/src/App.tsx#L598-L610)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

### Data Models: Master Profile Structure and Answer Mapping System
- Answer map: A record keyed by question id to string values.
- Semantic mappings: Explicit registry mapping question ids to semantic fields and master profile paths.
- Normalization: Builds typed MasterProfile from answers using helper functions for lists, experience entries, education, certifications, projects, achievements, publications, leadership/volunteering, languages, memberships, and non-resume data.
- Non-resume data: Captures job preferences, location preferences, salary preferences, availability, work authorization, application information, automation information, and application-only information.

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
class MasterProfileContact
class MasterProfileExperience
class MasterProfileEducation
class MasterProfileCertification
class MasterProfileProject
class MasterProfileAchievement
class MasterProfilePublication
class MasterProfileLeadershipVolunteering
class MasterProfileLanguage
class MasterProfileMembership
class MasterProfileSkills
class MasterProfileNonResumeData
MasterProfile --> MasterProfileContact
MasterProfile --> MasterProfileExperience
MasterProfile --> MasterProfileEducation
MasterProfile --> MasterProfileCertification
MasterProfile --> MasterProfileProject
MasterProfile --> MasterProfileAchievement
MasterProfile --> MasterProfilePublication
MasterProfile --> MasterProfileLeadershipVolunteering
MasterProfile --> MasterProfileLanguage
MasterProfile --> MasterProfileMembership
MasterProfile --> MasterProfileSkills
MasterProfile --> MasterProfileNonResumeData
```

**Diagram sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)

**Section sources**
- [masterProfile.ts:9-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L22)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

### Resume Document Schema and Transformation
- Settings: Target title, summary, length, template, date format, job description, selected sections.
- Canonical document: Header, summary, experience, skills, education, certifications, projects, achievements, leadership, languages, publications, additional sections, and section order.
- Mapping: Filters and transforms master profile entries into resume entries, applies formatting rules, and optimizes content selection based on settings.
- Section rendering: Determines which sections are included based on mode (resume/CV) and length.

```mermaid
flowchart TD
A["MasterProfile"] --> B["mapMasterProfileToResumeDocument"]
B --> C["Filter & Format Sections"]
C --> D["ResumeDocument"]
D --> E["resumeSections(mode, length)"]
E --> F["Export PDF/DOCX"]
```

**Diagram sources**
- [resumeDocument.ts:15-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L15-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

**Section sources**
- [resumeDocument.ts:15-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L15-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

### Import Functionality: Existing Resumes, Parsing, and Mapping
- Supported formats: PDF and DOCX.
- Text extraction: Uses pdfjs-dist for PDF and mammoth for DOCX to obtain raw text.
- Section detection: Regex-based heuristics identify common resume sections (summary, experience, education, skills, projects, certifications, achievements).
- Parsing: Extracts contact info, target role/headline, summary, experience entries, education entries, skills/tools, projects, certifications, achievements.
- Mapping to answers: Maps parsed fields into question-id answers for pre-filling the questionnaire.

```mermaid
sequenceDiagram
participant UI as "ResumeImport.tsx"
participant EX as "extractTextFromFile"
participant PR as "parseResumeText"
participant MP as "mapParsedResumeToAnswers"
UI->>EX : File (PDF/DOCX)
EX-->>UI : Raw text
UI->>PR : text
PR-->>UI : ParsedResume
UI->>MP : ParsedResume
MP-->>UI : AnswerMap
UI-->>App : onUpload(AnswerMap)
```

**Diagram sources**
- [ResumeImport.tsx:51-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L99)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)

**Section sources**
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:147-188](file://artifacts/job-application-master-profile/src/resumeParser.ts#L147-L188)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)
- [ResumeImport.tsx:51-99](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L99)

### CSV Data Handling and Validation
- Export: Generates a CSV with columns question_id, category, question, answer for answered questions. Includes BOM for Excel compatibility.
- Validation: Field type inference determines input types (email, url, date, number) and case sensitivity for specific fields. Conditional visibility groups control which questions appear based on prior answers.

```mermaid
flowchart TD
A["Answers"] --> B["downloadCsv()"]
B --> C["Rows: question_id, category, question, answer"]
C --> D["Blob with BOM"]
D --> E["Download job_application_master_profile.csv"]
```

**Diagram sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- [App.tsx:114-136](file://artifacts/job-application-master-profile/src/App.tsx#L114-L136)

**Section sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- [App.tsx:114-136](file://artifacts/job-application-master-profile/src/App.tsx#L114-L136)

### Backup and Restore Mechanisms
- Backup:
  - LocalStorage draft acts as an automatic backup within the browser session.
  - CSV export provides a portable, human-readable backup of answers.
- Restore:
  - On app load, the draft is restored from localStorage with migration support.
  - CSV can be used externally to reconstruct answers by mapping rows back to question ids (conceptual extension point; current code focuses on export).

**Section sources**
- [App.tsx:61-81](file://artifacts/job-application-master-profile/src/App.tsx#L61-L81)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

### Data Integrity Checks and Error Recovery Strategies
- Input validation:
  - Field type inference ensures appropriate inputs for email, URL, date, and numeric fields.
  - Case-sensitive handling for identifiers, URLs, emails, and phone numbers.
  - Conditional visibility prevents irrelevant questions from appearing.
- Robustness:
  - localStorage read/write wrapped in try/catch to avoid crashes on quota or permission errors.
  - Resume import catches parsing errors and displays user-friendly messages.
  - Unsupported file formats are rejected early with clear feedback.

**Section sources**
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- [App.tsx:114-136](file://artifacts/job-application-master-profile/src/App.tsx#L114-L136)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

### Extending Data Models, Adding Import Formats, and Custom Transformations
- Extend master profile:
  - Add new semantic mappings in QUESTION_SEMANTIC_MAPPINGS to link question ids to new fields.
  - Update MasterProfile types and normalization functions to handle new sections or fields.
- Add import formats:
  - Extend extractTextFromFile to support new file types and add corresponding parsers.
  - Enhance parseResumeText with new section patterns and entry parsers.
  - Map new parsed fields into answer ids via mapParsedResumeToAnswers.
- Implement custom transformations:
  - Modify mapMasterProfileToResumeDocument to adjust section content, ordering, or formatting.
  - Adjust resumeSections to include/exclude sections based on mode or length.
  - Customize PDF/DOCX generation in resumeMapper.ts for new layouts or branding.

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Dependency Analysis
Key dependencies and relationships:
- App orchestrates persistence, questionnaire navigation, and triggers imports/exports.
- masterProfile depends on questionnaire mappings to build typed profiles.
- resumeDocument consumes masterProfile to produce canonical resume documents.
- resumeMapper depends on resumeDocument for export logic.
- ResumeImport uses resumeParser to convert uploaded files into answers.

```mermaid
graph LR
App["App.tsx"] --> MP["masterProfile.ts"]
App --> RM["resumeMapper.ts"]
App --> RI["ResumeImport.tsx"]
RI --> RP["resumeParser.ts"]
MP --> RD["resumeDocument.ts"]
RM --> RD
App --> Q["questionnaire.ts"]
```

**Diagram sources**
- [App.tsx:20-26](file://artifacts/job-application-master-profile/src/App.tsx#L20-L26)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeDocument.ts:1-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L23)
- [masterProfile.ts:1-31](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L31)
- [questionnaire.ts:1-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L37)

**Section sources**
- [App.tsx:20-26](file://artifacts/job-application-master-profile/src/App.tsx#L20-L26)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeDocument.ts:1-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L23)
- [masterProfile.ts:1-31](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L31)
- [questionnaire.ts:1-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L37)

## Performance Considerations
- Debounced autosave reduces frequent writes to localStorage.
- Parsing large PDFs may be CPU-intensive; consider streaming or chunking strategies if scaling up.
- Filtering and mapping operations are linear in the size of answers and sections; keep datasets manageable.
- PDF/DOCX generation runs in-browser; ensure minimal memory usage by avoiding excessive detail duplication.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unsupported file format: Ensure uploads are PDF or DOCX; the UI validates and rejects other types.
- Parsing failures: Check resume structure; the parser uses heuristics and may not detect all sections. Review preview fields and manually correct answers.
- Storage errors: If localStorage is unavailable or full, autosave falls back gracefully; use CSV export as an alternative backup.
- Missing fields post-import: Revisit the questionnaire to fill gaps; the import is conservative and avoids inventing data.

**Section sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [App.tsx:638-651](file://artifacts/job-application-master-profile/src/App.tsx#L638-L651)

## Conclusion
The data management system provides a robust, extensible foundation for building and managing a job application master profile. It combines structured data modeling, resilient persistence, flexible import/export, and clear transformation pipelines. By following the extension guidelines, teams can add new data models, import formats, and custom transformations while maintaining data integrity and user experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Appendix A: Key Functions and Their Roles
- normalizeAnswerMap: Ensures answer map compatibility across versions.
- masterProfileFromAnswers: Builds typed master profile from answers.
- mapMasterProfileToResumeDocument: Produces canonical resume document from master profile.
- extractTextFromFile: Reads text from PDF/DOCX.
- parseResumeText: Parses extracted text into structured resume data.
- mapParsedResumeToAnswers: Maps parsed resume data to question-id answers.
- downloadCsv: Exports answers to CSV.
- downloadResumePdf/Docx: Generates downloadable resume files.

**Section sources**
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
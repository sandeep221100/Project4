# Data Models and Mappings

<cite>
**Referenced Files in This Document**
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [questions.py](file://questions.py)
- [questionnaire.csv](file://questionnaire.csv)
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
This document explains the data models and semantic mappings that power the questionnaire system. It covers:
- The MasterProfile structure as the normalized, stable profile model used by all resume consumers
- How questionnaire questions map to semantic fields and then to normalized profile paths
- The transformation pipeline from raw answers to structured profile data
- Configuration of QUESTION_SEMANTIC_MAPPINGS, field validation rules, and data types
- Relationships between questionnaire IDs and semantic fields, including nested objects and arrays
- Examples for adding new semantic fields, modifying existing mappings, and implementing custom transformations
- Data validation, error handling, and migration strategies for schema changes

## Project Structure
The relevant parts of the codebase are organized around a clear separation of concerns:
- masterProfile.ts defines the canonical MasterProfile types and the mapping registry that connects questionnaire IDs to semantic fields and normalized profile paths
- questionnaire.ts builds user-facing question categories and labels from the mapping registry
- resumeDocument.ts maps MasterProfile into a resume-only document suitable for rendering or export
- resumeMapper.ts provides backward-compatible exports and PDF/DOCX download helpers
- questions.py is a generator script that mirrors the mapping and produces questionnaire.csv
- questionnaire.csv is the generated, human-readable specification of questions, types, and mappings per role

```mermaid
graph TB
A["questionnaire.csv"] --> B["questions.py"]
B --> C["masterProfile.ts<br/>QUESTION_SEMANTIC_MAPPINGS"]
C --> D["questionnaire.ts<br/>categories & labels"]
C --> E["resumeDocument.ts<br/>MasterProfile -> ResumeDocument"]
E --> F["resumeMapper.ts<br/>PDF/DOCX exports"]
```

**Diagram sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:42-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L45)
- [questions.py:22-187](file://questions.py#L22-L187)

**Section sources**
- [masterProfile.ts:1-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L192)
- [questionnaire.ts:1-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L306)
- [resumeDocument.ts:1-354](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L354)
- [resumeMapper.ts:1-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L222)
- [questions.py:1-481](file://questions.py#L1-L481)
- [questionnaire.csv:1-200](file://questionnaire.csv#L1-L200)

## Core Components
- MasterProfileAnswerMap: Raw answers keyed by numeric questionnaire ID with string values
- QuestionSemanticMapping: Maps a questionId to a semanticField and a masterProfileField path
- QUESTION_SEMANTIC_MAPPINGS: Central registry defining how each questionnaire question maps to semantic meaning and normalized profile paths
- masterProfileFromAnswers: Transforms raw answers into a fully typed MasterProfile
- resumeDocument mapping: Converts MasterProfile into a renderable ResumeDocument

Key responsibilities:
- Maintain a single source of truth for mappings (masterProfile.ts)
- Derive UI categories and labels from mappings (questionnaire.ts)
- Normalize answers into a stable profile shape (masterProfile.ts)
- Produce resume-ready documents from the profile (resumeDocument.ts)

**Section sources**
- [masterProfile.ts:9-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L22)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)

## Architecture Overview
The system follows a layered architecture:
- Input layer: questionnaire.csv and questions.py define the user flow and mapping metadata
- Mapping layer: QUESTION_SEMANTIC_MAPPINGS connects questionnaire IDs to semantic fields and normalized paths
- Normalization layer: masterProfileFromAnswers converts raw answers into MasterProfile
- Rendering layer: resumeDocument.ts projects MasterProfile into ResumeDocument for export

```mermaid
sequenceDiagram
participant User as "User"
participant Q as "Questionnaire UI"
participant Map as "QUESTION_SEMANTIC_MAPPINGS"
participant Norm as "masterProfileFromAnswers"
participant Prof as "MasterProfile"
participant Doc as "ResumeDocument"
User->>Q : Answer questions (id -> text)
Q->>Map : Resolve semanticField and masterProfileField
Q-->>User : Present category/grouped questions
User->>Norm : Submit answers (id -> text)
Norm->>Prof : Build typed profile
Prof->>Doc : Map to resume sections
Doc-->>User : Export PDF/DOCX
```

**Diagram sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:42-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L45)

## Detailed Component Analysis

### MasterProfile Types and Structure
MasterProfile is the normalized, stable profile model consumed by all downstream systems. It includes:
- contact: name, email, phone, location, links
- professionalIdentity: target role, headline, qualities, industries, differentiators
- summary: professional summary text
- experience: array of experiences with employer, title, dates, responsibilities, achievements, results, tools, etc.
- education: qualifications, institutions, dates, honors
- skills: categorized lists of skills
- certifications, projects, achievements, publications, leadershipVolunteering, languages, memberships
- additionalProfessionalInformation: free-form or structured extras
- nonResume: job preferences, location/salary preferences, availability, work authorization, application information, automation settings, and application-only fields

Nested structures and arrays:
- Arrays are used for multi-value fields such as responsibilities[], achievements[], results[], tools[], details[]
- Nested objects group related fields like contact, professionalIdentity, education, skills, nonResume subsections

Complexity considerations:
- Building MasterProfile involves reading multiple semantic fields per section and aggregating lists
- Experience entries are conditionally included only if any meaningful fields are present

**Section sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [masterProfile.ts:418-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L418-L456)
- [masterProfile.ts:458-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L458-L598)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

### QUESTION_SEMANTIC_MAPPINGS Configuration
- Each entry maps one or more questionnaire IDs to a semanticField and a masterProfileField path
- Semantic fields use dot notation to represent nested objects (e.g., contact.fullName)
- Array semantics are indicated by [] suffixes on masterProfileField paths (e.g., experience[].responsibilities[])
- The mapping supports:
  - Single-field mappings (e.g., contact.email)
  - Multi-question aggregation into one semantic field (e.g., multiple IDs mapping to experience[])
  - Conditional gating via exists flags (e.g., experience.current.exists)
  - Non-resume data under nonResume.* paths for job search and application automation

Relationships:
- questionnaire.ts derives categories and labels from semanticField prefixes
- questions.py mirrors this mapping to generate questionnaire.csv, ensuring consistency across UI and documentation

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [questions.py:22-187](file://questions.py#L22-L187)
- [questionnaire.csv:1-200](file://questionnaire.csv#L1-L200)

### Transformation Pipeline: Raw Answers to Structured Profile
The normalization pipeline performs:
- Input normalization: coerce keys to numbers and values to strings
- Field resolution: resolve semantic fields using QUESTION_SEMANTIC_MAPPINGS
- List parsing: split multi-line or delimited inputs into arrays
- Aggregation: combine multiple semantic fields into arrays where appropriate
- Conditional inclusion: include entries only when meaningful content exists

```mermaid
flowchart TD
Start(["Start normalizeAnswerMap"]) --> Validate["Validate input object"]
Validate --> Keys["Normalize keys to numbers<br/>and values to strings"]
Keys --> MapFields["Resolve semantic fields<br/>via QUESTION_SEMANTIC_MAPPINGS"]
MapFields --> ParseLists["Parse lists from text<br/>(newlines, bullets, semicolons)"]
ParseLists --> Aggregate["Aggregate arrays<br/>and nested objects"]
Aggregate --> IncludeCheck{"Any meaningful content?"}
IncludeCheck --> |Yes| BuildEntry["Build typed entry"]
IncludeCheck --> |No| Skip["Skip empty entry"]
BuildEntry --> Next["Proceed to next section"]
Skip --> Next
Next --> End(["Return MasterProfile"])
```

**Diagram sources**
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:418-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L418-L456)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

**Section sources**
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

### Resume Document Projection
ResumeDocument is a resume-only projection of MasterProfile:
- Header: name, target title, contact, links
- Summary: derived from profile or settings
- Sections: experience, skills, education, certifications, projects, achievements, leadership, languages, publications, additional
- Section ordering adapts based on experience presence
- Formatting utilities handle date ranges, bullet formatting, and content filtering

Export capabilities:
- PDF generation with layout, margins, footers, and page breaks
- DOCX generation with headings, spacing, and bullet points

**Section sources**
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeDocument.ts:100-183](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L100-L183)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)

### Class Diagram: MasterProfile and Related Types
```mermaid
classDiagram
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
class MasterProfileContact {
+fullName
+resumeName
+email
+phone
+location
+linkedinUrl
+portfolioUrl
}
class MasterProfileExperience {
+employer
+title
+location
+startDate
+endDate
+responsibilities
+achievements
+results
+problemsSolved
+leadershipScope
+tools
+departureContext
+sourceDetails
+source
}
class MasterProfileEducation {
+qualification
+subject
+institution
+location
+startDate
+endDate
+result
+honours
+details
}
class MasterProfileSkills {
+professional
+technical
+businessAndDomain
+analytical
+communicationAndLeadership
+tools
+programmingAndSystems
+strongest
+improving
}
class MasterProfileNonResumeData {
+jobPreferences
+salaryPreferences
+locationPreferences
+workAuthorization
+availability
+applicationInformation
+automationInformation
+applicationOnlyInformation
}
MasterProfile --> MasterProfileContact
MasterProfile --> MasterProfileExperience
MasterProfile --> MasterProfileEducation
MasterProfile --> MasterProfileSkills
MasterProfile --> MasterProfileNonResumeData
```

**Diagram sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)

**Section sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)

## Dependency Analysis
- masterProfile.ts depends on no other modules; it defines types and mappings
- questionnaire.ts imports QUESTION_SEMANTIC_MAPPINGS from masterProfile.ts to build categories and labels
- resumeDocument.ts imports MasterProfile types from masterProfile.ts and transforms them into ResumeDocument
- resumeMapper.ts re-exports resumeDocument functions and adds PDF/DOCX export logic
- questions.py mirrors QUESTION_SEMANTIC_MAPPINGS to generate questionnaire.csv

```mermaid
graph LR
MP["masterProfile.ts"] --> QT["questionnaire.ts"]
MP --> RD["resumeDocument.ts"]
RD --> RM["resumeMapper.ts"]
QP["questions.py"] --> QC["questionnaire.csv"]
MP -.mirrored by.-> QP
```

**Diagram sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:42-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L45)
- [questions.py:22-187](file://questions.py#L22-L187)

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:42-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L42-L45)
- [questions.py:22-187](file://questions.py#L22-L187)

## Performance Considerations
- List parsing uses regex splitting and filtering; ensure inputs are trimmed to avoid excessive whitespace processing
- Experience and education builders filter out empty entries early to reduce downstream processing
- Date formatting is applied per entry; batch operations can be optimized if large datasets are processed
- PDF/DOCX generation iterates over sections and entries; consider lazy rendering for very long resumes

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Missing mappings: If a questionnaire ID does not appear in QUESTION_SEMANTIC_MAPPINGS, it will not be included in the profile. Ensure every new question has a corresponding mapping.
- Empty entries: Entries are excluded if no meaningful fields are present. Verify that at least one required field is populated for inclusion.
- Array misalignment: When mapping multiple semantic fields to arrays, ensure list parsing aligns correctly (e.g., languages.language vs languages.proficiency).
- Validation errors: Input normalization coerces values to strings; ensure upstream forms provide expected formats (dates, URLs, emails) to avoid downstream parsing issues.
- Migration strategy: When changing mappings, update both masterProfile.ts and questions.py to keep questionnaire.csv consistent. Test end-to-end flows for affected roles.

**Section sources**
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:418-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L418-L456)
- [questions.py:353-371](file://questions.py#L353-L371)

## Conclusion
The questionnaire system relies on a robust mapping registry and a clear transformation pipeline to convert raw answers into a stable MasterProfile and then into resume-ready documents. By centralizing mappings and maintaining consistency between TypeScript and Python artifacts, the system supports extensibility, validation, and migration while providing a smooth user experience.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Adding a New Semantic Field
Steps:
1. Define the new field in MasterProfile types if necessary
2. Add a mapping entry in QUESTION_SEMANTIC_MAPPINGS linking one or more question IDs to the semantic field and masterProfileField path
3. Update masterProfileFromAnswers to read and populate the new field
4. Mirror the mapping in questions.py and regenerate questionnaire.csv
5. Update resumeDocument.ts if the new field should appear in the resume output

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [questions.py:22-187](file://questions.py#L22-L187)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)

### Modifying Existing Mappings
Guidelines:
- Preserve existing question IDs to maintain compatibility with stored answers and CSV exports
- Update semanticField or masterProfileField paths carefully to avoid breaking downstream consumers
- Regenerate questionnaire.csv and validate UI categories and labels remain correct

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [questions.py:22-187](file://questions.py#L22-L187)

### Implementing Custom Data Transformations
Approach:
- Use helper functions like answer, list, and listFor to parse and aggregate inputs
- For complex transformations, add dedicated functions within masterProfile.ts and call them during profile construction
- Ensure transformations are idempotent and handle edge cases (empty inputs, malformed lists)

**Section sources**
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:418-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L418-L456)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

### Data Validation Rules
- Inputs are normalized to strings; enforce format expectations upstream (email, URL, date)
- Required fields are enforced at the questionnaire level via questionnaire.csv metadata
- Lists are parsed from newlines, bullets, and semicolons; trim and filter empty items
- Conditional branching controls which questions are shown based on previous answers

**Section sources**
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [questionnaire.csv:1-200](file://questionnaire.csv#L1-L200)
- [questions.py:353-371](file://questions.py#L353-L371)

### Error Handling
- normalizeAnswerMap safely handles invalid inputs by returning an empty map
- Experience and education builders skip empty entries to prevent noise in the profile
- ResumeDocument filters out empty sections and entries before rendering

**Section sources**
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:418-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L418-L456)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)

### Migration Strategies for Schema Changes
- Keep question IDs stable to preserve localStorage and CSV compatibility
- Introduce new semantic fields alongside existing ones during transition periods
- Update mappings incrementally and test end-to-end flows for each role
- Regenerate questionnaire.csv and validate UI categories and labels after changes

**Section sources**
- [masterProfile.ts:1-7](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L7)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:22-187](file://questions.py#L22-L187)
# Data Models

<cite>
**Referenced Files in This Document**
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeOptimizer.ts](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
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
This document explains the core data models that power resume and job application workflows:
- MasterProfile: a normalized, strongly typed profile representing personal information, education, work experience, skills, projects, achievements, certifications, languages, publications, leadership/volunteering, memberships, additional professional information, and non-resume application preferences.
- AnswerMap: a raw questionnaire input format keyed by question IDs with string values, including support for conditional logic via semantic mappings.
- Questionnaire schema: categories, questions, types (implicitly text), and relationships between sections and role-based flows.

It also covers transformation patterns from raw answers to normalized profiles, type safety through TypeScript interfaces, validation strategies, examples of model usage, common manipulation patterns, and extension points for adding new fields or question types.

## Project Structure
The relevant modules are organized as follows:
- masterProfile.ts: defines MasterProfileAnswerMap, MasterProfile and all sub-models, semantic mapping registry, and normalization functions.
- questionnaire.ts: defines QuestionnaireQuestion, category labels, question texts, role-based category ordering, and utilities to derive categories for roles.
- resumeDocument.ts: defines ResumeDocument and related types used to render resumes; includes mapping from MasterProfile to ResumeDocument.
- resumeMapper.ts: re-exports resumeDocument types and provides download helpers for PDF/DOCX using ResumeDocument.
- resumeOptimizer.ts: content selection and optimization for ResumeDocument based on target role and optional job description.
- resumeParser.ts: parses uploaded resumes into a ParsedResume and maps it to an AnswerMap compatible with the questionnaire.

```mermaid
graph TB
A["Raw Answers<br/>MasterProfileAnswerMap"] --> B["Normalization<br/>masterProfileFromAnswers()"]
B --> C["MasterProfile"]
C --> D["ResumeDocument<br/>mapMasterProfileToResumeDocument()"]
D --> E["Optimized ResumeDocument<br/>optimizeResumeDocument()"]
E --> F["Exporters<br/>PDF/DOCX"]
G["Uploaded Resume Text"] --> H["ParsedResume<br/>parseResumeText()"]
H --> I["AnswerMap<br/>mapParsedResumeToAnswers()"]
I --> A
```

**Diagram sources**
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeParser.ts:476-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L697)

**Section sources**
- [masterProfile.ts:1-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L733)
- [questionnaire.ts:1-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L306)
- [resumeDocument.ts:1-354](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L354)
- [resumeMapper.ts:1-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L222)
- [resumeOptimizer.ts:1-170](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L1-L170)
- [resumeParser.ts:1-763](file://artifacts/job-application-master-profile/src/resumeParser.ts#L1-L763)

## Core Components
- MasterProfileAnswerMap: Record<number, string> where keys are stable questionnaire IDs and values are user-provided strings. It preserves backward compatibility with localStorage and CSV exports.
- MasterProfile: a comprehensive, normalized profile with typed sections for contact, professional identity, summary, experience, education, skills, certifications, projects, achievements, publications, leadership/volunteering, languages, memberships, additional professional information, and non-resume application data.
- QuestionSemanticMapping: bridges questionnaire IDs to semantic fields and normalized profile paths, enabling flexible mapping and evolution without breaking stored answers.
- QuestionnaireQuestion: represents a single question with id, category, and human-readable question text. Categories group questions for UI flow and role-specific ordering.

Key responsibilities:
- masterProfile.ts: define types, mapping registry, and normalization from answers to MasterProfile.
- questionnaire.ts: define question metadata, categories, and role-based ordering.
- resumeDocument.ts: define ResumeDocument and mapping from MasterProfile to a resume-ready structure.
- resumeOptimizer.ts: optimize and select content for ResumeDocument based on relevance and length settings.
- resumeParser.ts: parse uploaded resumes into ParsedResume and map to AnswerMap.

**Section sources**
- [masterProfile.ts:9-15](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L15)
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeParser.ts:23-72](file://artifacts/job-application-master-profile/src/resumeParser.ts#L23-L72)

## Architecture Overview
The system uses a layered architecture:
- Input layer: Raw answers keyed by question ID (AnswerMap).
- Normalization layer: Maps AnswerMap to MasterProfile using semantic mappings.
- Rendering layer: Converts MasterProfile to ResumeDocument for resume generation.
- Optimization layer: Selects and refines content based on target role and optional job description.
- Export layer: Produces PDF/DOCX from ResumeDocument.

```mermaid
sequenceDiagram
participant User as "User"
participant Parser as "resumeParser.ts"
participant Answers as "AnswerMap"
participant Profile as "masterProfile.ts"
participant Doc as "resumeDocument.ts"
participant Opt as "resumeOptimizer.ts"
participant Export as "resumeMapper.ts"
User->>Parser : Upload resume file
Parser-->>Answers : mapParsedResumeToAnswers()
User->>Profile : Provide/edit answers
Profile->>Profile : normalizeAnswerMap()
Profile->>Profile : masterProfileFromAnswers()
Profile-->>Doc : MasterProfile
Doc->>Doc : mapMasterProfileToResumeDocument()
Doc->>Opt : optimizeResumeDocument()
Opt-->>Doc : Optimized ResumeDocument
Doc->>Export : downloadResumePdf()/downloadResumeDocx()
Export-->>User : Downloaded resume
```

**Diagram sources**
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Detailed Component Analysis

### MasterProfile Model
MasterProfile is the canonical normalized representation of a candidate’s profile. It includes:
- Contact: full name, resume name, email, phone, location, LinkedIn URL, portfolio URL.
- Professional Identity: headline, target role, alternative role, next role, strongest work, qualities, industries, preferred problems, differentiator, value created, career direction, employer takeaway.
- Summary: short professional summary.
- Experience: arrays of current, previous, and additional experiences with employer, title, location, dates, responsibilities, achievements, results, problems solved, leadership scope, tools, departure context, source details, and source kind.
- Education: qualification, subject, institution, location, dates, result, honours, details.
- Skills: categorized lists such as professional, technical, business/domain, analytical, communication/leadership, tools, programming/systems, strongest, improving.
- Certifications: name, issuer, obtained/expiry dates, credential number, active status, details.
- Projects: name, purpose, role, contribution, tools, result, audience, URL, details.
- Achievements: achievement, issuer, date, result, details.
- Publications: title, publication/event, date, contribution, details.
- Leadership/Volunteering: role, organization, contribution, kind.
- Languages: language and proficiency.
- Memberships: name and details.
- Additional Professional Information: other experience, training, additional achievements, standard tell-me-about-yourself.
- Non-Resume Data: job preferences, salary preferences, location preferences, work authorization, availability, application information, automation information, application-only information.

Data transformation highlights:
- answer(): resolves semantic field to the first non-empty answer among mapped question IDs.
- listFor(): splits multi-line or delimited inputs into arrays.
- hasAny(): checks if any of a set of semantic fields have values.
- experience(), education(), certifications(), projects(), achievements(), publications(), leadershipVolunteering(): build typed entries conditionally based on presence of data.
- masterProfileFromAnswers(): orchestrates building the complete MasterProfile.

Type safety:
- All fields are strongly typed with TypeScript interfaces/types.
- Conditional logic ensures only populated entries are included.

Validation strategy:
- Inputs are trimmed and coerced to strings.
- Lists are split and filtered to remove empty items.
- Presence checks prevent inclusion of incomplete entries.

Extension points:
- Add new fields by extending MasterProfile types and corresponding mapping entries in QUESTION_SEMANTIC_MAPPINGS.
- Update normalization functions to handle new semantic fields.

**Section sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [masterProfile.ts:385-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L598)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

### AnswerMap Format and Conditional Logic
AnswerMap is a simple key-value store:
- Keys: stable questionnaire IDs (numbers).
- Values: user-provided strings.

Conditional logic support:
- Semantic mappings associate multiple question IDs to a single semantic field. The answer() function selects the first non-empty value among mapped IDs, enabling fallback behavior and conditional branching based on user responses.
- Example: experience existence flags gate subsequent detailed fields; if not present, those fields are ignored during normalization.

Validation rules:
- normalizeAnswerMap() enforces numeric keys and string values, coercing non-string values safely.
- listFor() handles newline and bullet separators to produce clean arrays.

Common manipulation patterns:
- Merge multiple answers into a single semantic field.
- Build arrays from delimited strings.
- Filter out empty or whitespace-only entries.

Examples:
- Mapping contact fields: question IDs 1–7 map to contact.* fields.
- Mapping experience fields: question IDs 11–20 for current, 21–29 for previous, 30+ for additional.

**Section sources**
- [masterProfile.ts:9-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L22)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)

### Questionnaire Schema
Questionnaire schema defines:
- QuestionnaireQuestion: id, category, question text.
- Category labels: human-friendly names for sections like contact, professional identity, experience, etc.
- Role-based ordering: RESUME_CATEGORY_ORDER defines priority order per role; JOB_SEARCH_CATEGORY_ORDER defines optional job-search sections.
- categoriesForRole(): returns ordered categories for a given role, combining resume and job-search sections.
- resumeCategoryCount(): determines how many categories belong to the resume before optional job-search sections.

Relationships:
- Each question maps to a semantic section via semanticField.split('.')[0].
- Questions are grouped by category for UI rendering and navigation.

Types:
- QuestionnaireQuestion is a lightweight display model.
- RoleId is imported from RoleSelect and used to index role-specific orders.

Example usage:
- Build categories for a specific role to guide the questionnaire flow.
- Use resumeCategoryCount() to insert checkpoints in the UI after completing resume sections.

**Section sources**
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [questionnaire.ts:51-221](file://artifacts/job-application-master-profile/src/questionnaire.ts#L51-L221)
- [questionnaire.ts:223-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L223-L306)

### ResumeDocument Model and Mapping
ResumeDocument is a resume-focused projection of MasterProfile:
- Header: name, target title, contact lines, links.
- Sections: experience, skills, education, certifications, projects, achievements, leadership, languages, publications, additionalSections.
- SectionOrder: controls rendering order based on experience presence.

Mapping process:
- mapMasterProfileToResumeDocument(): transforms MasterProfile into ResumeDocument, formatting dates, deduplicating details, and assembling sections.
- defaultResumeSettings(): provides sensible defaults derived from MasterProfile.
- resumeSections(): filters sections based on mode and length.

Optimization:
- optimizeResumeDocument(): ranks entries by relevance to target role/job description, selects top entries per section, and optimizes wording.

Export:
- resumeMapper.ts exposes downloadResumePdf() and downloadResumeDocx() using ResumeDocument.

**Section sources**
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:299-354](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L299-L354)
- [resumeMapper.ts:24-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L24-L45)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)

### Resume Parsing and Answer Mapping
Parsing pipeline:
- extractTextFromFile(): reads PDF/DOCX and extracts text.
- parseResumeText(): detects sections, extracts contact info, experience, education, skills, projects, certifications, achievements.
- mapParsedResumeToAnswers(): maps parsed fields to AnswerMap keys aligned with questionnaire IDs.

Validation and heuristics:
- Uses regex patterns for emails, phones, URLs, date ranges.
- Heuristics detect job titles, locations, and section headers.
- Conservative approach avoids inventing missing information.

Integration:
- Parsed answers can be pre-filled into the questionnaire, allowing users to review and edit before generating MasterProfile.

**Section sources**
- [resumeParser.ts:12-72](file://artifacts/job-application-master-profile/src/resumeParser.ts#L12-L72)
- [resumeParser.ts:80-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L80-L141)
- [resumeParser.ts:147-188](file://artifacts/job-application-master-profile/src/resumeParser.ts#L147-L188)
- [resumeParser.ts:211-292](file://artifacts/job-application-master-profile/src/resumeParser.ts#L211-L292)
- [resumeParser.ts:294-365](file://artifacts/job-application-master-profile/src/resumeParser.ts#L294-L365)
- [resumeParser.ts:367-450](file://artifacts/job-application-master-profile/src/resumeParser.ts#L367-L450)
- [resumeParser.ts:452-474](file://artifacts/job-application-master-profile/src/resumeParser.ts#L452-L474)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)

## Dependency Analysis
Core dependencies and relationships:
- masterProfile.ts depends on no internal modules but defines the central types and normalization logic.
- questionnaire.ts imports QUESTION_SEMANTIC_MAPPINGS from masterProfile.ts to build question metadata and categories.
- resumeDocument.ts imports MasterProfile types from masterProfile.ts and uses resumeOptimizer.ts for content optimization.
- resumeMapper.ts re-exports resumeDocument types and provides export functions.
- resumeOptimizer.ts depends on MasterProfile and ResumeDocument types.
- resumeParser.ts is independent for parsing but outputs AnswerMap compatible with masterProfile.ts normalization.

```mermaid
graph LR
MP["masterProfile.ts"] --> Q["questionnaire.ts"]
MP --> RD["resumeDocument.ts"]
RD --> RO["resumeOptimizer.ts"]
RM["resumeMapper.ts"] --> RD
RP["resumeParser.ts"] --> MP
```

**Diagram sources**
- [questionnaire.ts:1-2](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L2)
- [resumeDocument.ts:1-9](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L9)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeOptimizer.ts:1-9](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L1-L9)
- [resumeParser.ts:12-15](file://artifacts/job-application-master-profile/src/resumeParser.ts#L12-L15)

**Section sources**
- [masterProfile.ts:1-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L733)
- [questionnaire.ts:1-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L306)
- [resumeDocument.ts:1-354](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L354)
- [resumeMapper.ts:1-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L222)
- [resumeOptimizer.ts:1-170](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L1-L170)
- [resumeParser.ts:1-763](file://artifacts/job-application-master-profile/src/resumeParser.ts#L1-L763)

## Performance Considerations
- Normalization uses efficient lookups via Map for semantic fields to question IDs.
- List splitting and filtering avoid unnecessary allocations by trimming and filtering in one pass.
- Resume optimization ranks entries and slices to limits based on length settings, reducing output size.
- PDF/DOCX generation computes layout incrementally and pages content as needed.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid AnswerMap keys: ensure keys are numeric strings; normalizeAnswerMap() will ignore invalid keys.
- Missing semantic mappings: add entries to QUESTION_SEMANTIC_MAPPINGS when introducing new questionnaire fields.
- Empty sections in ResumeDocument: verify that source fields contain non-empty values; use hasAny() checks during normalization.
- Parsing errors: confirm file formats are supported (PDF/DOCX); check text extraction logs for unexpected layouts.

**Section sources**
- [masterProfile.ts:590-598](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L598)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)

## Conclusion
The data model system provides a robust, type-safe foundation for transforming raw questionnaire answers into a normalized MasterProfile and then into optimized ResumeDocuments for export. The semantic mapping registry enables flexible evolution of questionnaires while preserving backward compatibility. Strong typing, conditional logic, and validation strategies ensure reliable data handling across parsing, normalization, and rendering layers.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Examples of Model Usage
- Building a MasterProfile from answers:
  - Normalize input to MasterProfileAnswerMap.
  - Call masterProfileFromAnswers() to obtain a fully typed profile.
- Generating a resume:
  - Create ResumeSettings using defaultResumeSettings(profile).
  - Map to ResumeDocument via mapMasterProfileToResumeDocument().
  - Optimize via optimizeResumeDocument() and export using resumeMapper functions.

**Section sources**
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

### Extension Points
- Adding new fields:
  - Extend MasterProfile types and update normalization functions.
  - Add semantic mappings for new questionnaire IDs.
- Adding new question types:
  - Introduce new parsing logic in resumeParser.ts if supporting structured inputs beyond text.
  - Update questionnaire.ts to include new categories and role-based ordering.

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questionnaire.ts:223-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L223-L306)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
# Resume Mapping Engine

<cite>
**Referenced Files in This Document**
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [resumeOptimizer.ts](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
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
This document explains the resume mapping engine that transforms a normalized MasterProfile into a structured, export-ready ResumeDocument. It focuses on the mapMasterProfileToResumeDocument function and how it processes profile sections (education, experience, skills, projects, certifications, achievements, leadership, languages, publications, and additional sections). It also documents the ResumeDocument structure, section organization, data transformation logic, handling of optional fields, validation rules, and integration with the template system via settings. Examples illustrate how different profile configurations result in various resume layouts.

## Project Structure
The mapping engine is implemented as a small set of focused modules:
- Data model and mapping: masterProfile.ts defines the canonical MasterProfile shape and utilities to normalize questionnaire answers into this model.
- Resume types and mapping: resumeDocument.ts defines ResumeDocument, section types, default settings, and the core mapping function mapMasterProfileToResumeDocument.
- Optimization: resumeOptimizer.ts performs relevance scoring, content selection, and wording optimization based on target role and job description.
- Export and formatting: resumeMapper.ts provides PDF/DOCX export helpers and re-exports the mapping API for compatibility.
- Import pipeline: resumeParser.ts parses uploaded resumes into a ParsedResume and maps them back into the questionnaire answer map used to build a MasterProfile.

```mermaid
graph TB
A["masterProfile.ts<br/>MasterProfile + normalization"] --> B["resumeDocument.ts<br/>mapMasterProfileToResumeDocument"]
B --> C["resumeOptimizer.ts<br/>optimizeResumeDocument"]
C --> D["resumeMapper.ts<br/>PDF/DOCX export"]
E["resumeParser.ts<br/>Import from PDF/DOCX"] --> A
```

**Diagram sources**
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)

**Section sources**
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)

## Core Components
- MasterProfile: Canonical input model containing contact, professional identity, summary, experience, education, skills, certifications, projects, achievements, leadership/volunteering, languages, memberships, and additional professional information.
- ResumeDocument: Canonical output model with header, summary, typed sections, and sectionOrder.
- ResumeSettings: Controls target title, summary override, length, template, date format, job description, and selected sections.
- mapMasterProfileToResumeDocument: Pure projection from MasterProfile to ResumeDocument, including filtering, mapping, and ordering.
- optimizeResumeDocument: Content selection and wording optimization driven by relevance scoring against target role and job description.
- Export helpers: PDF and DOCX rendering using jsPDF and docx libraries.

Key responsibilities:
- Normalize and validate presence of content before inclusion.
- Map fields consistently across sections.
- Format dates according to settings.
- Order sections based on experience presence.
- Optimize entries for relevance and completeness.
- Render final documents with consistent styling.

**Section sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeOptimizer.ts:93-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Architecture Overview
The end-to-end flow:
1. Input: Either user-provided questionnaire answers or an uploaded resume file.
2. Normalization: Answers are converted to MasterProfile; uploaded files are parsed and mapped back to answers then to MasterProfile.
3. Mapping: mapMasterProfileToResumeDocument builds a structured ResumeDocument.
4. Optimization: optimizeResumeDocument selects and refines entries based on target role and job description.
5. Rendering: resumeMapper exports to PDF or DOCX with consistent layout and styling.

```mermaid
sequenceDiagram
participant User as "User"
participant Parser as "resumeParser.ts"
participant Model as "masterProfile.ts"
participant Mapper as "resumeDocument.ts"
participant Optimizer as "resumeOptimizer.ts"
participant Exporter as "resumeMapper.ts"
User->>Parser : Upload PDF/DOCX
Parser-->>Model : AnswerMap -> MasterProfile
User->>Mapper : Provide MasterProfile + Settings
Mapper->>Optimizer : optimizeResumeDocument(doc, profile, settings)
Optimizer-->>Mapper : Optimized ResumeDocument
Mapper->>Exporter : downloadResumePdf / downloadResumeDocx
Exporter-->>User : Professional resume/CV file
```

**Diagram sources**
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Detailed Component Analysis

### ResumeDocument structure and section organization
- Header: name, targetTitle, contact, links.
- Summary: text derived from settings or profile.
- Sections: experience, skills, education, certifications, projects, achievements, leadership, languages, publications, additionalSections.
- sectionOrder: dynamic order based on whether experience exists; experienced candidates get experience first, otherwise education leads.

Section titles are standardized and used during export. The resumeSections helper filters extended sections (leadership, languages, publications, additional) depending on mode and length.

**Section sources**
- [resumeDocument.ts:25-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L25-L96)
- [resumeDocument.ts:299-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L299-L343)

### mapMasterProfileToResumeDocument: processing logic
This function performs:
- Filtering: Only include entries with meaningful content.
- Mapping: Convert MasterProfile fields to ResumeEntry/ResumeExperience/ResumeEducation shapes.
- Formatting: Apply date formatting per settings.
- Aggregation: Group skills into categorized entries.
- Ordering: Determine sectionOrder based on experience presence.
- Optimization: Pass through optimizeResumeDocument for relevance-based selection and refinement.

Processing highlights:
- Experience: Maps responsibilities, achievements, results, problems solved, leadership scope, tools; deduplicates details.
- Education: Maps qualification, institution, location, dates, subject/result/honours/details.
- Certifications: Maps name, issuer, obtained/expiry dates, credential number, active status, details.
- Skills: Groups multiple skill categories into labeled entries.
- Projects: Maps name, role/purpose subtitle, contribution/result/audience/tools/details, URL.
- Achievements/Publications/Leadership/Languages: Mapped with appropriate titles, subtitles, dates, and details.
- Additional sections: Dynamically created from memberships and other professional info.

**Section sources**
- [resumeDocument.ts:116-206](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L116-L206)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)

### Date formatting and optional field handling
- formatDate formats single dates; formatDateRange creates “start – end” or “end only” strings, substituting “Present” when appropriate.
- hasText ensures optional fields are trimmed and non-empty before inclusion.
- Optional fields are safely ignored if empty, preventing blank entries in the output.

**Section sources**
- [resumeDocument.ts:98-114](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L98-L114)

### Optimization and relevance scoring
- analyzeResumeRelevance scores each entry based on keyword matches, role alignment, recency, evidence strength, and completeness.
- filterEntry removes irrelevant entries when a job description is provided; matched details are retained.
- selectEntries ranks and limits entries per section based on length setting.
- supportedBullet composes bullet points from action, tool, and result components when applicable.

```mermaid
flowchart TD
Start(["Start optimizeResumeDocument"]) --> Score["Score entries by relevance"]
Score --> Filter{"Job description provided?"}
Filter --> |Yes| RemoveIrrelevant["Remove low-relevance entries"]
Filter --> |No| KeepAll["Keep all entries"]
RemoveIrrelevant --> Rank["Rank by score and index"]
KeepAll --> Rank
Rank --> Limit["Apply length limits per section"]
Limit --> Refine["Optimize detail wording"]
Refine --> End(["Return optimized ResumeDocument"])
```

**Diagram sources**
- [resumeOptimizer.ts:93-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L162)

**Section sources**
- [resumeOptimizer.ts:29-71](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L29-L71)
- [resumeOptimizer.ts:93-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L162)

### Export integration and template effects
- Template selection affects visual accent color in PDF export.
- Mode ('resume' vs 'cv') controls which extended sections are included and influences file naming.
- Length ('1', '2', 'full') drives entry limits during optimization and affects rendering behavior.
- DateFormat controls how dates appear in both mapping and export.

Export functions:
- downloadResumePdf: Renders header, summary, and sections with consistent typography and spacing; adds footers and page breaks.
- downloadResumeDocx: Builds a structured Word document with headings, bullets, and tabbed date alignment.

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### Example scenarios: profile configurations to resume layouts
- Experienced candidate: Section order starts with Professional Experience; limited entries per section based on length; extended sections may be hidden in resume mode.
- Recent graduate: Section order starts with Education; fewer experience entries; emphasis on projects and skills.
- Job-specific optimization: With a job description, low-relevance entries are filtered; details are refined to highlight matching terms.
- CV mode: Includes extended sections like Leadership & Volunteering, Languages, Publications, and Additional for a comprehensive view.

[No sources needed since this section synthesizes behavior without quoting specific code]

## Dependency Analysis
- resumeDocument.ts depends on masterProfile.ts types and resumeOptimizer.ts for optimization.
- resumeMapper.ts depends on resumeDocument.ts for types and functions, and uses external libraries (docx, jspdf) for export.
- resumeOptimizer.ts depends on masterProfile.ts types and resumeDocument.ts types.
- resumeParser.ts is independent but feeds into masterProfile.ts via answer mapping.

```mermaid
graph LR
MP["masterProfile.ts"] --> RD["resumeDocument.ts"]
RD --> RO["resumeOptimizer.ts"]
RD --> RM["resumeMapper.ts"]
RP["resumeParser.ts"] --> MP
```

**Diagram sources**
- [resumeDocument.ts:1-9](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L9)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeOptimizer.ts:1-9](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L1-L9)
- [resumeParser.ts:1-16](file://artifacts/job-application-master-profile/src/resumeParser.ts#L1-L16)

**Section sources**
- [resumeDocument.ts:1-9](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L9)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeOptimizer.ts:1-9](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L1-L9)
- [resumeParser.ts:1-16](file://artifacts/job-application-master-profile/src/resumeParser.ts#L1-L16)

## Performance Considerations
- Filtering and deduplication reduce output size and improve readability.
- Relevance scoring is linear over entries and details; keep job descriptions concise to avoid excessive term extraction overhead.
- PDF/DOCX generation can be memory-intensive for large documents; consider limiting length and sections for faster exports.
- Date parsing and string operations are lightweight; ensure inputs are well-formed to minimize retries.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Empty sections: Ensure at least one field per entry has content; the mapper filters out entries lacking meaningful data.
- Unexpected section order: If no experience content is detected, education will lead; add experience entries to prioritize experience first.
- Dates not formatted: Verify date strings parse correctly; invalid dates fall back to raw values.
- Missing extended sections: In resume mode with short length, extended sections may be hidden; switch to cv mode or full length to include them.
- Low relevance after optimization: Provide a detailed job description to guide selection; adjust target title to align with desired role.

Validation tips:
- Use resumeEntryDisplayValues to inspect flattened display values for any entry.
- Check resumeSections output to confirm which sections are rendered for a given mode and length.

**Section sources**
- [resumeDocument.ts:345-353](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L345-L353)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Conclusion
The resume mapping engine provides a robust, configurable pipeline from normalized profile data to polished resume documents. The mapMasterProfileToResumeDocument function centralizes mapping logic, while optimization tailors content to target roles and job descriptions. Export helpers ensure consistent presentation across PDF and DOCX formats. By leveraging settings such as template, length, date format, and selected sections, users can produce tailored resumes that emphasize relevant experience and skills.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Data models overview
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
class ResumeDocument {
+header
+summary
+experience[]
+skills[]
+education[]
+certifications[]
+projects[]
+achievements[]
+leadership[]
+languages[]
+publications[]
+additionalSections[]
+sectionOrder[]
}
class ResumeSettings {
+targetTitle
+summary
+length
+template
+dateFormat
+jobDescription
+selectedSections[]
}
MasterProfile --> ResumeDocument : "mapped by"
ResumeSettings --> ResumeDocument : "configures"
```

**Diagram sources**
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [resumeDocument.ts:11-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L96)

### Key function reference
- mapMasterProfileToResumeDocument(profile, settings): Produces a structured ResumeDocument from MasterProfile and settings.
- optimizeResumeDocument(doc, profile, settings): Selects and refines entries based on relevance and constraints.
- resumeSections(doc, mode, length): Determines renderable sections for export.
- downloadResumePdf/docx(doc, mode, settings): Exports to PDF or DOCX with consistent styling.

**Section sources**
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)
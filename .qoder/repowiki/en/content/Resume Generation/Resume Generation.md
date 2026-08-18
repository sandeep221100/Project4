# Resume Generation

<cite>
**Referenced Files in This Document**
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeOptimizer.ts](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [theme.css](file://artifacts/job-application-master-profile/src/styles/theme.css)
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
This document explains the resume generation system that transforms a normalized master profile into professional, export-ready documents. It covers how structured profile data is mapped to a canonical resume model, how content is optimized and tailored for target roles, and how multiple output formats are produced (PDF, Word, CSV). It also documents the template system, layout optimization, preview behavior, customization options, and integration with jsPDF and docx libraries. Guidance is included for creating custom templates, adding new export formats, and optimizing layouts for different use cases.

## Project Structure
The resume generation system lives primarily under the job application master profile artifact. The key modules are:
- Data modeling and mapping: masterProfile.ts, resumeDocument.ts
- Optimization and relevance: resumeOptimizer.ts
- Export and formatting: resumeMapper.ts
- UI and preview: ResumeBuilder.tsx, App.tsx
- Import pipeline: resumeParser.ts, ResumeImport.tsx
- Styling and templates: theme.css

```mermaid
graph TB
A["Master Profile<br/>masterProfile.ts"] --> B["Canonical Resume Model<br/>resumeDocument.ts"]
B --> C["Content Optimization & Tailoring<br/>resumeOptimizer.ts"]
C --> D["Export: PDF<br/>jsPDF<br/>resumeMapper.ts"]
C --> E["Export: Word<br/>docx<br/>resumeMapper.ts"]
C --> F["Export: CSV<br/>App.tsx"]
G["UI Preview & Settings<br/>ResumeBuilder.tsx"] --> B
H["Resume Import<br/>resumeParser.ts / ResumeImport.tsx"] --> A
I["Templates & Layout<br/>theme.css"] --> G
```

**Diagram sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [theme.css:1105-1186](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1186)

**Section sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [theme.css:1105-1186](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1186)

## Core Components
- Master profile normalization: Converts questionnaire answers into a stable, typed MasterProfile structure used across the app.
- Canonical resume model: Defines ResumeDocument, sections, entries, settings, and utilities for section ordering and display values.
- Content optimization: Analyzes relevance against target role and optional job description, selects and ranks entries, and optimizes bullet wording.
- Export layer: Produces PDF via jsPDF and Word via docx; CSV export is provided from the review screen.
- UI and preview: Live preview with page pagination, template selection, date format control, and section toggles.
- Import pipeline: Parses uploaded PDF/DOCX resumes into pre-filled answers for the questionnaire.

**Section sources**
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:15-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L15-L23)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [resumeOptimizer.ts:52-71](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L52-L71)
- [resumeOptimizer.ts:93-110](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L110)
- [resumeOptimizer.ts:130-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L130-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

## Architecture Overview
The system follows a clear pipeline:
1. Input: Questionnaire answers or imported resume text become a MasterProfile.
2. Mapping: MasterProfile maps to a canonical ResumeDocument with standardized sections and entries.
3. Optimization: Content is ranked and trimmed based on target role and optional job description.
4. Rendering: UI builds a live preview with page breaks and template styling.
5. Export: PDF and Word are generated using jsPDF and docx; CSV is exported from the review screen.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "ResumeBuilder.tsx"
participant Map as "resumeDocument.ts"
participant Opt as "resumeOptimizer.ts"
participant PDF as "jsPDF (resumeMapper.ts)"
participant DOCX as "docx (resumeMapper.ts)"
participant CSV as "App.tsx"
User->>UI : Adjust settings (template, length, sections)
UI->>Map : mapMasterProfileToResumeDocument(profile, settings)
Map->>Opt : optimizeResumeDocument(doc, profile, settings)
Opt-->>Map : Optimized ResumeDocument
Map-->>UI : ResumeDocument
UI->>PDF : downloadResumePdf(doc, mode, settings)
UI->>DOCX : downloadResumeDocx(doc, mode, settings)
UI->>CSV : onDownloadCsv()
PDF-->>User : PDF file
DOCX-->>User : Word file
CSV-->>User : CSV file
```

**Diagram sources**
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Detailed Component Analysis

### Master Profile Normalization
- Purpose: Convert raw questionnaire answers into a strongly-typed MasterProfile.
- Key behaviors:
  - Maps question IDs to semantic fields and then to normalized paths.
  - Builds experience, education, skills, projects, certifications, achievements, publications, leadership/volunteering, languages, memberships, and additional info.
  - Provides helper functions to normalize answer maps and list parsing.

```mermaid
flowchart TD
Start(["Answers"]) --> Normalize["normalizeAnswerMap()"]
Normalize --> BuildProfile["masterProfileFromAnswers()"]
BuildProfile --> Experience["experience()"]
BuildProfile --> Education["education()"]
BuildProfile --> Skills["skills[]"]
BuildProfile --> Projects["projects()"]
BuildProfile --> Certs["certifications()"]
BuildProfile --> Achievements["achievements()"]
BuildProfile --> Publications["publications()"]
BuildProfile --> Leadership["leadershipVolunteering()"]
BuildProfile --> Languages["languages[]"]
BuildProfile --> Additional["additionalProfessionalInformation"]
Additional --> End(["MasterProfile"])
```

**Diagram sources**
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

### Canonical Resume Model and Mapping
- Purpose: Define a clean, exportable ResumeDocument and map MasterProfile to it.
- Key behaviors:
  - Types define header, summary, sections, entries, and settings.
  - Formatting helpers handle date ranges and text presence checks.
  - Section titles and order are derived from experience presence.
  - Default settings provide sensible defaults for target title, summary, length, template, date format, and selected sections.

```mermaid
classDiagram
class ResumeSettings {
+string targetTitle
+string summary
+string length
+string template
+string dateFormat
+string jobDescription
+ResumeSectionKey[] selectedSections
}
class ResumeHeader {
+string name
+string targetTitle
+string[] contact
+string[] links
}
class ResumeExperience {
+string employer
+string title
+string dates
+string location
+string[] details
}
class ResumeEducation {
+string qualification
+string institution
+string location
+string dates
+string[] details
}
class ResumeEntry {
+string title
+string subtitle
+string dates
+string[] details
+string url
}
class ResumeAdditionalSection {
+string title
+ResumeEntry[] entries
}
class ResumeDocument {
+ResumeHeader header
+string summary
+ResumeExperience[] experience
+ResumeEntry[] skills
+ResumeEducation[] education
+ResumeEntry[] certifications
+ResumeEntry[] projects
+ResumeEntry[] achievements
+ResumeEntry[] leadership
+ResumeEntry[] languages
+ResumeEntry[] publications
+ResumeAdditionalSection[] additionalSections
+ResumeSectionKey[] sectionOrder
}
ResumeDocument --> ResumeHeader
ResumeDocument --> ResumeExperience
ResumeDocument --> ResumeEducation
ResumeDocument --> ResumeEntry
ResumeDocument --> ResumeAdditionalSection
```

**Diagram sources**
- [resumeDocument.ts:15-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L15-L23)
- [resumeDocument.ts:25-59](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L25-L59)
- [resumeDocument.ts:75-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L75-L96)

**Section sources**
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:299-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L299-L343)

### Content Optimization and Tailoring
- Purpose: Rank and select evidence to match a target role and optional job description.
- Key behaviors:
  - Extracts terms from job descriptions (skills, tools, qualifications, responsibilities, domain terms).
  - Scores entries by match ratio, role boost, recency, evidence strength, completeness, and section weight.
  - Filters and trims entries per section based on resume length limits.
  - Optimizes bullet phrasing to action-result style when possible.

```mermaid
flowchart TD
JD["Job Description"] --> Terms["extractJobDescriptionTerms()"]
Doc["ResumeDocument"] --> Score["analyzeResumeRelevance()"]
Terms --> Score
Score --> Select["selectEntries() with lengthLimits()"]
Select --> Optimize["optimiseDetail()"]
Optimize --> Result["Optimized ResumeDocument"]
```

**Diagram sources**
- [resumeOptimizer.ts:52-71](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L52-L71)
- [resumeOptimizer.ts:93-110](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L110)
- [resumeOptimizer.ts:130-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L130-L162)

**Section sources**
- [resumeOptimizer.ts:29-40](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L29-L40)
- [resumeOptimizer.ts:52-71](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L52-L71)
- [resumeOptimizer.ts:93-110](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L93-L110)
- [resumeOptimizer.ts:112-134](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L112-L134)
- [resumeOptimizer.ts:136-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L136-L162)
- [resumeOptimizer.ts:164-169](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L164-L169)

### Export Layer: PDF, Word, CSV
- PDF export: Uses jsPDF to draw header, summary, sections, and entries with margins, footers, and page breaks. Template accent color changes based on template choice.
- Word export: Uses docx to build paragraphs, headings, bullets, and tab stops for dates; generates a downloadable blob.
- CSV export: Exports questionnaire answers with headers and UTF-8 BOM for compatibility.

```mermaid
sequenceDiagram
participant UI as "ResumeBuilder.tsx"
participant Mapper as "resumeMapper.ts"
participant PDF as "jsPDF"
participant DOCX as "docx"
participant CSV as "App.tsx"
UI->>Mapper : downloadResumePdf(doc, mode, settings)
Mapper->>PDF : create A4 document, write header/sections/entries
PDF-->>UI : save("professional_resume.pdf")
UI->>Mapper : downloadResumeDocx(doc, mode, settings)
Mapper->>DOCX : build Document with sections and children
DOCX-->>UI : Blob -> download("professional_resume.docx")
UI->>CSV : onDownloadCsv()
CSV-->>UI : download("job_application_master_profile.csv")
```

**Diagram sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

### Preview and Page Layout
- Live preview: Renders ResumeDocument blocks into a paper-like view with header, summary, and sections.
- Pagination: Measures block heights and splits into pages based on container capacity.
- Template styling: Applies CSS classes for ATS vs modern templates, controlling colors, borders, and typography.

```mermaid
flowchart TD
Blocks["ResumeBlocks"] --> Measure["measureRef height"]
Measure --> Split["Split into pages by capacity"]
Split --> Render["Render current page"]
Render --> Style["Apply template styles (ATS/modern)"]
```

**Diagram sources**
- [ResumeBuilder.tsx:57-70](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L70)
- [ResumeBuilder.tsx:147-187](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L187)
- [theme.css:1105-1186](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1186)

**Section sources**
- [ResumeBuilder.tsx:57-70](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L70)
- [ResumeBuilder.tsx:103-120](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L103-L120)
- [ResumeBuilder.tsx:147-187](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L187)
- [theme.css:1105-1186](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1186)

### Resume Import Pipeline
- File reading: Supports PDF and DOCX uploads; extracts raw text using pdfjs-dist and mammoth.
- Parsing: Detects sections (summary, experience, education, skills, projects, certifications, achievements), extracts contact info, and parses entries.
- Mapping to questionnaire: Converts parsed fields into an AnswerMap to pre-fill the questionnaire for user review.

```mermaid
sequenceDiagram
participant UI as "ResumeImport.tsx"
participant Parser as "resumeParser.ts"
participant PDFJS as "pdfjs-dist"
participant Mammoth as "mammoth"
UI->>Parser : extractTextFromFile(file)
alt PDF
Parser->>PDFJS : getDocument(), getPage(), getTextContent()
PDFJS-->>Parser : lines
else DOCX
Parser->>Mammoth : extractRawText()
Mammoth-->>Parser : text
end
Parser->>Parser : parseResumeText(text)
Parser-->>UI : ParsedResume
UI->>UI : buildParsedPreview() -> AnswerMap
```

**Diagram sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)

**Section sources**
- [resumeParser.ts:12-17](file://artifacts/job-application-master-profile/src/resumeParser.ts#L12-L17)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:147-188](file://artifacts/job-application-master-profile/src/resumeParser.ts#L147-L188)
- [resumeParser.ts:211-292](file://artifacts/job-application-master-profile/src/resumeParser.ts#L211-L292)
- [resumeParser.ts:294-365](file://artifacts/job-application-master-profile/src/resumeParser.ts#L294-L365)
- [resumeParser.ts:367-401](file://artifacts/job-application-master-profile/src/resumeParser.ts#L367-L401)
- [resumeParser.ts:403-450](file://artifacts/job-application-master-profile/src/resumeParser.ts#L403-L450)
- [resumeParser.ts:452-474](file://artifacts/job-application-master-profile/src/resumeParser.ts#L452-L474)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

## Dependency Analysis
- MasterProfile depends on questionnaire mappings and provides a normalized data contract.
- ResumeDocument depends on MasterProfile types and uses resumeOptimizer for content selection.
- resumeMapper depends on jsPDF and docx for exports and uses resumeDocument utilities for sections and display values.
- ResumeBuilder depends on resumeDocument, resumeMapper, and resumeOptimizer for live preview and tailoring feedback.
- resumeParser integrates external libraries (pdfjs-dist, mammoth) to read files and parse content.

```mermaid
graph LR
MP["masterProfile.ts"] --> RD["resumeDocument.ts"]
RD --> RO["resumeOptimizer.ts"]
RO --> RM["resumeMapper.ts"]
RM --> JS["jsPDF"]
RM --> DX["docx"]
RB["ResumeBuilder.tsx"] --> RD
RB --> RM
RB --> RO
RP["resumeParser.ts"] --> RI["ResumeImport.tsx"]
```

**Diagram sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

**Section sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeOptimizer.ts:142-162](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L142-L162)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)

## Performance Considerations
- PDF generation: Text wrapping and page break calculations occur per entry; large detail lists can increase rendering time. Consider limiting detail counts for very long resumes.
- Word generation: Building many Paragraph objects can be memory-intensive; prefer concise details and avoid excessive bullets.
- Relevance scoring: Term extraction and matching run per section and entry; keep job descriptions focused to reduce processing overhead.
- Preview pagination: Measuring DOM heights triggers reflows; batching updates and minimizing frequent setting changes improves responsiveness.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Unsupported file format during import: Ensure uploaded files are PDF or DOCX; otherwise, an error is shown and processing halts.
- No fields extracted: If parsing cannot confidently identify fields, continue to the questionnaire manually.
- Empty resume preview: Complete relevant profile questions; empty sections remain hidden until populated.
- CSV export issues: The CSV includes a UTF-8 BOM for compatibility; ensure your spreadsheet software supports it.

**Section sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [ResumeBuilder.tsx:112-120](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L112-L120)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Conclusion
The resume generation system provides a robust, extensible pipeline from master profile data to professional documents. It supports multiple output formats, intelligent content optimization, and a flexible template system. Users can tailor resumes to target roles, customize sections and formatting, and export results in PDF, Word, or CSV. The architecture separates concerns cleanly, enabling easy extension for new templates and export formats.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Creating Custom Templates
- Add a new template option in settings and update default/template logic:
  - Extend ResumeTemplate type and add a new value.
  - Update defaultResumeSettings if needed.
  - In resumeMapper, adjust accent colors and formatting for the new template.
  - In theme.css, add CSS rules for the new template class to control visual appearance.
- Validate by updating the UI select options and testing PDF/Word outputs.

**Section sources**
- [resumeDocument.ts:11-13](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L13)
- [resumeDocument.ts:208-218](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L218)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)
- [theme.css:1105-1186](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1186)

### Adding New Export Formats
- Implement a new export function similar to downloadResumePdf/downloadResumeDocx:
  - Accept ResumeDocument, mode, and settings.
  - Use appropriate library or generate a file blob.
  - Trigger browser download via anchor element.
- Wire up a new button in ResumeBuilder’s export actions.

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [ResumeBuilder.tsx:285-295](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L285-L295)

### Optimizing Resume Layouts for Different Use Cases
- For ATS-friendly outputs:
  - Use ATS template and concise details; rely on standard headings and bullet points.
  - Limit sections to core ones (experience, skills, education, certifications).
- For modern presentations:
  - Use modern template; include extended sections (leadership, languages, publications, additional).
  - Emphasize visual hierarchy with accent colors and spacing.
- Length control:
  - Choose 1-page or 2-page limits to prioritize high-relevance content.
  - Use “Tailor Resume” to rank and filter evidence based on target role and job description.

**Section sources**
- [resumeDocument.ts:208-218](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L218)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [resumeOptimizer.ts:136-140](file://artifacts/job-application-master-profile/src/resumeOptimizer.ts#L136-L140)
- [ResumeBuilder.tsx:237-251](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L237-L251)
- [ResumeBuilder.tsx:272-282](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L272-L282)
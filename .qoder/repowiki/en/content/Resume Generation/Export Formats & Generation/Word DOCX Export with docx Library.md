# Word DOCX Export with docx Library

<cite>
**Referenced Files in This Document**
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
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
This document explains the Word document export functionality implemented using the docx library. It focuses on the downloadResumeDocx function, detailing how a structured resume document is built from data models into a downloadable .docx file. It covers document structure creation, paragraph hierarchy, text formatting, spacing and layout configuration (including margins and tab stops), dynamic section rendering, and the browser-side blob-to-download flow. It also provides guidance for customizing styles, adding new formatting options, and handling large documents efficiently.

## Project Structure
The DOCX export logic resides in the job application artifact under src/resumeMapper.ts, which imports types and utilities from src/resumeDocument.ts. The key responsibilities are:
- Data modeling and section selection: resumeDocument.ts defines the ResumeDocument shape and helper functions to compute sections based on mode and length.
- DOCX generation: resumeMapper.ts implements downloadResumeDocx to build paragraphs, apply headings, alignment, spacing, bullets, and tab stops, then package and trigger a download.

```mermaid
graph TB
A["resumeDocument.ts<br/>Types & Section Selection"] --> B["resumeMapper.ts<br/>downloadResumeDocx"]
B --> C["docx library<br/>Document, Paragraph, TextRun,<br/>HeadingLevel, AlignmentType,<br/>Packer.toBlob"]
C --> D["Browser Blob + URL<br/>Automatic Download"]
```

**Diagram sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

**Section sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Core Components
- downloadResumeDocx(doc, mode, settings): Builds a DOCX document from a ResumeDocument, applies header, summary, and dynamic sections, then triggers a browser download.
- resumeSections(doc, mode, length): Computes which sections to include based on mode ('resume' or 'cv') and length ('1', '2', 'full').
- Entry helpers: entryTitleForExport, entrySubtitleForExport, entryDatesForExport format display values for each entry type.

Key behaviors:
- Header: name as TITLE, target title as bold centered line, contact/links joined and centered.
- Summary: HEADING_1 section title followed by body text.
- Sections: Each section rendered as HEADING_1; entries composed with bold heading, optional subtitle, and right-aligned dates via tab stop.
- Details: Bullet points per detail line.
- Margins: Page margins configured at document level.
- Download: Packer.toBlob creates a Blob, URL.createObjectURL generates a temporary URL, an anchor element triggers the download, and the URL is revoked afterward.

**Section sources**
- [resumeMapper.ts:166-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L166-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Architecture Overview
The export pipeline transforms a typed ResumeDocument into a DOCX file through structured paragraph construction and browser-based download.

```mermaid
sequenceDiagram
participant Caller as "Caller"
participant Mapper as "downloadResumeDocx"
participant Docx as "docx library"
participant Browser as "Browser"
Caller->>Mapper : call with (doc, mode, settings)
Mapper->>Mapper : build children (Paragraph[])
Mapper->>Mapper : add header (TITLE, center, spacing)
Mapper->>Mapper : add summary (HEADING_1, keepNext)
Mapper->>Mapper : iterate resumeSections()
Mapper->>Mapper : add section titles (HEADING_1)
Mapper->>Mapper : add entries (TextRun, tabStops, bullets)
Mapper->>Docx : Packer.toBlob(Document{sections, page margins})
Docx-->>Mapper : Blob
Mapper->>Browser : URL.createObjectURL(blob)
Mapper->>Browser : create <a>, set href/download, click(), remove()
Browser-->>Caller : file downloaded
```

**Diagram sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Detailed Component Analysis

### downloadResumeDocx Implementation
- Document structure:
  - Header:
    - Name: Paragraph with HeadingLevel.TITLE, AlignmentType.CENTER, after spacing.
    - Target title: Paragraph containing a bold TextRun, centered, after spacing.
    - Contact/links: Single centered paragraph joining contact and links, after spacing.
  - Summary:
    - Section title: HEADING_1 with before/after spacing and keepNext.
    - Body: Paragraph with after spacing and keepNext.
  - Dynamic sections:
    - For each section from resumeSections:
      - Section title: HEADING_1 with before/after spacing and keepNext.
      - Entries:
        - Title row: Paragraph with multiple TextRuns (bold title, optional subtitle, date via tab). Uses tabStops for right-aligned dates.
        - Details: Bullet paragraphs with after spacing; keepNext used to avoid page breaks between related lines.
  - Page margins: Configured in Document properties (top/right/bottom/left).
  - Download:
    - Packer.toBlob converts Document to Blob.
    - URL.createObjectURL creates a temporary URL.
    - Anchor element triggers download with filename based on mode.
    - Cleanup removes anchor and revokes URL.

```mermaid
flowchart TD
Start(["Start downloadResumeDocx"]) --> BuildHeader["Build header paragraphs<br/>TITLE, bold target title, centered contact"]
BuildHeader --> AddSummary{"Has summary?"}
AddSummary --> |Yes| SummarySection["Add HEADING_1 'PROFESSIONAL SUMMARY'<br/>and body paragraph"]
AddSummary --> |No| SectionsLoop["Iterate resumeSections()"]
SummarySection --> SectionsLoop
SectionsLoop --> ForEachSection["For each section:<br/>Add HEADING_1 title"]
ForEachSection --> ForEachEntry["For each entry:<br/>Compute title/subtitle/dates"]
ForEachEntry --> EntryRow{"Has title?"}
EntryRow --> |Yes| EntryPara["Add Paragraph with TextRuns<br/>tabStops for right-aligned dates"]
EntryRow --> |No| DetailsLoop["Details loop"]
EntryPara --> DetailsLoop
DetailsLoop --> ForEachDetail["For each detail:<br/>Add bullet paragraph"]
ForEachDetail --> NextEntry{"More entries?"}
NextEntry --> |Yes| ForEachEntry
NextEntry --> |No| NextSection{"More sections?"}
NextSection --> |Yes| ForEachSection
NextSection --> |No| CreateDoc["Create Document with page margins"]
CreateDoc --> ToBlob["Packer.toBlob(Document)"]
ToBlob --> CreateURL["URL.createObjectURL(blob)"]
CreateURL --> TriggerDownload["Create <a>, set href/download, click(), remove()"]
TriggerDownload --> RevokeURL["URL.revokeObjectURL(url)"]
RevokeURL --> End(["End"])
```

**Diagram sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

**Section sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

### Data Model and Section Rendering
- ResumeDocument: Centralized model representing header, summary, and typed arrays for experience, skills, education, certifications, projects, achievements, leadership, languages, publications, plus additional sections and order.
- resumeSections: Filters and orders sections based on mode and length. Extended sections (leadership, languages, publications, additional) are included in CV or full-length modes. Additional sections are expanded individually if they have entries.
- Entry helpers:
  - entryTitleForExport: Chooses employer/institution/title depending on entry type.
  - entrySubtitleForExport: Composes subtitle from role/location or qualification/location or subtitle/url.
  - entryDatesForExport: Returns formatted dates string.

```mermaid
classDiagram
class ResumeDocument {
+header : ResumeHeader
+summary : string
+experience : ResumeExperience[]
+skills : ResumeEntry[]
+education : ResumeEducation[]
+certifications : ResumeEntry[]
+projects : ResumeEntry[]
+achievements : ResumeEntry[]
+leadership : ResumeEntry[]
+languages : ResumeEntry[]
+publications : ResumeEntry[]
+additionalSections : ResumeAdditionalSection[]
+sectionOrder : ResumeSectionKey[]
}
class ResumeSection {
+key : ResumeSectionKey
+title : string
+entries : ResumeSectionEntry[]
}
class ResumeEntry {
+title : string
+subtitle? : string
+dates? : string
+details : string[]
+url? : string
}
class ResumeExperience {
+employer : string
+title : string
+dates : string
+location : string
+details : string[]
}
class ResumeEducation {
+qualification : string
+institution : string
+location : string
+dates : string
+details : string[]
}
ResumeDocument --> ResumeSection : "rendered via resumeSections()"
ResumeSection --> ResumeEntry : "contains"
ResumeSection --> ResumeExperience : "contains"
ResumeSection --> ResumeEducation : "contains"
```

**Diagram sources**
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

**Section sources**
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### Formatting and Layout Details
- Headings:
  - TITLE for the candidate name.
  - HEADING_1 for section titles and summary header.
- Alignment:
  - AlignmentType.CENTER used for header name, target title, and contact/links line.
- Text runs:
  - TextRun used to compose multi-part entry rows (bold title, optional subtitle, date via tab).
- Spacing:
  - After/before spacing applied to paragraphs for visual rhythm.
  - keepNext used to prevent unwanted page breaks between related elements (e.g., section title and content, or entry details).
- Tab stops:
  - Right-aligned dates achieved via tabStops with a right type and position value, combined with a tab character preceding the date.
- Margins:
  - Page margins set in Document properties (top/right/bottom/left) to control printable area.

**Section sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

### Blob Creation and Automatic Download
- Packer.toBlob converts the constructed Document into a Blob.
- URL.createObjectURL creates a temporary object URL pointing to the Blob.
- An anchor element is created programmatically, assigned the URL and download filename, appended to the DOM, clicked to trigger the download, then removed.
- URL.revokeObjectURL cleans up the temporary URL to free memory.

**Section sources**
- [resumeMapper.ts:212-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L212-L221)

## Dependency Analysis
- Module coupling:
  - resumeMapper.ts depends on docx library primitives (Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer) and on resumeDocument.ts for data shaping and section computation.
- Cohesion:
  - resumeDocument.ts encapsulates all data modeling and section selection logic, keeping resumeMapper.ts focused on DOCX construction and download orchestration.
- External dependencies:
  - docx library for DOCX generation.
  - Browser APIs (document.createElement, URL.createObjectURL, URL.revokeObjectURL) for client-side download.

```mermaid
graph LR
RM["resumeMapper.ts"] --> DD["docx library"]
RM --> RD["resumeDocument.ts"]
RM --> BR["Browser APIs<br/>Blob, URL, DOM"]
```

**Diagram sources**
- [resumeMapper.ts:1-2](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L2)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

**Section sources**
- [resumeMapper.ts:1-2](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L2)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Performance Considerations
- Large documents:
  - Avoid excessive nested structures; prefer flat paragraph lists where possible.
  - Use keepNext judiciously to reduce unnecessary page breaks that can increase reflows during rendering.
  - Minimize repeated computations; precompute derived values (titles, subtitles, dates) once per entry.
- Memory management:
  - Always revoke object URLs after triggering downloads to prevent memory leaks.
- Rendering efficiency:
  - Consolidate short lines into single paragraphs when appropriate to reduce paragraph count.
  - Use tabStops for aligned columns instead of manual spacing hacks.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Dates not aligning to the right:
  - Ensure tabStops are defined with a right type and sufficient position, and that the date string is preceded by a tab character within the same paragraph’s TextRuns.
- Content split across pages unexpectedly:
  - Check usage of keepNext on section titles and entry details to keep related content together.
- Missing sections:
  - Verify resumeSections includes the desired sections for the given mode and length; extended sections require CV or full length.
- Blank or empty header/contact lines:
  - Confirm header fields exist and are non-empty before creating paragraphs.
- Download not triggered:
  - Ensure the anchor element is appended to the DOM before clicking and removed afterward; verify URL.createObjectURL returns a valid URL.

**Section sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Conclusion
The downloadResumeDocx function provides a robust, structured approach to generating professional resumes and CVs as Word documents. By leveraging docx primitives like HeadingLevel, AlignmentType, TextRun, and Packer, it constructs a well-formatted document with clear hierarchy, consistent spacing, and precise layout controls such as margins and tab stops. The implementation cleanly separates data modeling from export logic, enabling easy customization and extension for new formatting needs while maintaining efficient performance and reliable browser-based downloads.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Customization Guidance
- Adding new formatting options:
  - Extend paragraph configurations with additional spacing, alignment, or styling via TextRun options.
  - Introduce new heading levels or section templates by inserting new Paragraph blocks in the appropriate place in the children array.
- Adjusting margins:
  - Modify the page margin values in the Document properties to fit different paper sizes or print requirements.
- Enhancing entry rows:
  - Combine more TextRuns to add icons, badges, or hyperlinks if supported by your environment.
- Handling very large documents:
  - Consider chunking sections into multiple Documents and combining them server-side if client-side generation becomes too heavy.
  - Optimize data preparation to minimize redundant operations.

[No sources needed since this section provides general guidance]
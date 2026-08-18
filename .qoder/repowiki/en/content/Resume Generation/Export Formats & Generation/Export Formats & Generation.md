# Export Formats & Generation

<cite>
**Referenced Files in This Document**
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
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
This document explains the multi-format export system that generates downloadable files from a structured resume document. It covers:
- PDF generation using jsPDF with A4 formatting, margins, and page management
- Word (DOCX) generation using the docx library with headings, spacing, and bullet lists
- CSV export for data portability of questionnaire answers
It also documents file naming conventions, download mechanisms, browser compatibility considerations, error handling strategies, customization options, quality settings, performance characteristics, and guidance for adding new formats or optimizing existing ones.

## Project Structure
The export functionality is implemented in the job application master profile artifact:
- UI triggers are provided by ResumeBuilder, which renders buttons to export PDF, DOCX, and CSV
- PDF and DOCX exports are implemented in resumeMapper
- The canonical resume model and section selection logic live in resumeDocument
- CSV export is implemented in App

```mermaid
graph TB
UI["ResumeBuilder.tsx<br/>Export Buttons"] --> PDF["downloadResumePdf()<br/>resumeMapper.ts"]
UI --> DOCX["downloadResumeDocx()<br/>resumeMapper.ts"]
UI --> CSV["downloadCsv()<br/>App.tsx"]
PDF --> Model["resumeSections(doc, mode, length)<br/>resumeDocument.ts"]
DOCX --> Model
CSV --> Data["Questionnaire Answers<br/>App.tsx"]
```

**Diagram sources**
- [ResumeBuilder.tsx:285-295](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L285-L295)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

**Section sources**
- [ResumeBuilder.tsx:285-295](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L285-L295)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Core Components
- PDF export: Creates an A4 PDF with consistent margins, header/footer, section titles, entries, and automatic page breaks based on available vertical space. Uses jsPDF text layout utilities to wrap long lines and position elements precisely.
- DOCX export: Builds a Word document structure with title, target title, contact line, professional summary, and sections with headings and bullet points. Uses docx Paragraphs and TextRuns with spacing and tab stops for aligned dates.
- CSV export: Serializes answered questions into a CSV with proper quoting and a UTF-8 BOM for Excel compatibility. Downloads as a single file.

Key configuration influencing output:
- Mode: resume vs cv affects which sections are included
- Length: 1, 2, or full influences extended sections inclusion
- Template: modern vs ats changes accent color in PDF
- Date format: month-year, numeric, year-only affects date strings across all exports

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Architecture Overview
The export flow is driven by user actions in the UI and delegates to dedicated generators. Section content is derived from a normalized ResumeDocument via resumeSections, ensuring consistent rendering across formats.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "ResumeBuilder.tsx"
participant PDF as "downloadResumePdf()"
participant DOCX as "downloadResumeDocx()"
participant CSV as "downloadCsv()"
participant Model as "resumeDocument.ts"
User->>UI : Click "PDF"
UI->>PDF : downloadResumePdf(doc, mode, settings)
PDF->>Model : resumeSections(doc, mode, length)
PDF-->>User : Triggers browser download
User->>UI : Click "WORD"
UI->>DOCX : downloadResumeDocx(doc, mode, settings)
DOCX->>Model : resumeSections(doc, mode, length)
DOCX-->>User : Triggers browser download
User->>UI : Click "CSV"
UI->>CSV : downloadCsv(answers)
CSV-->>User : Triggers browser download
```

**Diagram sources**
- [ResumeBuilder.tsx:285-295](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L285-L295)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Detailed Component Analysis

### PDF Export: downloadResumePdf
- Page setup: A4 unit mm, fixed margins, calculated content width, and bottom threshold for page breaks
- Header: Centered name and optional target title; contact line wrapped to fit width; separator line
- Sections: Title with underline; entries with bold heading, optional subtitle, right-aligned dates, and bullet details with line wrapping
- Page management: Footer added before each new page; automatic nextPage when remaining height is insufficient
- File naming: professional_resume.pdf or professional_cv.pdf depending on mode

```mermaid
flowchart TD
Start(["Start PDF Export"]) --> Init["Create jsPDF A4<br/>Set margins and metrics"]
Init --> Sections["Compute sections via resumeSections()"]
Sections --> Header["Write header and contact"]
Header --> Summary{"Has summary?"}
Summary --> |Yes| AddSummary["Write Professional Summary"]
Summary --> |No| IterateSections["Iterate sections"]
AddSummary --> IterateSections
IterateSections --> ForEachEntry{"For each entry"}
ForEachEntry --> Measure["Measure required height"]
Measure --> EnsureSpace{"Enough space?"}
EnsureSpace --> |No| NewPage["Add footer + new page"]
EnsureSpace --> |Yes| WriteEntry["Write entry title/subtitle/dates/details"]
NewPage --> WriteEntry
WriteEntry --> NextEntry{"More entries?"}
NextEntry --> |Yes| ForEachEntry
NextEntry --> |No| Finalize["Add final footer"]
Finalize --> Save["Save file with mode-based name"]
Save --> End(["End"])
```

**Diagram sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### Word (DOCX) Export: downloadResumeDocx
- Document structure: Title, optional target title, contact line, professional summary, then sections with headings
- Entries: Bold title, optional subtitle, right-aligned dates via tab stop, and bullet details
- Margins: Configured via docx page properties
- File naming: professional_resume.docx or professional_cv.docx depending on mode

```mermaid
sequenceDiagram
participant UI as "ResumeBuilder.tsx"
participant DOCX as "downloadResumeDocx()"
participant Model as "resumeDocument.ts"
participant Packer as "docx.Packer"
UI->>DOCX : Call with (doc, mode, settings)
DOCX->>Model : resumeSections(doc, mode, length)
DOCX->>DOCX : Build Paragraph tree (header, summary, sections, entries)
DOCX->>Packer : Packer.toBlob(Document)
Packer-->>DOCX : Blob
DOCX->>DOCX : Create object URL and trigger download
DOCX-->>UI : Done
```

**Diagram sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

**Section sources**
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### CSV Export: downloadCsv
- Output: CSV with columns question_id, category, question, answer
- Quoting: Values are quoted and escaped to handle commas and quotes
- Encoding: UTF-8 BOM prepended for Excel compatibility
- File naming: job_application_master_profile.csv

```mermaid
flowchart TD
Start(["Start CSV Export"]) --> BuildRows["Build rows from questionnaire answers"]
BuildRows --> Quote["Quote and escape values"]
Quote --> BOM["Prepend UTF-8 BOM"]
BOM --> Blob["Create Blob(text/csv)"]
Blob --> Download["Create anchor and trigger download"]
Download --> Cleanup["Revoke object URL"]
Cleanup --> End(["End"])
```

**Diagram sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

**Section sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Dependency Analysis
- UI layer (ResumeBuilder) depends on:
  - resumeMapper for PDF and DOCX generation
  - resumeDocument for mapping and section selection
  - App for CSV export (via callback)
- resumeMapper depends on:
  - jsPDF for PDF generation
  - docx for Word generation
  - resumeDocument for resumeSections and types
- resumeDocument provides:
  - ResumeDocument type and mapping functions
  - resumeSections to filter and order sections based on mode and length
- App implements CSV export directly without external libraries beyond standard Web APIs

```mermaid
graph LR
ResumeBuilder["ResumeBuilder.tsx"] --> resumeMapper["resumeMapper.ts"]
ResumeBuilder --> resumeDocument["resumeDocument.ts"]
ResumeBuilder --> App["App.tsx"]
resumeMapper --> jsPDF["jsPDF"]
resumeMapper --> docxLib["docx"]
resumeMapper --> resumeDocument
```

**Diagram sources**
- [ResumeBuilder.tsx:1-15](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L15)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeDocument.ts:1-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L23)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

**Section sources**
- [ResumeBuilder.tsx:1-15](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L15)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [resumeDocument.ts:1-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L1-L23)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Performance Considerations
- PDF generation:
  - Uses splitTextToSize for line wrapping; avoid excessively long detail lines to reduce reflows
  - Page break checks are O(n) over entries; keep entry counts reasonable
  - Accent color and font choices are lightweight; no heavy images used
- DOCX generation:
  - Builds a linear list of Paragraphs; large numbers of entries increase memory usage during blob creation
  - Tab stops and spacing add minimal overhead
- CSV generation:
  - Simple string operations; efficient even for large answer sets
- General:
  - All downloads use Blob and Object URLs; revoke URLs promptly to free memory
  - Avoid synchronous blocking operations in event handlers; current implementations are non-blocking where applicable

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- PDF not generated or blank:
  - Verify jsPDF initialization and that resumeSections returns expected sections
  - Check ensureSpace thresholds and bottom margin constants if content is cut off
- DOCX missing content:
  - Confirm resumeSections includes desired sections for the selected mode and length
  - Validate that Paragraph children are constructed for all fields; empty arrays will be skipped
- CSV opens incorrectly in Excel:
  - Ensure BOM is present and encoding is UTF-8
  - Verify quoting handles embedded commas and quotes correctly
- Browser compatibility:
  - Blob and URL.createObjectURL are widely supported; test older browsers if needed
  - Some mobile browsers may restrict programmatic downloads; consider user-initiated clicks only
- Error handling:
  - Wrap generator calls in try/catch at the UI level to surface errors to users
  - Log failures with context (mode, length, template) to aid debugging

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Conclusion
The export system provides robust, client-side generation of PDF, DOCX, and CSV files from a unified resume model. PDF and DOCX leverage well-known libraries to produce professional-looking documents with consistent formatting and page management. CSV offers simple data portability for questionnaire responses. The design separates concerns between UI, model, and generators, making it straightforward to extend with new formats or optimize existing ones.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Customization Options by Format
- PDF:
  - Template affects accent color
  - Margin and content width constants control layout
  - Font family and sizes are set per element hierarchy
- DOCX:
  - Headings and spacing define structure
  - Tab stops align dates to the right
  - Page margins configured via docx properties
- CSV:
  - Column headers and quoting strategy define readability
  - BOM ensures correct Excel parsing

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

### Adding a New Export Format
Steps:
- Define a new generator function in resumeMapper or a dedicated module
- Use resumeSections(doc, mode, settings.length) to obtain consistent content
- Implement file construction and Blob creation
- Wire up a button in ResumeBuilder to call the new generator
- Add appropriate tests and error handling

Best practices:
- Keep formatting logic separate from data mapping
- Reuse helper functions for entry titles, subtitles, and dates
- Follow existing naming conventions for files and modes

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [ResumeBuilder.tsx:285-295](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L285-L295)

### Optimizing Existing Exports
- Reduce repeated computations by caching computed sections when settings change
- Batch DOM measurements for UI-driven pagination to minimize reflows
- Limit detail line lengths to improve text wrapping performance
- Profile blob creation for large DOCX outputs; consider streaming if necessary

[No sources needed since this section provides general guidance]
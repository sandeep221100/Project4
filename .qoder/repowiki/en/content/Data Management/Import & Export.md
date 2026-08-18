# Import & Export

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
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
This document explains the import and export functionality for CSV data processing, resume file parsing, and data transformation. It covers:
- The CSV import/export format with question IDs, categories, and answer mappings
- Resume parser implementation for extracting structured data from uploaded files (PDF/DOCX), including supported formats and parsing strategies
- Data validation during import, error handling for malformed data, and user feedback mechanisms
- Export functionality including CSV generation with proper escaping and UTF-8 BOM for Excel compatibility, plus PDF/DOCX download mechanisms
- Guidance on extending supported import formats, adding new parsers, and implementing custom export templates

## Project Structure
The import/export features are implemented primarily in the frontend application under artifacts/job-application-master-profile/src. Key modules include:
- App-level orchestration and CSV export
- Resume upload UI and flow control
- Resume text extraction and parsing
- Mapping parsed resume fields to questionnaire answers
- Master profile normalization and mapping to resume documents
- Questionnaire metadata and role-based ordering
- Resume document model and export utilities

```mermaid
graph TB
A["App.tsx<br/>CSV export, orchestration"] --> B["ResumeImport.tsx<br/>Upload UI"]
B --> C["resumeParser.ts<br/>Extract + Parse"]
C --> D["masterProfile.ts<br/>Normalize + Map"]
D --> E["resumeDocument.ts<br/>Model + Sections"]
E --> F["resumeMapper.ts<br/>PDF/DOCX export"]
A --> G["questionnaire.ts<br/>Question metadata"]
H["questions.py<br/>Generate questionnaire.csv"] --> I["questionnaire.csv<br/>Schema source"]
```

**Diagram sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [questionnaire.ts:214-245](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L245)
- [questions.py:468-480](file://questions.py#L468-L480)

**Section sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [questionnaire.ts:214-245](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L245)
- [questions.py:468-480](file://questions.py#L468-L480)

## Core Components
- CSV export: Generates a UTF-8 BOM CSV with columns question_id, category, question, answer using proper escaping.
- Resume import: Accepts PDF or DOCX, extracts text, parses sections, maps to questionnaire answers, and shows a preview for review.
- Master profile normalization: Converts raw answers into a normalized structure used by resume consumers.
- Resume document mapping: Projects master profile into a resume document model suitable for rendering and exporting.
- Export to PDF/DOCX: Produces downloadable resume/CV files with consistent formatting.

**Section sources**
- [App.tsx:142-168](file://artifacts/job-application-master-profile/src/App.tsx#L142-L168)
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Architecture Overview
End-to-end flows for import and export:

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "ResumeImport.tsx"
participant RP as "resumeParser.ts"
participant MP as "masterProfile.ts"
participant RD as "resumeDocument.ts"
participant RM as "resumeMapper.ts"
participant APP as "App.tsx"
U->>UI : Upload PDF/DOCX
UI->>RP : extractTextFromFile(file)
RP-->>UI : text
UI->>RP : parseResumeText(text)
RP-->>UI : ParsedResume
UI->>APP : onUpload(AnswerMap)
APP->>MP : normalizeAnswerMap / masterProfileFromAnswers
MP-->>APP : MasterProfile
APP->>RD : mapMasterProfileToResumeDocument(profile, settings)
RD-->>APP : ResumeDocument
APP->>RM : downloadResumePdf/docx(doc, mode, settings)
RM-->>U : Downloaded file
APP->>APP : downloadCsv(answers)
APP-->>U : job_application_master_profile.csv
```

**Diagram sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Detailed Component Analysis

### CSV Import/Export Format
- Export format:
  - Columns: question_id, category, question, answer
  - Escaping: Values are wrapped in double quotes; internal quotes are escaped by doubling them
  - Encoding: UTF-8 with BOM (\uFEFF) for Excel compatibility
  - File name: job_application_master_profile.csv
- Generation:
  - Built from the questionnaire metadata and current answers
  - Only rows with non-empty answers are included

```mermaid
flowchart TD
Start(["Start export"]) --> BuildRows["Build rows from questionnaire + answers"]
BuildRows --> Escape["Escape values with csvCell()"]
Escape --> BOM["Prepend UTF-8 BOM"]
BOM --> Blob["Create Blob with text/csv;charset=utf-8"]
Blob --> Download["Trigger download via anchor element"]
Download --> End(["Done"])
```

**Diagram sources**
- [App.tsx:142-168](file://artifacts/job-application-master-profile/src/App.tsx#L142-L168)

**Section sources**
- [App.tsx:142-168](file://artifacts/job-application-master-profile/src/App.tsx#L142-L168)

### Resume Parser Implementation
- Supported formats:
  - PDF (.pdf)
  - DOCX (.docx)
- Text extraction:
  - PDF: Uses pdfjs-dist to read pages, sort text items by Y then X, group into lines per page
  - DOCX: Uses mammoth.browser to extract raw text
- Parsing strategy:
  - Section detection via regex patterns for summary, experience, education, skills, projects, certifications, achievements
  - Contact info extraction via regex for email, phone, LinkedIn, GitHub/portfolio URLs
  - Experience entries parsed into title, employer, location, dates, responsibilities
  - Education entries parsed into qualification, subject, institution, location, dates
  - Skills split into professional vs tools based on keyword heuristics
  - Projects and certifications parsed with bullet/list handling
- Mapping to questionnaire answers:
  - Maps extracted fields to AnswerMap keys aligned with question IDs
  - Provides a preview list for user review before continuing

```mermaid
classDiagram
class ParsedResume {
+contact
+targetRole
+headline
+summary
+experience[]
+education[]
+skills[]
+tools[]
+projects[]
+certifications[]
+achievements[]
}
class ParsedExperienceEntry {
+title
+employer
+location
+startDate
+endDate
+responsibilities[]
}
class ParsedEducationEntry {
+qualification
+subject
+institution
+location
+startDate
+endDate
}
class ParsedProjectEntry {
+name
+contribution[]
}
class ParsedCertificationEntry {
+name
+issuer
}
ParsedResume --> ParsedExperienceEntry : "contains"
ParsedResume --> ParsedEducationEntry : "contains"
ParsedResume --> ParsedProjectEntry : "contains"
ParsedResume --> ParsedCertificationEntry : "contains"
```

**Diagram sources**
- [resumeParser.ts:23-72](file://artifacts/job-application-master-profile/src/resumeParser.ts#L23-L72)

**Section sources**
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:147-164](file://artifacts/job-application-master-profile/src/resumeParser.ts#L147-L164)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)

### Data Validation and Error Handling
- Input validation:
  - File type check for PDF/DOCX; unsupported types produce an immediate error state
- Parsing errors:
  - Exceptions during extraction or parsing are caught and surfaced as user-visible error messages
- User feedback:
  - Processing states: idle, working, done, error
  - Preview panel shows identified fields and counts
  - Clear actions to reset upload or continue to questionnaire

```mermaid
flowchart TD
Drop["Drop or select file"] --> Validate{"Supported format?"}
Validate -- No --> ShowError["Set status='error' with message"]
Validate -- Yes --> Extract["extractTextFromFile()"]
Extract --> Parse["parseResumeText()"]
Parse --> Success{"Parsed successfully?"}
Success -- No --> ShowError
Success -- Yes --> Preview["buildParsedPreview()"]
Preview --> Done["status='done'"]
```

**Diagram sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [ResumeImport.tsx:202-281](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L202-L281)

**Section sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [ResumeImport.tsx:202-281](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L202-L281)

### Export Functionality
- CSV export:
  - Uses a helper to escape cells and prepend UTF-8 BOM
  - Creates a Blob and triggers browser download
- PDF/DOCX export:
  - PDF: Uses jsPDF to render header, sections, entries, and footers; supports A4 layout and dynamic pagination
  - DOCX: Uses docx library to build paragraphs, headings, bullets, and tab stops; creates a Blob and triggers download

```mermaid
sequenceDiagram
participant UI as "ResumeBuilder/App"
participant RM as "resumeMapper.ts"
participant PDF as "jsPDF"
participant DOCX as "docx"
UI->>RM : downloadResumePdf(doc, mode, settings)
RM->>PDF : create PDF, write sections
PDF-->>UI : save("professional_resume.pdf")
UI->>RM : downloadResumeDocx(doc, mode, settings)
RM->>DOCX : build Document with sections
DOCX-->>UI : Blob -> trigger download
```

**Diagram sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

**Section sources**
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

### Extending Import Formats and Adding New Parsers
- Add support for a new file type:
  - Extend extractTextFromFile to detect the new extension/MIME type
  - Implement a dedicated extraction function returning plain text
  - Ensure error handling is consistent with existing flows
- Enhance parsing:
  - Update SECTION_PATTERNS to recognize new section headers
  - Add or refine heuristics for field detection (e.g., titles, locations, dates)
  - Extend mapping functions to populate additional AnswerMap keys
- Testing:
  - Provide sample files for each new format
  - Verify preview accuracy and edge cases (missing fields, malformed content)

**Section sources**
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:147-164](file://artifacts/job-application-master-profile/src/resumeParser.ts#L147-L164)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)

### Implementing Custom Export Templates
- Modify resume sections and ordering:
  - Adjust resumeSections to include/exclude sections based on mode or length
  - Customize entry rendering logic for different templates
- Styling and layout:
  - For PDF: tweak margins, fonts, colors, and spacing in the PDF writer
  - For DOCX: adjust paragraph styles, headings, and bullet formatting
- Content optimization:
  - Use optimizeResumeDocument to tailor content length and emphasis
  - Integrate job description targeting if needed

**Section sources**
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-221](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L221)

## Dependency Analysis
Key dependencies and relationships:
- App.tsx depends on questionnaire metadata and orchestrates CSV export and resume generation
- ResumeImport.tsx depends on resumeParser for extraction and mapping
- resumeParser depends on external libraries (pdfjs-dist, mammoth) for text extraction
- masterProfile normalizes answers and builds a canonical profile
- resumeDocument defines the resume model and section selection
- resumeMapper provides PDF/DOCX export utilities

```mermaid
graph LR
App["App.tsx"] --> Q["questionnaire.ts"]
App --> MP["masterProfile.ts"]
App --> RM["resumeMapper.ts"]
ResumeImport["ResumeImport.tsx"] --> RP["resumeParser.ts"]
RP --> MP
MP --> RD["resumeDocument.ts"]
RM --> RD
```

**Diagram sources**
- [App.tsx:14-25](file://artifacts/job-application-master-profile/src/App.tsx#L14-L25)
- [ResumeImport.tsx:13-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L13-L19)
- [resumeParser.ts:12-17](file://artifacts/job-application-master-profile/src/resumeParser.ts#L12-L17)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

**Section sources**
- [App.tsx:14-25](file://artifacts/job-application-master-profile/src/App.tsx#L14-L25)
- [ResumeImport.tsx:13-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L13-L19)
- [resumeParser.ts:12-17](file://artifacts/job-application-master-profile/src/resumeParser.ts#L12-L17)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Performance Considerations
- PDF parsing can be memory-intensive; ensure cleanup of loading tasks and document instances
- DOCX extraction is generally faster but still benefits from minimal processing overhead
- Avoid excessive re-parsing; cache parsed results when possible
- Limit preview size to improve responsiveness on large resumes
- Optimize PDF/DOCX rendering by minimizing redundant operations and leveraging efficient text splitting

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unsupported file format:
  - Ensure the file is PDF or DOCX; otherwise, display an error and prompt again
- Parsing failures:
  - Check for corrupted or scanned PDFs that lack selectable text; consider OCR integration
  - Validate regex patterns for section detection and field extraction
- Missing fields:
  - Review heuristic rules and expand keywords for better detection
  - Encourage users to edit pre-filled answers in the preview
- Export problems:
  - Verify UTF-8 BOM presence for Excel compatibility
  - Confirm correct MIME types and blob creation for downloads

**Section sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [App.tsx:146-168](file://artifacts/job-application-master-profile/src/App.tsx#L146-L168)

## Conclusion
The system provides robust import and export capabilities:
- CSV export with proper escaping and UTF-8 BOM ensures compatibility with spreadsheet applications
- Resume parsing supports PDF and DOCX with conservative, confidence-based extraction and clear user previews
- Normalization and mapping enable consistent downstream usage across resume consumers and exporters
- Extensibility points allow adding new formats, parsers, and templates while maintaining a cohesive architecture

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### CSV Schema Reference
- Source schema generator: questions.py produces questionnaire.csv with fields such as category, section_order, section, question_id, question, question_type, required, options, conditional_on, condition_value, help_text, resume_field, order
- Application uses this schema to drive the questionnaire and maintain consistency between generated CSV and runtime behavior

**Section sources**
- [questions.py:468-480](file://questions.py#L468-L480)
- [questionnaire.csv](file://questionnaire.csv)
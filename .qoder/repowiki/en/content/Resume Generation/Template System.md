# Template System

<cite>
**Referenced Files in This Document**
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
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
This document explains the resume template system that provides different visual styles and layouts for generating professional resumes and CVs. It covers the available templates, their characteristics, customization options, and how templates influence header formatting, section organization, typography, and color schemes. It also documents how templates integrate with export formats (PDF and Word), and provides guidance on creating and extending templates to implement template-specific features.

## Project Structure
The template system is implemented across a small set of focused modules:
- Data model and mapping: defines the canonical resume document structure and settings, including template selection.
- UI composition: builds blocks from the document and renders them into pages with template-aware styling.
- Export pipeline: generates PDF and Word files using the selected template’s accent color and layout conventions.
- Styling: applies CSS classes to switch between templates and define typography, colors, and spacing.

```mermaid
graph TB
A["MasterProfile"] --> B["mapMasterProfileToResumeDocument<br/>resumeDocument.ts"]
B --> C["ResumeDocument"]
C --> D["resumeSections()<br/>resumeDocument.ts"]
D --> E["ResumeBuilder.tsx<br/>buildResumeBlocks()"]
E --> F["ResumePaper<br/>template class applied"]
F --> G["theme.css<br/>.resume-paper.template-*"]
E --> H["Export<br/>downloadResumePdf / downloadResumeDocx<br/>resumeMapper.ts"]
H --> I["PDF/DOCX output"]
```

**Diagram sources**
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [ResumeBuilder.tsx:57-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L119)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)

**Section sources**
- [resumeDocument.ts:11-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L23)
- [ResumeBuilder.tsx:112-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L112-L119)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)

## Core Components
- ResumeTemplate type: an enum-like string union defining supported templates.
- ResumeSettings: user preferences including template, length, date format, target title, summary, job description, and selected sections.
- ResumeDocument: canonical, normalized representation of the resume content derived from the master profile.
- Section ordering and filtering: logic to include or exclude extended sections based on mode and length.
- Block building: transforms the document into renderable blocks for preview and pagination.
- Export functions: generate PDF and Word outputs using template-driven accent colors and consistent layouts.

Key responsibilities:
- Data normalization and section assembly occur in the data layer.
- UI composes blocks and applies template classes for visual styling.
- Exporters consume the same document and settings to produce consistent outputs.

**Section sources**
- [resumeDocument.ts:11-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L23)
- [resumeDocument.ts:75-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L75-L96)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [ResumeBuilder.tsx:57-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L119)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

## Architecture Overview
The system follows a clear separation of concerns:
- Model: types and mapping functions convert MasterProfile into a canonical ResumeDocument.
- View: React components build page blocks and apply template-specific CSS classes.
- Export: utilities use jsPDF and docx libraries to render PDF and Word documents, driven by the same settings and sections.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "ResumeBuilder.tsx"
participant Model as "resumeDocument.ts"
participant Export as "resumeMapper.ts"
participant Styles as "theme.css"
User->>UI : Change template / sections / length
UI->>Model : mapMasterProfileToResumeDocument(profile, settings)
Model-->>UI : ResumeDocument
UI->>UI : buildResumeBlocks(doc, mode, settings)
UI->>Styles : Apply .resume-paper.template-{ats|modern}
UI-->>User : Preview updated resume
User->>UI : Click PDF/Word
UI->>Export : downloadResumePdf/Docx(doc, mode, settings)
Export-->>User : Downloaded file
```

**Diagram sources**
- [ResumeBuilder.tsx:122-199](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L199)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)

## Detailed Component Analysis

### Templates and Visual Styles
- Available templates:
  - ATS Professional: optimized for applicant tracking systems; neutral header border and conservative styling.
  - Modern Professional: adds a top accent bar and colored section headings for a contemporary look.
- How templates are applied:
  - The preview element receives a class based on the selected template, enabling CSS rules to style headers, section titles, and accents.
  - The PDF exporter selects an accent color based on the template to keep consistency between preview and exported files.

```mermaid
flowchart TD
Start(["Select Template"]) --> Class["Apply class 'template-ats' or 'template-modern'"]
Class --> HeaderStyle{"ATS or Modern?"}
HeaderStyle --> |ATS| ATSHeader["Neutral header border"]
HeaderStyle --> |Modern| ModernHeader["Top accent bar + colored h2"]
ATSHeader --> ExportAccent["PDF accent = dark neutral"]
ModernHeader --> ExportAccent2["PDF accent = teal"]
ExportAccent --> End(["Render Preview & Export"])
ExportAccent2 --> End
```

**Diagram sources**
- [ResumeBuilder.tsx:112-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L112-L119)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)

**Section sources**
- [ResumeBuilder.tsx:112-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L112-L119)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)

### ResumeTemplate Interface and Settings
- ResumeTemplate: currently supports two values representing distinct visual themes.
- ResumeSettings includes:
  - targetTitle: influences header subtitle and relevance analysis.
  - summary: rendered under a dedicated section.
  - length: controls inclusion of extended sections and entry-level optimization.
  - template: drives visual theme and export accent color.
  - dateFormat: standardizes date rendering across entries.
  - jobDescription: used for relevance scoring and tailoring.
  - selectedSections: toggles which sections appear in the document.

These settings flow through mapping and sectioning logic to determine what content is included and how it is presented.

**Section sources**
- [resumeDocument.ts:11-23](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L23)
- [resumeDocument.ts:208-218](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L218)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### Header Formatting
- Header fields: name, targetTitle, contact lines, and links.
- Preview:
  - Name displayed prominently.
  - Target title shown beneath the name when present.
  - Contact and links concatenated and centered.
- Export:
  - PDF header centers name, optionally highlights target title with the template accent, and wraps contact lines.
  - Word header uses heading levels and center alignment for name and target title, followed by contact line.

```mermaid
sequenceDiagram
participant UI as "ResumeBuilder.tsx"
participant Doc as "ResumeDocument"
participant PDF as "resumeMapper.ts"
participant DOCX as "resumeMapper.ts"
UI->>Doc : Read header fields
UI-->>UI : Render header block
UI->>PDF : downloadResumePdf(doc, mode, settings)
PDF-->>PDF : writeHeader() with accent color
UI->>DOCX : downloadResumeDocx(doc, mode, settings)
DOCX-->>DOCX : Build paragraphs for header
```

**Diagram sources**
- [ResumeBuilder.tsx:72-79](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L72-L79)
- [resumeMapper.ts:73-97](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L73-L97)
- [resumeMapper.ts:180-189](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L189)

**Section sources**
- [ResumeBuilder.tsx:72-79](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L72-L79)
- [resumeMapper.ts:73-97](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L73-L97)
- [resumeMapper.ts:180-189](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L189)

### Section Organization and Ordering
- Section keys define all possible sections, including experience, skills, education, certifications, projects, achievements, leadership, languages, publications, and additional.
- Section order adapts based on whether experience entries exist.
- Mode and length control visibility:
  - CV or full length includes extended sections like leadership, languages, publications, and additional.
  - Additional sections are expanded individually if they contain entries.

```mermaid
flowchart TD
S0["Start"] --> CheckExp{"Has experience?"}
CheckExp --> |Yes| OrderA["Order: experience first"]
CheckExp --> |No| OrderB["Order: education first"]
OrderA --> Filter["Filter by mode and length"]
OrderB --> Filter
Filter --> ExpandAdd{"Additional sections?"}
ExpandAdd --> |Yes| IncludeAll["Include each non-empty additional section"]
ExpandAdd --> |No| SkipAdd["Skip additional"]
IncludeAll --> Result["Final section list"]
SkipAdd --> Result
```

**Diagram sources**
- [resumeDocument.ts:61-71](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L61-L71)
- [resumeDocument.ts:292-295](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L292-L295)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

**Section sources**
- [resumeDocument.ts:61-71](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L61-L71)
- [resumeDocument.ts:292-295](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L292-L295)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### Typography and Color Schemes
- Typography:
  - Headings and labels use display fonts; body text uses sans-serif with consistent sizing and line heights.
  - Entry headings, subtitles, locations, URLs, and details have distinct sizes and weights for hierarchy.
- Colors:
  - Global design tokens define primary, secondary, success, error, warning, and muted colors.
  - Template-specific overrides:
    - Modern template adds a top accent bar and colors section headings.
    - ATS template keeps a neutral header border.
  - PDF accent color switches based on template to maintain visual consistency.

**Section sources**
- [theme.css:1-49](file://artifacts/job-application-master-profile/src/styles/theme.css#L1-L49)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)
- [theme.css:1117-1228](file://artifacts/job-application-master-profile/src/styles/theme.css#L1117-L1228)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)

### Creating Custom Templates
To add a new template:
1. Extend the template type to include the new value.
2. Add CSS rules under a new template class to define header, section, and accent styles.
3. Update the PDF exporter to select an appropriate accent color for the new template.
4. Optionally update the UI selector to expose the new template option.

Implementation notes:
- Keep template classes scoped to the resume paper container to avoid unintended global effects.
- Ensure PDF accent color logic mirrors the visual intent of the new template.
- Validate that section headings and bullets remain readable at export sizes.

**Section sources**
- [resumeDocument.ts:11-13](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L11-L13)
- [ResumeBuilder.tsx:242-245](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L242-L245)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)

### Extending Existing Templates
You can extend existing templates without changing core logic:
- Override CSS variables or add template-specific selectors to adjust spacing, borders, and colors.
- For PDF-only changes, adjust the accent color selection in the exporter.
- For Word-only changes, modify paragraph styles and heading levels in the DOCX builder.

Best practices:
- Prefer additive changes via new selectors rather than modifying shared base styles.
- Test both preview and exports to ensure consistency.

**Section sources**
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)
- [resumeMapper.ts:180-212](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L212)

### Implementing Template-Specific Features
Examples of template-specific behaviors you can implement:
- Conditional section ordering per template.
- Template-specific header layouts (e.g., side-by-side contact info).
- Distinct bullet styles or indentation for entries.
- Different treatment of URLs or locations within entries.

Guidance:
- Encapsulate behavior behind template-aware functions or conditionals.
- Keep data mapping unchanged; only alter presentation and export formatting.

[No sources needed since this section provides general guidance]

### Relationship Between Templates and Export Formats
- PDF:
  - Uses a single-page canvas with margins and footers.
  - Applies template accent color to headings and target title.
  - Wraps long contact lines and splits detail text appropriately.
- Word:
  - Uses structured headings and paragraphs.
  - Centers name and target title; aligns dates to the right using tab stops.
  - Adds bullets for entry details.

Template impact:
- Accent color choice differs by template to preserve brand consistency.
- Layout remains consistent across templates; only visual emphasis changes.

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-212](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L212)

## Dependency Analysis
The template system has clear dependencies:
- UI depends on data mapping to construct blocks and on CSS for styling.
- Exporters depend on the same data and settings to produce consistent outputs.
- Styling depends on template classes applied by the UI.

```mermaid
graph LR
UI["ResumeBuilder.tsx"] --> DATA["resumeDocument.ts"]
UI --> STY["theme.css"]
UI --> EXP["resumeMapper.ts"]
EXP --> DATA
EXP --> STY
```

**Diagram sources**
- [ResumeBuilder.tsx:57-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L119)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)

**Section sources**
- [ResumeBuilder.tsx:57-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L119)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)

## Performance Considerations
- Page measurement:
  - The preview measures block heights and paginates content dynamically.
  - Uses requestAnimationFrame and ResizeObserver to minimize reflows and handle resizing efficiently.
- Export generation:
  - PDF generation calculates line wrapping and page breaks based on content height.
  - Word generation builds a minimal document tree with headings and bullets.

Recommendations:
- Avoid excessive re-renders by memoizing computed sections and blocks.
- Keep template CSS simple to reduce layout thrashing during measurement.

**Section sources**
- [ResumeBuilder.tsx:147-187](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L187)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-212](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L212)

## Troubleshooting Guide
Common issues and resolutions:
- Template not applying:
  - Verify the template class is applied to the resume paper element.
  - Ensure CSS rules for the template class exist and are loaded.
- Mismatched accent color in PDF:
  - Confirm the exporter selects the correct accent color based on the template setting.
- Sections missing in export:
  - Check mode and length filters; extended sections may be excluded in resume mode or short lengths.
- Pagination anomalies:
  - Inspect block heights and page capacity calculations; ensure measurement container is visible during measurement.

**Section sources**
- [ResumeBuilder.tsx:112-119](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L112-L119)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)
- [ResumeBuilder.tsx:147-187](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L147-L187)

## Conclusion
The template system cleanly separates data, presentation, and export concerns while providing two distinct visual themes. Templates influence header styling, section emphasis, typography, and color accents consistently across preview and exported documents. By following the extension guidelines, you can introduce new templates or customize existing ones with minimal risk to core functionality.

## Appendices

### Quick Reference: Template Characteristics
- ATS Professional:
  - Neutral header border.
  - Conservative color scheme suitable for ATS parsing.
  - Dark neutral accent in PDF.
- Modern Professional:
  - Top accent bar and colored section headings.
  - Teal accent in PDF for a modern look.

**Section sources**
- [theme.css:1105-1115](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1115)
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)
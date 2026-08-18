# PDF Export with jsPDF

<cite>
**Referenced Files in This Document**
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
- [resumeDocument.ts](file://artifacts/job-application-master-profile/src/resumeDocument.ts)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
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
This document explains the PDF export functionality built with jsPDF for generating professional resumes and CVs from a structured resume document. It focuses on the downloadResumePdf implementation, including A4 page setup, 17mm margins, automatic page breaks, footer generation with page numbers, content positioning, styling (fonts, colors), and how resume sections are rendered. It also covers customization options for templates, margins, fonts, and layout settings, along with troubleshooting guidance, performance tips for large resumes, and browser compatibility considerations.

## Project Structure
The PDF export is implemented in the frontend application under the job-application-master-profile artifact:
- The core PDF generation logic resides in resumeMapper.ts using jsPDF.
- Resume data structures and section mapping live in resumeDocument.ts.
- UI triggers for downloading PDFs are in App.tsx and ResumeBuilder.tsx.
- Visual styling for the preview uses theme.css; the PDF uses its own internal styles via jsPDF calls.

```mermaid
graph TB
UI["App.tsx / ResumeBuilder.tsx"] --> Mapper["resumeMapper.ts<br/>downloadResumePdf()"]
Mapper --> Data["resumeDocument.ts<br/>ResumeDocument, sections"]
Mapper --> jsPDF["jsPDF library"]
UI --> Styles["theme.css<br/>preview styles only"]
```

**Diagram sources**
- [App.tsx:770-779](file://artifacts/job-application-master-profile/src/App.tsx#L770-L779)
- [ResumeBuilder.tsx:122-140](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L140)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)

**Section sources**
- [App.tsx:770-779](file://artifacts/job-application-master-profile/src/App.tsx#L770-L779)
- [ResumeBuilder.tsx:122-140](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L140)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)

## Core Components
- downloadResumePdf: Creates an A4 PDF, sets 17mm margins, computes content width, manages pages, renders header, summary, and all resume sections, adds footers with page numbers, and saves the file.
- resumeSections: Determines which sections to include based on mode ('resume' vs 'cv') and length setting.
- ResumeDocument and related types: Define the structure of the resume data used by the exporter.

Key behaviors:
- Page setup: A4 format, millimeter units, 17mm margins, content width derived from page width minus margins.
- Automatic page breaks: ensureSpace checks available vertical space before rendering entries or sections and triggers nextPage when needed.
- Footer: Draws a subtle line and prints “Professional Resume/CV · page number” aligned right.
- Styling: Uses Helvetica font, specific sizes, and color accents based on template selection.

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Architecture Overview
The PDF export flow starts from the UI, builds a ResumeDocument, then passes it to downloadResumePdf. The function orchestrates page management, content rendering, and finalization.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "App.tsx / ResumeBuilder.tsx"
participant Mapper as "resumeMapper.ts"
participant Data as "resumeDocument.ts"
participant PDF as "jsPDF"
User->>UI : Click "Download PDF"
UI->>Mapper : downloadResumePdf(doc, mode, settings)
Mapper->>Data : resumeSections(doc, mode, settings.length)
Mapper->>PDF : new jsPDF({ unit : 'mm', format : 'a4' })
loop For each section and entry
Mapper->>PDF : setFont, setTextColor, text(), line()
Mapper->>PDF : addPage() if ensureSpace triggers
end
Mapper->>PDF : save("professional_resume.pdf")
PDF-->>User : File downloaded
```

**Diagram sources**
- [App.tsx:770-779](file://artifacts/job-application-master-profile/src/App.tsx#L770-L779)
- [ResumeBuilder.tsx:122-140](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L140)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Detailed Component Analysis

### downloadResumePdf Implementation
- Page setup: Initializes jsPDF with A4 format and millimeter units. Sets margin to 17mm and calculates contentWidth as 210 - margin*2. Defines bottom boundary at 283mm to prevent overflow.
- Accent color: Chooses accent color based on template: modern uses a teal shade; classic uses dark gray.
- State tracking: Tracks current page number and y-coordinate for vertical placement.
- Footer: Adds a horizontal line near the bottom and prints “Professional Resume/CV · page” aligned right.
- Page management: nextPage draws footer, adds a new page, increments page counter, resets y to top margin.
- Space management: ensureSpace(height) checks if adding content would exceed bottom; if so, triggers nextPage.
- Header rendering: Centers name, optionally target title in accent color, contact info wrapped to fit content width, and draws a separator line.
- Section titles: Renders uppercase section titles with accent color and underline.
- Entry rendering: Computes required height based on detail lines, writes title/date/subtitle/bullets with proper spacing and alignment.
- Summary: Wraps summary text to content width and places it after header.
- Finalization: Adds footer on last page and saves the PDF with appropriate filename.

```mermaid
flowchart TD
Start(["Start downloadResumePdf"]) --> Init["Init jsPDF A4, mm<br/>margin=17mm, contentWidth, bottom=283"]
Init --> Header["Render header<br/>name, targetTitle, contact, separator"]
Header --> Summary{"Has summary?"}
Summary --> |Yes| WrapSummary["Wrap summary to contentWidth"]
Summary --> |No| Sections["Iterate sections"]
WrapSummary --> Sections
Sections --> ForEachSec{"For each section"}
ForEachSec --> Title["Write section title + underline"]
Title --> ForEachEntry{"For each entry"}
ForEachEntry --> CalcH["Calculate entryHeight from details"]
CalcH --> Ensure["ensureSpace(entryHeight)"]
Ensure --> WriteEntry["Write title/date/subtitle/bullets"]
WriteEntry --> NextEntry{"More entries?"}
NextEntry --> |Yes| ForEachEntry
NextEntry --> |No| NextSec{"More sections?"}
NextSec --> |Yes| ForEachSec
NextSec --> |No| Footer["Add footer with page number"]
Footer --> Save["Save PDF file"]
Save --> End(["End"])
```

**Diagram sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

**Section sources**
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)

### Page Management System
- Automatic page breaks: ensureSpace prevents content from being cut off by checking if adding content exceeds the bottom boundary. If necessary, nextPage is called to start a new page.
- Footer generation: Each page gets a consistent footer with a thin line and right-aligned text showing mode and page number.
- Content positioning: y coordinate tracks vertical position; header sets initial y; subsequent elements increment y based on font size and line heights.

```mermaid
stateDiagram-v2
[*] --> OnFirstPage
OnFirstPage --> CheckSpace["Check ensureSpace(height)"]
CheckSpace --> Enough{"Enough space?"}
Enough --> |Yes| RenderContent["Render content at current y"]
Enough --> |No| NewPage["addPage()<br/>reset y to top margin"]
NewPage --> OnFirstPage
RenderContent --> UpdateY["Update y based on text lines"]
UpdateY --> CheckSpace
```

**Diagram sources**
- [resumeMapper.ts:64-72](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L64-L72)

**Section sources**
- [resumeMapper.ts:64-72](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L64-L72)

### Styling System
- Fonts: Uses Helvetica throughout for consistency across platforms.
- Colors:
  - Primary text: dark gray (#202020).
  - Muted text: medium gray (#666666).
  - Accent color: depends on template—modern uses a teal shade; classic uses dark gray.
- Sizes:
  - Name: larger bold font.
  - Target title: smaller bold accent.
  - Contact: small muted text.
  - Section titles: uppercase bold with underline.
  - Entry titles: bold with date aligned right.
  - Details: bullet points with slightly smaller font.
- Layout:
  - Centered header with separator line.
  - Left-aligned section titles and entries.
  - Right-aligned dates where applicable.
  - Consistent spacing between sections and entries.

Note: These styles are applied directly via jsPDF methods within downloadResumePdf. Preview styles in theme.css do not affect the generated PDF but inform the visual design.

**Section sources**
- [resumeMapper.ts:73-144](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L73-L144)
- [theme.css:1105-1186](file://artifacts/job-application-master-profile/src/styles/theme.css#L1105-L1186)

### Resume Structure Rendering
- Header: Displays name centered, optional target title in accent color, and contact information joined and wrapped to fit content width. A separator line follows.
- Professional Summary: Wrapped to content width and placed below header.
- Sections: Determined by resumeSections based on mode and length. Each section includes a title and entries.
- Entries: Include title (employer/institution/title), subtitle (role/location/qualification), dates (formatted range), and bullet-point details. Dates are right-aligned when present.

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
class ResumeHeader {
+name : string
+targetTitle : string
+contact : string[]
+links : string[]
}
class ResumeSection {
+key : ResumeSectionKey
+title : string
+entries : ResumeSectionEntry[]
}
ResumeDocument --> ResumeHeader
ResumeDocument --> ResumeSection : "contains multiple"
```

**Diagram sources**
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeDocument.ts:75-79](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L75-L79)

**Section sources**
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)
- [resumeMapper.ts:146-161](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L146-L161)

### Customization Options
- Template colors: Accent color switches based on template ('modern' vs 'classic').
- Margins: Fixed at 17mm; can be adjusted by modifying the margin variable in downloadResumePdf.
- Fonts: Helvetica is used consistently; font sizes and weights are set per element type.
- Layout settings: Mode ('resume' vs 'cv') and length influence which sections are included via resumeSections.
- Date formatting: Controlled by settings.dateFormat in resumeDocument mapping.

To customize:
- Change margin value and recalculate contentWidth and bottom boundaries accordingly.
- Modify accent color logic to support additional templates.
- Adjust font sizes and spacing for different output preferences.
- Extend resumeSections to include or exclude sections based on new criteria.

**Section sources**
- [resumeMapper.ts:47-63](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L63)
- [resumeDocument.ts:208-218](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L218)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

## Dependency Analysis
- UI triggers: App.tsx and ResumeBuilder.tsx call downloadResumePdf with a mapped ResumeDocument and settings.
- Data mapping: resumeDocument.ts provides ResumeDocument structure and section selection logic.
- PDF engine: jsPDF handles page creation, text rendering, drawing, and saving.

```mermaid
graph LR
App["App.tsx"] --> Builder["ResumeBuilder.tsx"]
Builder --> Mapper["resumeMapper.ts"]
Mapper --> Doc["resumeDocument.ts"]
Mapper --> JS["jsPDF"]
```

**Diagram sources**
- [App.tsx:770-779](file://artifacts/job-application-master-profile/src/App.tsx#L770-L779)
- [ResumeBuilder.tsx:122-140](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L140)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)

**Section sources**
- [App.tsx:770-779](file://artifacts/job-application-master-profile/src/App.tsx#L770-L779)
- [ResumeBuilder.tsx:122-140](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L140)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)

## Performance Considerations
- Text wrapping cost: splitTextToSize is called frequently; for very long resumes, consider batching or caching wrapped lines to reduce recomputation.
- Page break calculations: ensureSpace runs per entry; minimize unnecessary recalculations by precomputing heights when possible.
- Memory usage: Avoid creating excessive intermediate strings; reuse computed values like contentWidth and font metrics where feasible.
- Large resumes: If many sections or long details exist, consider lazy rendering or chunked processing to keep UI responsive during generation.
- Browser constraints: Some browsers may limit concurrent operations; ensure PDF generation runs without blocking critical UI updates.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Text overflow or cutoff:
  - Verify ensureSpace thresholds match your content heights and margins.
  - Check that splitTextToSize uses correct contentWidth and that font sizes align with expected line heights.
- Incorrect page breaks:
  - Confirm bottom boundary and top margin values are consistent with desired layout.
  - Ensure nextPage resets y correctly and draws footer before adding a new page.
- Footer not appearing:
  - Make sure addFooter is called on every page, including the last one.
  - Verify drawColor and line coordinates are within page bounds.
- Font rendering differences:
  - Helvetica is standard; if custom fonts are needed, embed them carefully to avoid licensing issues.
- Color inconsistencies:
  - Ensure accent color logic matches template selection and that setTextColor is applied before text calls.
- File naming:
  - Confirm mode determines filename suffix appropriately.

**Section sources**
- [resumeMapper.ts:56-72](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L56-L72)
- [resumeMapper.ts:146-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L146-L164)

## Conclusion
The PDF export leverages jsPDF to produce clean, professional resumes and CVs with consistent formatting, automatic pagination, and clear footers. The implementation separates concerns between data mapping, section selection, and rendering, enabling customization of templates, margins, fonts, and layout. With careful attention to text wrapping, page break logic, and performance optimizations, the system scales well for large resumes while maintaining readability and print quality.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### API and Integration Points
- Triggering PDF download:
  - From App.tsx: Calls downloadResumePdf with mapped ResumeDocument and settings.
  - From ResumeBuilder.tsx: Provides UI controls to initiate PDF export.
- Settings persistence:
  - ResumeBuilder stores and loads settings locally to maintain user preferences across sessions.

**Section sources**
- [App.tsx:770-779](file://artifacts/job-application-master-profile/src/App.tsx#L770-L779)
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)

### Browser Compatibility Notes
- jsPDF supports major modern browsers; ensure polyfills are not required for basic features used here.
- File downloads rely on standard anchor click patterns; verify no ad blockers interfere.
- Canvas-based rendering is not used; text and vector drawing are supported broadly.

[No sources needed since this section provides general guidance]
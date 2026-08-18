# Page Components

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [Landing.tsx](file://artifacts/job-application-master-profile/src/Landing.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [ResumeImport.tsx](file://artifacts/job-application-master-profile/src/ResumeImport.tsx)
- [ResumeBuilder.tsx](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [resumeParser.ts](file://artifacts/job-application-master-profile/src/resumeParser.ts)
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

## Introduction
This document explains the main page components that power the application’s user interface and user journey. It covers:
- Landing page with hero section, process explanation, and template showcase
- Role selection for onboarding and role-based question flows
- Resume import to parse existing resumes and pre-fill questionnaire answers
- Interactive resume builder that renders a live preview and supports export

It also documents component props, state management, navigation flow, and integration with the questionnaire system.

## Project Structure
The UI is composed of four primary pages orchestrated by the root application:
- Landing: marketing-style entry point with calls to action
- RoleSelect: audience selection that drives which questions are shown
- ResumeImport: choose between creating new or uploading an existing resume
- ResumeBuilder: interactive resume/CV builder with settings, preview, and export

```mermaid
graph TB
App["App.tsx<br/>Root router & state"] --> Landing["Landing.tsx<br/>Hero, process, templates"]
App --> RoleSelect["RoleSelect.tsx<br/>Audience selection"]
App --> ResumeImport["ResumeImport.tsx<br/>Create vs Upload"]
App --> ResumeBuilder["ResumeBuilder.tsx<br/>Live preview & export"]
RoleSelect --> Questionnaire["questionnaire.ts<br/>Role-based categories"]
ResumeImport --> Parser["resumeParser.ts<br/>PDF/DOCX parsing"]
ResumeBuilder --> DocModel["resumeDocument.ts<br/>Resume model & sections"]
ResumeBuilder --> Profile["masterProfile.ts<br/>Normalized profile"]
```

**Diagram sources**
- [App.tsx:508-711](file://artifacts/job-application-master-profile/src/App.tsx#L508-L711)
- [Landing.tsx:13-247](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L247)
- [RoleSelect.tsx:75-153](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L153)
- [ResumeImport.tsx:32-297](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L297)
- [ResumeBuilder.tsx:122-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L313)
- [questionnaire.ts:286-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L306)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeDocument.ts:220-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L220-L297)
- [masterProfile.ts:600-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L733)

**Section sources**
- [App.tsx:508-711](file://artifacts/job-application-master-profile/src/App.tsx#L508-L711)

## Core Components
- Landing: Presents value proposition, how it works steps, and template previews. All “start” actions trigger navigation into the app flow.
- RoleSelect: Lets users pick their career stage; this determines which questionnaire categories are shown next.
- ResumeImport: Offers two paths: create from scratch (guided questionnaire) or upload PDF/DOCX to pre-fill answers.
- ResumeBuilder: Builds a resume/CV from the master profile with live preview, section toggles, length/template controls, and export options.

Key data contracts used across components:
- AnswerMap: question-id to string mapping persisted in localStorage
- MasterProfile: normalized profile derived from answers
- ResumeDocument: structured resume content rendered by the builder

**Section sources**
- [Landing.tsx:13-247](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L247)
- [RoleSelect.tsx:6-153](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L153)
- [ResumeImport.tsx:21-49](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L21-L49)
- [ResumeBuilder.tsx:122-145](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L145)
- [App.tsx:27-37](file://artifacts/job-application-master-profile/src/App.tsx#L27-L37)
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [resumeDocument.ts:81-96](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L81-L96)

## Architecture Overview
The application follows a simple state-driven routing pattern inside a single React component tree. The root component maintains flags for which screen to show and persists progress locally.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.tsx"
participant Landing as "Landing.tsx"
participant Role as "RoleSelect.tsx"
participant Import as "ResumeImport.tsx"
participant Builder as "ResumeBuilder.tsx"
User->>Landing : Clicks "Start Building"
Landing-->>App : onStart()
App->>App : setShowLanding(false), setShowRoleSelect(true)
App->>Role : Render RoleSelect
User->>Role : Selects role
Role-->>App : onSelect(roleId)
App->>App : setSelectedRole, reset states, setShowResumeImport(true)
App->>Import : Render ResumeImport
User->>Import : Chooses Create New or Upload
Import-->>App : onCreateNew() or onUpload(answers)
App->>App : Merge answers, continue to questionnaire
User->>App : Completes questionnaire
App->>Builder : Render ResumeBuilder(profile)
Builder-->>User : Preview, export PDF/Word/CSV
```

**Diagram sources**
- [App.tsx:653-711](file://artifacts/job-application-master-profile/src/App.tsx#L653-L711)
- [Landing.tsx:13-34](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L34)
- [RoleSelect.tsx:75-120](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L120)
- [ResumeImport.tsx:32-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L32-L100)
- [ResumeBuilder.tsx:122-145](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L145)

## Detailed Component Analysis

### Landing Page
Purpose:
- Introduce the product with a hero message and call-to-action
- Explain the three-step process: capture signal, focus story, send confidently
- Showcase a template preview to encourage starting the builder

Props and behavior:
- Receives an onStart callback invoked by multiple “start” buttons and links
- Uses internal event handlers to prevent default link behavior and trigger navigation

Navigation flow:
- Any “start” interaction triggers the parent to switch from Landing to RoleSelect

Accessibility and UX:
- Semantic sections and landmarks
- Clear headings and descriptive link/button labels
- Visual cues for steps and template preview

Integration points:
- Parent App manages route state based on the callback

**Section sources**
- [Landing.tsx:13-34](file://artifacts/job-application-master-profile/src/Landing.tsx#L13-L34)
- [Landing.tsx:36-135](file://artifacts/job-application-master-profile/src/Landing.tsx#L36-L135)
- [Landing.tsx:142-175](file://artifacts/job-application-master-profile/src/Landing.tsx#L142-L175)
- [Landing.tsx:177-218](file://artifacts/job-application-master-profile/src/Landing.tsx#L177-L218)
- [App.tsx:653-663](file://artifacts/job-application-master-profile/src/App.tsx#L653-L663)

### RoleSelect Component
Purpose:
- Capture the user’s career stage to tailor the subsequent questionnaire

Data model:
- RoleId enum defines five audiences
- roleOptions array provides title, description, tint, and icon per role
- roleLabel maps selected role id to display text

Props:
- selectedRole: current selection
- onSelect: receives chosen roleId
- onBack: returns to landing

State and rendering:
- Renders a list of role cards with icons and descriptions
- Highlights the currently selected role
- Provides back navigation to home

Integration with questionnaire:
- Selected role determines categoriesForRole and resumeCategoryCount
- Drives which sections appear first in the guided flow

**Section sources**
- [RoleSelect.tsx:6-65](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L65)
- [RoleSelect.tsx:75-153](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L153)
- [questionnaire.ts:286-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L306)
- [App.tsx:665-687](file://artifacts/job-application-master-profile/src/App.tsx#L665-L687)

### ResumeImport Functionality
Purpose:
- Allow users to start from scratch or upload an existing resume to pre-fill answers

Modes and state:
- Mode: choose vs upload
- Processing status: idle, working, done, error
- File name, error messages, parsed field preview, drag-over state

File handling:
- Accepts PDF and DOCX files
- Extracts text using PDF.js and Mammoth
- Parses resume text into structured fields

Parsing and mapping:
- Detects sections like contact, experience, education, skills, projects, certifications, achievements
- Maps extracted fields to answer keys for the questionnaire
- Displays a preview of identified fields for review

Continuation:
- On continue, reconstructs an AnswerMap from the preview and passes it up to App
- Merges imported answers into existing draft answers

Error handling:
- Validates file type
- Shows user-friendly errors for unsupported formats or read failures
- Allows resetting upload and trying again

**Section sources**
- [ResumeImport.tsx:21-49](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L21-L49)
- [ResumeImport.tsx:51-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L100)
- [ResumeImport.tsx:121-172](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L121-L172)
- [ResumeImport.tsx:173-284](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L173-L284)
- [resumeParser.ts:127-141](file://artifacts/job-application-master-profile/src/resumeParser.ts#L127-L141)
- [resumeParser.ts:476-609](file://artifacts/job-application-master-profile/src/resumeParser.ts#L476-L609)
- [resumeParser.ts:615-697](file://artifacts/job-application-master-profile/src/resumeParser.ts#L615-L697)
- [resumeParser.ts:709-763](file://artifacts/job-application-master-profile/src/resumeParser.ts#L709-L763)
- [App.tsx:689-709](file://artifacts/job-application-master-profile/src/App.tsx#L689-L709)

### ResumeBuilder Interface
Purpose:
- Provide an interactive resume/CV builder driven by the master profile
- Offer settings to tailor output and export options

Props:
- profile: normalized MasterProfile
- onBack: return to questionnaire or review
- onOpenAllPages: open category navigation modal
- onDownloadCsv: download CSV of answers

State and features:
- Mode toggle: resume vs CV
- Settings: target job title, summary, document length, template, date format, job description, selected sections
- Live preview with automatic page breaks based on measured block heights
- Tailor feature analyzes relevance against target role and optional job description
- Export: PDF, Word, CSV

Data flow:
- Builds ResumeDocument from MasterProfile and settings
- Computes blocks and pages for preview
- Persists settings to localStorage
- Integrates with resumeMapper for exports

Page measurement and pagination:
- Measures visible block heights and splits content into pages
- Updates page count and current page safely

Section control:
- Toggles include/exclude sections for the document
- Respects minimum one-section constraint

Export integration:
- Calls resumeMapper functions to generate downloadable files

**Section sources**
- [ResumeBuilder.tsx:18-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L18-L35)
- [ResumeBuilder.tsx:57-70](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L57-L70)
- [ResumeBuilder.tsx:103-120](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L103-L120)
- [ResumeBuilder.tsx:122-195](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L122-L195)
- [ResumeBuilder.tsx:197-283](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L197-L283)
- [ResumeBuilder.tsx:285-313](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L285-L313)
- [resumeDocument.ts:208-297](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L208-L297)
- [resumeDocument.ts:325-343](file://artifacts/job-application-master-profile/src/resumeDocument.ts#L325-L343)

### Questionnaire Integration and Navigation Flow
How components work together:
- Landing initiates the flow via onStart
- RoleSelect sets the active role and transitions to ResumeImport
- ResumeImport either starts the questionnaire fresh or merges uploaded answers
- App orchestrates the questionnaire categories based on role
- After completing the questionnaire, App shows Review and then ResumeBuilder

Questionnaire configuration:
- Categories are assembled per role using RESUME_CATEGORY_ORDER and JOB_SEARCH_CATEGORY_ORDER
- Conditional visibility applies to certain groups based on yes/no answers
- Progress tracking and jump panel support editing and reviewing

```mermaid
flowchart TD
Start(["Start"]) --> LandingSel["Landing 'Start'"]
LandingSel --> RoleSel["RoleSelect"]
RoleSel --> ImportSel["ResumeImport"]
ImportSel --> |Create New| QFlow["Questionnaire Flow"]
ImportSel --> |Upload| Parse["Parse Resume"]
Parse --> Merge["Merge Answers"]
Merge --> QFlow
QFlow --> Review["Review Screen"]
Review --> Builder["ResumeBuilder"]
Builder --> Export["Export PDF/Word/CSV"]
```

**Diagram sources**
- [App.tsx:653-711](file://artifacts/job-application-master-profile/src/App.tsx#L653-L711)
- [questionnaire.ts:286-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L306)
- [ResumeImport.tsx:93-100](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L93-L100)

**Section sources**
- [App.tsx:508-711](file://artifacts/job-application-master-profile/src/App.tsx#L508-L711)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)

## Dependency Analysis
Component-level dependencies:
- App depends on all page components and shared modules for questionnaire, profile normalization, and resume mapping
- Landing has no runtime dependencies beyond styling
- RoleSelect depends on role options and icons
- ResumeImport depends on resumeParser for extraction and mapping
- ResumeBuilder depends on resumeDocument for modeling and resumeMapper for export

Data layer dependencies:
- masterProfile normalizes answers into a stable structure consumed by ResumeBuilder
- questionnaire defines role-specific category ordering and conditional logic
- resumeParser bridges external files into the same AnswerMap used by the questionnaire

```mermaid
graph LR
App["App.tsx"] --> Landing["Landing.tsx"]
App --> RoleSelect["RoleSelect.tsx"]
App --> ResumeImport["ResumeImport.tsx"]
App --> ResumeBuilder["ResumeBuilder.tsx"]
ResumeImport --> resumeParser["resumeParser.ts"]
ResumeBuilder --> resumeDocument["resumeDocument.ts"]
ResumeBuilder --> masterProfile["masterProfile.ts"]
App --> questionnaire["questionnaire.ts"]
```

**Diagram sources**
- [App.tsx:20-26](file://artifacts/job-application-master-profile/src/App.tsx#L20-L26)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [ResumeBuilder.tsx:1-17](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L17)
- [questionnaire.ts:286-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L306)

**Section sources**
- [App.tsx:20-26](file://artifacts/job-application-master-profile/src/App.tsx#L20-L26)
- [ResumeImport.tsx:12-19](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L12-L19)
- [ResumeBuilder.tsx:1-17](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L1-L17)

## Performance Considerations
- ResumeImport parsing uses streaming-like operations via PDF.js and Mammoth; large files may take time. Show processing state and avoid blocking UI.
- ResumeBuilder measures DOM nodes to compute page breaks; use requestAnimationFrame and ResizeObserver efficiently to minimize reflows.
- Persist settings and draft answers to localStorage with debounced saves to reduce write frequency.
- Avoid unnecessary re-renders by memoizing computed values such as ResumeDocument and blocks.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Unsupported file format during upload: ensure PDF or DOCX; validate file extension and MIME type before parsing
- Parsing errors: handle exceptions gracefully and present clear error messages; allow retry with a different file
- No fields extracted: inform users they can still proceed to fill manually; do not block progression
- Corrupt settings in localStorage: load defaults if parsing fails; never prevent opening the profile
- Missing sections in preview: verify selected sections and document mode; adjust length and template to include extended sections

**Section sources**
- [ResumeImport.tsx:51-79](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L51-L79)
- [ResumeImport.tsx:216-222](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L216-L222)
- [ResumeImport.tsx:254-258](file://artifacts/job-application-master-profile/src/ResumeImport.tsx#L254-L258)
- [ResumeBuilder.tsx:20-35](file://artifacts/job-application-master-profile/src/ResumeBuilder.tsx#L20-L35)

## Conclusion
The page components form a cohesive user journey:
- Landing introduces the product and encourages starting
- RoleSelect tailors the experience to the user’s career stage
- ResumeImport offers flexible onboarding by creating from scratch or importing existing resumes
- ResumeBuilder transforms the master profile into a polished, exportable resume/CV

Together, these components integrate tightly with the questionnaire system and data models to provide a smooth, efficient workflow for building professional resumes.
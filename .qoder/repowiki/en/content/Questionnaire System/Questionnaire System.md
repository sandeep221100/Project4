# Questionnaire System

<cite>
**Referenced Files in This Document**
- [questionnaire.csv](file://questionnaire.csv)
- [questions.py](file://questions.py)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [resumeMapper.ts](file://artifacts/job-application-master-profile/src/resumeMapper.ts)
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
This document explains the dynamic questionnaire system that drives the master profile building process for job applications and resume generation. It covers how questions are generated from semantic mappings, role-specific category ordering, conditional branching logic, data modeling for responses, mapping to structured master profiles, and integration with the main application. It also provides practical guidance on adding new question types, modifying flows, and extending logic.

## Project Structure
The questionnaire system spans a small set of focused files:
- A Python script generates a CSV describing all questions, their metadata, and role-based ordering.
- The TypeScript frontend defines the live questionnaire UI, role-based flows, and conditional visibility.
- A normalization layer maps raw answers into a typed Master Profile used by downstream resume builders.
- The main app orchestrates user flow, persistence, and transitions between resume and optional job-search sections.

```mermaid
graph TB
subgraph "Data Source"
QCSV["questionnaire.csv"]
QPY["questions.py"]
end
subgraph "Frontend"
QT["questionnaire.ts"]
APP["App.tsx"]
end
subgraph "Data Layer"
MP["masterProfile.ts"]
end
subgraph "Output"
RM["resumeMapper.ts"]
end
QPY --> QCSV
QCSV -. "used by docs / sync" .-> QT
QT --> APP
APP --> MP
MP --> RM
```

**Diagram sources**
- [questions.py:433-480](file://questions.py#L433-L480)
- [questionnaire.ts:214-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L292)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)

**Section sources**
- [questions.py:433-480](file://questions.py#L433-L480)
- [questionnaire.ts:214-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L292)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)

## Core Components
- Question definitions and text: Centralized in the frontend via a mapping keyed by question id, aligned with semantic fields.
- Role-based flows: Category ordering differs per audience (e.g., students vs experienced professionals), followed by shared job-search categories.
- Conditional logic: Yes/No gates control visibility of follow-up questions.
- Data model: Raw answers are stored as a map from question id to string; normalized into a strongly-typed Master Profile.
- Integration: App orchestrates navigation, persistence, and transitions to resume generation or optional job-search questionnaire.

**Section sources**
- [questionnaire.ts:51-221](file://artifacts/job-application-master-profile/src/questionnaire.ts#L51-L221)
- [questionnaire.ts:250-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L305)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [masterProfile.ts:385-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L732)

## Architecture Overview
The system follows a clear pipeline:
1. User selects a role to determine category order.
2. Questions render based on role and conditional visibility.
3. Answers persist locally and update a computed Master Profile.
4. After completing resume categories, users may opt into job-search questions.
5. Master Profile feeds resume mapping and export utilities.

```mermaid
sequenceDiagram
participant U as "User"
participant A as "App.tsx"
participant Q as "questionnaire.ts"
participant M as "masterProfile.ts"
participant R as "resumeMapper.ts"
U->>A : Select role
A->>Q : categoriesForRole(role)
Q-->>A : Ordered categories + questions
U->>A : Answer questions (Yes/No gates)
A->>A : Update answers + localStorage
A->>M : masterProfileFromAnswers(answers)
M-->>A : MasterProfile
A->>R : mapResume(MasterProfile, settings)
R-->>U : Resume PDF/DOCX
```

**Diagram sources**
- [App.tsx:508-589](file://artifacts/job-application-master-profile/src/App.tsx#L508-L589)
- [questionnaire.ts:286-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L305)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)

## Detailed Component Analysis

### Question Generation and Role-Specific Flows
- The frontend constructs the questionnaire from semantic mappings and human-readable question text.
- Categories are grouped by section labels and ordered per role using predefined arrays.
- Job-search categories are appended after resume categories and gated behind a checkpoint.

Key behaviors:
- Role-specific ordering ensures relevant content appears first for each audience.
- The “resume complete” checkpoint triggers before optional job-search sections.

**Section sources**
- [questionnaire.ts:214-292](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L292)
- [questionnaire.ts:250-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L305)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)

### Conditional Logic System
- Yes/No questions act as gates. Child questions only appear when the parent is answered “YES”.
- The list of conditional groups is defined centrally and enforced during rendering and progress calculations.

Behavior highlights:
- Visibility function checks if a question belongs to a conditional group and whether its parent was answered “YES”.
- Progress metrics consider only visible questions.

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [App.tsx:533-540](file://artifacts/job-application-master-profile/src/App.tsx#L533-L540)

### Data Model for Responses and Normalization
- Raw answers are stored as a map from numeric question ids to strings.
- A normalization utility ensures compatibility with legacy formats and enforces string values.
- The normalization layer maps semantic fields to a typed Master Profile structure, handling lists, empty entries, and multi-source aggregation.

Important aspects:
- Experience, education, certifications, projects, achievements, publications, leadership/volunteering, languages, and non-resume sections are assembled from multiple semantic fields.
- Empty or incomplete entries are filtered out to keep the profile clean.

**Section sources**
- [masterProfile.ts:9-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L9-L22)
- [masterProfile.ts:385-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L456)
- [masterProfile.ts:458-588](file://artifacts/job-application-master-profile/src/masterProfile.ts#L458-L588)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)

### Mapping Between Raw Answers and Structured Master Profiles
- Each question id maps to a semantic field and a master profile path.
- The mapping registry documents the contract and enables consistent normalization across the app.
- Aggregation functions handle lists and presence checks to build arrays and objects.

**Section sources**
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

### CSV-Based Question Data Source and Python Generator
- The Python script defines mappings, question texts, conditional groups, role orders, and section labels.
- It builds rows with category, section ordering, question id, type, required flags, options, conditional dependencies, help text, and resume field targets.
- Output is written to a CSV at the project root for documentation and synchronization purposes.

Usage notes:
- The CSV is primarily a reference artifact; the live app uses the TypeScript definitions.
- Keep the Python generator and TypeScript constants synchronized when changing question ids or conditional groups.

**Section sources**
- [questions.py:22-187](file://questions.py#L22-L187)
- [questions.py:189-371](file://questions.py#L189-L371)
- [questions.py:373-430](file://questions.py#L373-L430)
- [questions.py:433-480](file://questions.py#L433-L480)

### Integration with the Main Application
- The app loads a draft from local storage, renders categories based on selected role, and advances through questions.
- It computes progress considering only visible questions and persists answers incrementally.
- After completing resume categories, it presents an opt-in gate for job-search questions.
- Final outputs are produced via resume mapping and export utilities.

**Section sources**
- [App.tsx:61-85](file://artifacts/job-application-master-profile/src/App.tsx#L61-L85)
- [App.tsx:508-589](file://artifacts/job-application-master-profile/src/App.tsx#L508-L589)
- [App.tsx:711-795](file://artifacts/job-application-master-profile/src/App.tsx#L711-L795)
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)

## Dependency Analysis
The following diagram shows key dependencies among components:

```mermaid
graph LR
A["App.tsx"] --> Q["questionnaire.ts"]
A --> M["masterProfile.ts"]
A --> R["resumeMapper.ts"]
Q --> M
M --> R
```

**Diagram sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [questionnaire.ts:1-2](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L2)
- [masterProfile.ts:1-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L22)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

**Section sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [questionnaire.ts:1-2](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L2)
- [masterProfile.ts:1-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L22)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

## Performance Considerations
- Rendering efficiency: Only visible questions are considered for progress and navigation, reducing unnecessary computations.
- Local storage writes are throttled to avoid excessive I/O while preserving responsiveness.
- List parsing and filtering are optimized to handle multi-line inputs and produce clean arrays for the Master Profile.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Conditional questions not appearing: Ensure the parent Yes/No question is answered “YES” and that the child ids match the conditional groups.
- Missing resume sections: Verify semantic mappings include the relevant question ids and that answers populate the expected fields.
- Inconsistent role flows: Confirm role-specific category arrays include the desired sections and that the “resume complete” checkpoint aligns with the intended number of resume categories.
- Persistence problems: Check browser storage permissions and ensure the app can write to local storage.

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [masterProfile.ts:385-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L456)

## Conclusion
The questionnaire system combines a robust data model, role-aware flows, and conditional logic to guide users through comprehensive profile building. The separation of concerns—question definitions, role ordering, conditional visibility, and normalization—ensures maintainability and clarity. With well-defined mappings and a clear extension path, teams can add new question types, modify flows, and integrate additional features without disrupting existing functionality.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### How to Add a New Question Type
Steps:
1. Define the question id and text in the frontend’s question text mapping.
2. Add a semantic mapping entry linking the question id to a semantic field and master profile path.
3. If the question should be conditionally shown, add it to the conditional groups in the app and mirror the change in the Python generator.
4. Update role-specific category ordering if the question belongs to a new or existing section.
5. Validate normalization by ensuring the master profile builder handles the new field correctly.

**Section sources**
- [questionnaire.ts:51-221](file://artifacts/job-application-master-profile/src/questionnaire.ts#L51-L221)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questions.py:353-371](file://questions.py#L353-L371)

### How to Modify Question Flows
To reorder or extend flows:
- Adjust role-specific category arrays to reflect priority changes.
- Append or reorder job-search categories if needed.
- Ensure the “resume complete” checkpoint count matches the updated resume category length.

**Section sources**
- [questionnaire.ts:250-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L305)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)

### How to Extend Conditional Logic
To introduce new branching:
- Identify the parent question id and child question ids.
- Add the group to the conditional groups array in the app and mirror it in the Python generator.
- Test visibility and progress calculations to ensure only relevant questions are counted.

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questions.py:353-371](file://questions.py#L353-L371)

### Example Workflows

#### Adding a New Section and Questions
- Define new semantic fields and mappings.
- Add category label and include it in role-specific orders.
- Wire up question text and conditional visibility if applicable.
- Update normalization to assemble the new section into the Master Profile.

**Section sources**
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [questionnaire.ts:250-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L305)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

#### Updating Role-Specific Ordering
- Edit role category arrays to prioritize sections appropriately for each audience.
- Confirm that job-search categories remain appended consistently.

**Section sources**
- [questionnaire.ts:250-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L305)

#### Integrating New Outputs
- Use the resume mapper to generate PDF/DOCX from the Master Profile.
- Customize templates or settings as needed.

**Section sources**
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)
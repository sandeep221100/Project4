# Conditional Logic System

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [questions.py](file://questions.py)
- [questionnaire.csv](file://questionnaire.csv)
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
This document explains the conditional logic system that controls which questions are visible and how the form flows based on user answers. It focuses on:
- The conditionalGroups array structure with parentId and childIds relationships
- The visibleForQuestion function implementation
- The yesNoQuestionIds set for binary (YES/NO) questions
- How parent-child relationships drive dynamic question display
- How YES/NO answers affect subsequent question visibility
- Integration with category navigation and progress tracking
- Examples of complex scenarios, performance considerations for large question sets, and debugging techniques

## Project Structure
The conditional logic spans a small set of focused files:
- App.tsx defines the runtime configuration and logic used by the UI
- questionnaire.ts provides the question catalog and category ordering
- questions.py is a generator script that mirrors the same configuration to produce questionnaire.csv
- questionnaire.csv is the canonical data source for question text and metadata

```mermaid
graph TB
A["App.tsx"] --> B["questionnaire.ts"]
C["questions.py"] --> D["questionnaire.csv"]
A -. reads .-> B
A -. uses config .-> A
C -. mirrors .-> A
```

**Diagram sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [questions.py:353-371](file://questions.py#L353-L371)

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [questions.py:353-371](file://questions.py#L353-L371)

## Core Components
- conditionalGroups: An array of objects defining parent-to-children relationships. Each object has a parentId and an array of childIds. If a child question’s id appears in any group, it will be hidden unless its parent was answered “YES”.
- yesNoQuestionIds: A Set of question ids that render as YES/NO toggles. These act as parents or branching points in the flow.
- visibleForQuestion(id, answers): Determines whether a question should be shown given the current answers. For child questions, visibility depends on the parent answer being “YES”.

Key responsibilities:
- Rendering: App.tsx decides whether to show a question based on visibleForQuestion
- Navigation: App.tsx computes visible questions per category to advance focus and compute progress
- Data generation: questions.py mirrors the same conditional groups to keep CSV in sync

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [questions.py:353-371](file://questions.py#L353-L371)

## Architecture Overview
The conditional logic is centralized in App.tsx and applied consistently across rendering, navigation, and progress calculations.

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "QuestionCard (App.tsx)"
participant Logic as "visibleForQuestion (App.tsx)"
participant Config as "conditionalGroups (App.tsx)"
participant Nav as "Category Jump / Progress (App.tsx)"
User->>UI : Answer a question
UI->>Logic : visibleForQuestion(childId, answers)
Logic->>Config : Find group where childId is in childIds
alt Parent not found or parent == "YES"
Logic-->>UI : true
else Parent != "YES"
Logic-->>UI : false
end
UI->>Nav : Rebuild visible questions for category
Nav-->>User : Show/hide questions, update progress
```

**Diagram sources**
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [App.tsx:303-324](file://artifacts/job-application-master-profile/src/App.tsx#L303-L324)
- [App.tsx:533-539](file://artifacts/job-application-master-profile/src/App.tsx#L533-L539)

## Detailed Component Analysis

### conditionalGroups Array Structure
- Shape: Array<{ parentId: number; childIds: number[] }>
- Meaning: For each entry, if a child question id matches one of childIds, that question is only visible when the answer to parentId is “YES”
- Example groups include experience blocks, education additions, projects, achievements, certifications, publications, leadership/volunteering, and application references

Impact:
- Defines the parent-child relationship model for conditional visibility
- Used exclusively by visibleForQuestion to decide visibility

**Section sources**
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
- [questions.py:353-371](file://questions.py#L353-L371)

### yesNoQuestionIds Set
- Purpose: Identifies questions that render as YES/NO buttons
- Behavior: When a user selects YES, related child questions become visible; selecting NO advances the flow without showing children
- Scope: Includes many branching points across resume and optional job-search sections

Integration:
- QuestionCard uses this set to switch between standard inputs and YES/NO controls
- Advancing via NO skips child questions automatically

**Section sources**
- [App.tsx:56-59](file://artifacts/job-application-master-profile/src/App.tsx#L56-L59)
- [App.tsx:199-227](file://artifacts/job-application-master-profile/src/App.tsx#L199-L227)

### visibleForQuestion Function
- Input: question id and current answers map
- Logic:
  - If the question is not a child of any group, always visible
  - If it is a child, visible only if its parent’s answer equals “YES”
- Complexity: O(G) per call where G is number of groups; acceptable for current size

Usage:
- Filtering visible questions per category
- Computing relevant question counts for progress
- Determining next focusable question after an answer

**Section sources**
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [App.tsx:303-324](file://artifacts/job-application-master-profile/src/App.tsx#L303-L324)
- [App.tsx:533-539](file://artifacts/job-application-master-profile/src/App.tsx#L533-L539)

### Parent-Child Relationships and Dynamic Display
- Parent questions are typically YES/NO questions from yesNoQuestionIds
- Child questions are grouped under a parent and hidden until the parent is answered “YES”
- When YES is selected, a note indicates related details are available below
- When NO is selected, the flow advances to the next visible question

Examples:
- Experience blocks: Parent question about having work experience reveals title, employer, dates, responsibilities, achievements, results, tools
- Education additions: Additional degree fields appear only if the user confirms a second qualification
- Projects/Achievements/Certifications: Similar patterns apply

**Section sources**
- [App.tsx:199-227](file://artifacts/job-application-master-profile/src/App.tsx#L199-L227)
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
- [questions.py:353-371](file://questions.py#L353-L371)

### Impact of YES/NO Answers on Subsequent Visibility
- YES: Shows child questions immediately; they can be filled in sequence
- NO: Skips child questions and moves to the next visible question
- This keeps the form concise and avoids irrelevant fields

Flow behavior:
- After answering, the app finds the next visible question in the current category and focuses it
- If none remain, it advances to the next category or review screen

**Section sources**
- [App.tsx:593-631](file://artifacts/job-application-master-profile/src/App.tsx#L593-L631)
- [App.tsx:199-227](file://artifacts/job-application-master-profile/src/App.tsx#L199-L227)

### Integration with Category Navigation
- Categories are built from questionnaire.ts and ordered per role
- visibleForQuestion is used to filter visible questions within each category
- Category jump panel shows status (complete/partial/empty) based on visible questions and their answers
- Progress metrics use visible question counts to calculate percentages

```mermaid
flowchart TD
Start(["Render Category"]) --> Filter["Filter questions by visibleForQuestion"]
Filter --> Count["Count answered vs visible"]
Count --> Status{"All visible answered?"}
Status --> |Yes| MarkComplete["Mark category complete"]
Status --> |No| MarkPartial["Mark partial or empty"]
MarkComplete --> Render["Render with status"]
MarkPartial --> Render
```

**Diagram sources**
- [App.tsx:303-324](file://artifacts/job-application-master-profile/src/App.tsx#L303-L324)
- [questionnaire.ts:238-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L238-L297)

**Section sources**
- [App.tsx:303-324](file://artifacts/job-application-master-profile/src/App.tsx#L303-L324)
- [questionnaire.ts:238-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L238-L297)

### Complex Conditional Scenarios
- Nested branching: Multiple parent-child groups can chain together (e.g., adding another project after the first)
- Cross-section dependencies: Some YES/NO questions gate entire subsections (e.g., additional experience, certifications, applications)
- Optional job-search section: Appears only after completing resume categories and opting in

These scenarios rely on consistent definitions in both App.tsx and questions.py to ensure UI and generated CSV stay aligned.

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questions.py:353-371](file://questions.py#L353-L371)

## Dependency Analysis
- App.tsx depends on:
  - conditionalGroups and yesNoQuestionIds for visibility logic
  - questionnaire.ts for question catalog and category ordering
- questions.py mirrors App.tsx’s conditionalGroups to generate questionnaire.csv
- No circular dependencies exist between these modules; App.tsx consumes static configuration and data

```mermaid
graph LR
App["App.tsx"] --> QTS["questionnaire.ts"]
App --> CG["conditionalGroups (App.tsx)"]
App --> YN["yesNoQuestionIds (App.tsx)"]
Py["questions.py"] --> CSV["questionnaire.csv"]
Py -. mirrors .-> App
```

**Diagram sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [questions.py:353-371](file://questions.py#L353-L371)

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [questions.py:353-371](file://questions.py#L353-L371)

## Performance Considerations
- visibleForQuestion runs per question per render. With N questions and G groups, total complexity is O(N*G). Current sizes are small enough for this approach.
- Optimization opportunities:
  - Precompute a child-to-parent map once and cache it in memory to reduce repeated scans
  - Memoize filtered visible lists per category using React’s useMemo to avoid recomputation on every render
  - Use Sets for quick membership checks where applicable
- Memory footprint:
  - Storing conditionalGroups and yesNoQuestionIds is minimal
  - AnswerMap grows with user input but remains lightweight

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and how to debug:
- Child questions not appearing:
  - Verify the parent question is in yesNoQuestionIds and rendered as YES/NO
  - Ensure the child’s id is listed under the correct parentId in conditionalGroups
  - Confirm the parent answer is exactly “YES” in the answers map
- Unexpected skipping:
  - Check if the next visible question exists; if not, the app advances to the next category or review
  - Validate that advancing logic does not bypass required steps unintentionally
- Inconsistent CSV vs UI:
  - Regenerate questionnaire.csv using questions.py to ensure alignment
  - Confirm changes to conditionalGroups are mirrored in both App.tsx and questions.py

Practical checks:
- Inspect visibleForQuestion calls during rendering to see which groups match
- Log the current answers map when diagnosing visibility issues
- Use the category jump panel to verify per-category visible counts and statuses

**Section sources**
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [App.tsx:303-324](file://artifacts/job-application-master-profile/src/App.tsx#L303-L324)
- [questions.py:353-371](file://questions.py#L353-L371)

## Conclusion
The conditional logic system centers on a simple yet powerful model:
- Define parent-child relationships via conditionalGroups
- Mark branching points with yesNoQuestionIds
- Apply visibleForQuestion consistently across rendering, navigation, and progress
This design keeps the form adaptive and user-friendly while remaining easy to maintain. By keeping App.tsx and questions.py synchronized and leveraging memoization where appropriate, the system scales well and remains performant even as question sets grow.
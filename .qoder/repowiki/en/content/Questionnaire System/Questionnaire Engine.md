# Questionnaire Engine

<cite>
**Referenced Files in This Document**
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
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
This document explains the questionnaire engine that powers dynamic form generation for building a normalized, reusable master profile. The engine transforms user answers into stable semantic fields and then into a structured Master Profile used by downstream resume builders and exporters. It supports:
- Human-readable question text mapped from stable IDs
- Category-based grouping with role-specific ordering
- Conditional logic to show or hide follow-up questions
- Optional job-search/application questionnaire gated after resume completion
- Export to CSV, PDF, and Word via mapping utilities

The system is designed so that adding new questions, categories, roles, or business rules remains localized and predictable.

## Project Structure
At a high level:
- masterProfile.ts defines the canonical data model and normalization pipeline from raw answers to Master Profile
- questionnaire.ts builds the user-facing questionnaire from semantic mappings, labels, and humanized question text
- App.tsx orchestrates the interactive flow, conditional visibility, progress tracking, and persistence
- RoleSelect.tsx defines audience roles that drive category ordering
- resumeMapper.ts bridges Master Profile to resume documents (PDF/Word)

```mermaid
graph TB
A["App.tsx"] --> B["questionnaire.ts"]
B --> C["masterProfile.ts"]
A --> D["RoleSelect.tsx"]
A --> E["resumeMapper.ts"]
C --> E
```

**Diagram sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [questionnaire.ts:1-10](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L10)
- [masterProfile.ts:1-20](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L20)
- [RoleSelect.tsx:1-12](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L1-L12)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

**Section sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [questionnaire.ts:1-10](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L10)
- [masterProfile.ts:1-20](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L20)
- [RoleSelect.tsx:1-12](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L1-L12)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)

## Core Components
- QuestionnaireQuestion type: represents each user-facing question with id, category label, and question text
- QUESTION_TEXT mapping: maps numeric question ids to human-readable prompts
- QUESTION_SEMANTIC_MAPPINGS: maps question ids to semantic fields and normalized Master Profile paths
- Category labeling and grouping: maps semantic sections to display labels and organizes questions by section/category
- Role-specific flows: per-role category orderings and optional job-search sections
- Conditional visibility: parent-child relationships controlling which questions appear based on previous answers
- Normalization: converts raw answers to a typed Master Profile for export and rendering

Key responsibilities:
- Build the questionnaire UI structure from stable mappings
- Route answers to semantic fields and normalize them
- Manage role-based ordering and gating
- Persist and restore state across sessions

**Section sources**
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [questionnaire.ts:51-212](file://artifacts/job-application-master-profile/src/questionnaire.ts#L51-L212)
- [masterProfile.ts:11-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L11-L22)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [RoleSelect.tsx:6-11](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L11)

## Architecture Overview
The engine follows a layered approach:
- Data layer (masterProfile.ts): types, mappings, and normalization functions
- Presentation layer (questionnaire.ts): generates user-facing questions grouped by categories and ordered per role
- Application layer (App.tsx): manages state, conditional visibility, navigation, persistence, and integration points
- Output layer (resumeMapper.ts): renders normalized data into downloadable formats

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.tsx"
participant Q as "questionnaire.ts"
participant M as "masterProfile.ts"
participant R as "resumeMapper.ts"
User->>App : Start questionnaire
App->>Q : categoriesForRole(roleId)
Q-->>App : Ordered categories with questions
loop For each visible question
User->>App : Answer question
App->>App : Update answers, compute visibility
App->>M : masterProfileFromAnswers(answers)
M-->>App : MasterProfile
end
User->>App : Finish / Review
App->>R : mapResume(profile, settings)
R-->>User : Download PDF/Word
```

**Diagram sources**
- [App.tsx:508-540](file://artifacts/job-application-master-profile/src/App.tsx#L508-L540)
- [questionnaire.ts:286-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L297)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)
- [resumeMapper.ts:43-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L43-L45)

## Detailed Component Analysis

### Semantic Mapping and Normalization (masterProfile.ts)
- QUESTION_SEMANTIC_MAPPINGS: central registry linking question ids to semantic fields and normalized paths
- getQuestionSemanticMapping(questionId): lookup helper for mapping by id
- Types define the shape of contact, experience, education, skills, certifications, projects, achievements, publications, languages, memberships, additional info, and non-resume data
- answer/list helpers read values from an answer map using semantic field keys
- masterProfileFromAnswers(answers): aggregates all sections into a typed Master Profile
- normalizeAnswerMap(input): ensures inputs are keyed by numeric ids and coerced to strings

Complexity notes:
- Mapping construction is O(N) over all mappings
- Normalization iterates input once; list parsing splits and filters per field
- Aggregation builds arrays and objects with minimal branching per section

Error handling:
- Missing or invalid inputs return safe defaults or empty structures
- List parsing trims and filters empty entries

Optimization opportunities:
- Cache semanticQuestionIds if repeatedly accessed
- Batch updates to avoid redundant recomputation in UI

**Section sources**
- [masterProfile.ts:11-22](file://artifacts/job-application-master-profile/src/masterProfile.ts#L11-L22)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:205-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L205-L383)
- [masterProfile.ts:385-456](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L456)
- [masterProfile.ts:458-588](file://artifacts/job-application-master-profile/src/masterProfile.ts#L458-L588)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)

### Question Generation and Categorization (questionnaire.ts)
- QuestionnaireQuestion type: id, category, question
- categoryLabels: maps semantic section keys to human-friendly labels
- QUESTION_TEXT: maps question ids to friendly prompts
- questionnaire: derived array built from semantic mappings, attaching category labels and question text
- questionSection and questionsBySection: group questions by raw section key for role ordering
- categories: groups by display category for UI presentation
- RESUME_CATEGORY_ORDER: per-role priority order of resume sections
- JOB_SEARCH_CATEGORY_ORDER: shared order for optional job-search sections
- roleQuestionnaires: composes resume + job-search sections per role
- categoriesForRole(roleId): returns role-specific category list
- resumeCategoryCount(roleId): number of resume-only categories before optional job-search

Flow highlights:
- Derives category from first segment of semantic field
- Falls back to humanized semantic field if no explicit label exists
- Uses role selection to determine category sequence and gating

**Section sources**
- [questionnaire.ts:4-8](file://artifacts/job-application-master-profile/src/questionnaire.ts#L4-L8)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [questionnaire.ts:51-212](file://artifacts/job-application-master-profile/src/questionnaire.ts#L51-L212)
- [questionnaire.ts:214-245](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L245)
- [questionnaire.ts:250-270](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L270)
- [questionnaire.ts:272-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L272-L305)

### Interactive Flow and Conditional Logic (App.tsx)
- State management: answers, categoryIndex, selectedRole, jobSearchOptIn, review mode
- Conditional groups: parent-child relationships controlling visibility
- yesNoQuestionIds: identifies toggle-style questions
- fieldType/isLongAnswer/isCaseSensitive: derive input behavior from question text
- visibleForQuestion(id, answers): checks whether a child question should be shown based on parent answer
- Progress tracking: relevant vs answered counts, percentage, remaining per category
- Job search gate: shows checkpoint after resume categories when opted-in
- Persistence: autosaves to localStorage with versioning and error handling
- Navigation: next/back, jump panel, focus management

```mermaid
flowchart TD
Start(["Render current category"]) --> Visible["Filter visible questions"]
Visible --> Input{"User answers"}
Input --> |Yes/No toggle| Toggle["Update yes/no answer"]
Input|--|Text/URL/Date/Number| Field["Update field answer"]
Toggle --> Visibility["Recompute visibility"]
Field --> Visibility
Visibility --> Next{"More visible questions?"}
Next --> |Yes| FocusNext["Focus next question"]
Next --> |No| Gate{"Resume complete boundary?"}
Gate --> |Yes| ShowGate["Show job-search opt-in"]
Gate --> |No| Review{"Last category?"}
Review --> |Yes| End(["Review screen"])
Review --> |No| NextCat["Move to next category"]
```

**Diagram sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [App.tsx:83-136](file://artifacts/job-application-master-profile/src/App.tsx#L83-L136)
- [App.tsx:508-540](file://artifacts/job-application-master-profile/src/App.tsx#L508-L540)
- [App.tsx:571-631](file://artifacts/job-application-master-profile/src/App.tsx#L571-L631)

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [App.tsx:83-136](file://artifacts/job-application-master-profile/src/App.tsx#L83-L136)
- [App.tsx:170-258](file://artifacts/job-application-master-profile/src/App.tsx#L170-L258)
- [App.tsx:260-333](file://artifacts/job-application-master-profile/src/App.tsx#L260-L333)
- [App.tsx:335-363](file://artifacts/job-application-master-profile/src/App.tsx#L335-L363)
- [App.tsx:508-540](file://artifacts/job-application-master-profile/src/App.tsx#L508-L540)
- [App.tsx:571-631](file://artifacts/job-application-master-profile/src/App.tsx#L571-L631)

### Role Selection and Ordering (RoleSelect.tsx and questionnaire.ts)
- RoleId enum defines five audiences
- roleOptions provides titles, descriptions, icons, and visual tints
- RESUME_CATEGORY_ORDER defines per-role priority of resume sections
- JOB_SEARCH_CATEGORY_ORDER defines shared order for optional application data
- roleQuestionnaires composes final category lists per role
- categoriesForRole selects the appropriate set based on selected role

Extensibility:
- Add a new role by extending RoleId and roleOptions
- Define its resume section order in RESUME_CATEGORY_ORDER
- Compose roleQuestionnaires accordingly

**Section sources**
- [RoleSelect.tsx:6-11](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L11)
- [RoleSelect.tsx:25-65](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L25-L65)
- [questionnaire.ts:250-270](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L270)
- [questionnaire.ts:286-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L305)

### Resume Export Integration (resumeMapper.ts)
- Exposes mapping functions and types for resume documents
- downloadResumePdf and downloadResumeDocx render normalized data into PDF/Word
- Integrates with Master Profile through mapping utilities

Integration points:
- App triggers downloads with default settings and mapped resume content
- Supports both resume and CV modes

**Section sources**
- [resumeMapper.ts:1-45](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L45)
- [resumeMapper.ts:47-164](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L47-L164)
- [resumeMapper.ts:180-222](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L180-L222)

## Dependency Analysis
```mermaid
graph LR
App["App.tsx"] --> Q["questionnaire.ts"]
Q --> M["masterProfile.ts"]
App --> R["resumeMapper.ts"]
App --> RS["RoleSelect.tsx"]
M --> R
```

Coupling and cohesion:
- App depends on questionnaire for UI structure and masterProfile for data normalization
- questionnaire depends on masterProfile only for semantic mappings
- resumeMapper depends on masterProfile types and mapping utilities
- RoleSelect is independent except for role identifiers consumed by questionnaire

Potential circular dependencies:
- None observed; imports are one-directional from UI to data layers

External integrations:
- PDF/Word libraries via resumeMapper
- LocalStorage for persistence in App

**Diagram sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [questionnaire.ts:1-10](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L10)
- [masterProfile.ts:1-20](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L20)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [RoleSelect.tsx:1-12](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L1-L12)

**Section sources**
- [App.tsx:1-25](file://artifacts/job-application-master-profile/src/App.tsx#L1-L25)
- [questionnaire.ts:1-10](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L10)
- [masterProfile.ts:1-20](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L20)
- [resumeMapper.ts:1-22](file://artifacts/job-application-master-profile/src/resumeMapper.ts#L1-L22)
- [RoleSelect.tsx:1-12](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L1-L12)

## Performance Considerations
- Memoization: App uses useMemo for derived values like categories, resume count, and counts to minimize re-renders
- Filtering: visible questions computed per category; consider caching per answers snapshot if performance degrades
- Normalization: masterProfileFromAnswers builds multiple arrays; batch updates where possible
- Storage: localStorage writes are throttled via timeout to reduce I/O overhead

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Questions not appearing: verify conditionalGroups and yesNoQuestionIds match intended parent-child relationships
- Incorrect category order: ensure RESUME_CATEGORY_ORDER and JOB_SEARCH_CATEGORY_ORDER reflect desired sequence
- Answers not persisting: check localStorage availability and storage errors in save handlers
- Export failures: confirm Master Profile has expected fields; validate resumeMapper settings and library availability

Debugging tips:
- Inspect visibleForQuestion logic and conditionalGroups
- Log relevantQuestionCount and answeredCount to assess progress calculations
- Validate semantic mappings for new questions in QUESTION_SEMANTIC_MAPPINGS and QUESTION_TEXT

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [App.tsx:542-560](file://artifacts/job-application-master-profile/src/App.tsx#L542-L560)
- [questionnaire.ts:250-270](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L270)
- [masterProfile.ts:590-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L732)

## Conclusion
The questionnaire engine cleanly separates concerns:
- Stable semantic mappings decouple UI from data
- Role-based category ordering personalizes flows
- Conditional logic enables flexible branching without complex code changes
- Robust normalization ensures consistent exports and downstream usage

This design makes it straightforward to extend question sets, add roles, and integrate custom business logic while maintaining clarity and predictability.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Extending the Questionnaire
To add a new question:
- Assign a unique numeric id
- Add human-readable text to QUESTION_TEXT
- Map the id to a semantic field and normalized path in QUESTION_SEMANTIC_MAPPINGS
- Ensure the semantic field is handled in masterProfileFromAnswers if it contributes to Master Profile
- If the question belongs to a new section, add a category label in categoryLabels
- If it should be conditionally shown, update conditionalGroups and yesNoQuestionIds as needed

Modifying existing flows:
- Adjust RESUME_CATEGORY_ORDER to reorder sections per role
- Change JOB_SEARCH_CATEGORY_ORDER to adjust optional application flow
- Update roleQuestionnaires composition if introducing new role-specific sequences

Integrating custom business logic:
- Insert validation or transformation in App.tsx during answer updates
- Extend masterProfile normalization to incorporate derived fields
- Use resumeMapper to include custom sections in exported documents

**Section sources**
- [questionnaire.ts:51-212](file://artifacts/job-application-master-profile/src/questionnaire.ts#L51-L212)
- [questionnaire.ts:250-270](file://artifacts/job-application-master-profile/src/questionnaire.ts#L250-L270)
- [questionnaire.ts:286-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L286-L305)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
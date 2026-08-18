# Data Validation

<cite>
**Referenced Files in This Document**
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [questions.py](file://questions.py)
- [field.tsx](file://artifacts/job-application-master-profile/src/components/ui/field.tsx)
- [error-boundary.tsx](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx)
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

## Introduction
This document explains the data validation system that ensures integrity and consistency across the job application master profile questionnaire. It covers how field types are detected from question text, case sensitivity rules, long-answer detection for rendering, yes/no identification, conditional visibility logic based on previous answers, normalization and sanitization during submission, and error handling strategies. It also provides guidance for extending field types and debugging validation issues.

## Project Structure
The validation system spans three primary layers:
- Questionnaire definition and categorization
- UI-driven input behavior and conditional visibility
- Normalization into a stable Master Profile model used by downstream consumers (resume builder, exports)

```mermaid
graph TB
A["questionnaire.ts<br/>Question definitions & categories"] --> B["App.tsx<br/>Field type detection, visibility, UI rendering"]
B --> C["masterProfile.ts<br/>Normalization to MasterProfile"]
C --> D["Resume builders / exports"]
```

**Diagram sources**
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [App.tsx:83-136](file://artifacts/job-application-master-profile/src/App.tsx#L83-L136)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

**Section sources**
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [App.tsx:83-136](file://artifacts/job-application-master-profile/src/App.tsx#L83-L136)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

## Core Components
- Field type detection: Determines whether an input should be treated as text, email, URL, date, or number based on keywords in the question text.
- Long answer detection: Chooses textarea vs single-line input based on expected answer length and semantic cues.
- Case sensitivity: Applies stricter casing for identifiers such as URLs, emails, file paths, passwords, and phone references.
- Yes/No questions: Identifies binary questions that drive conditional branching.
- Conditional visibility: Shows follow-up questions only when a parent yes/no question is answered “YES”.
- Normalization and sanitization: Converts raw answers into a normalized map and then into a typed Master Profile structure with list splitting and trimming.
- Error handling: Uses React error boundaries and safe storage operations; no explicit per-field validation errors are shown in the UI.

**Section sources**
- [App.tsx:83-136](file://artifacts/job-application-master-profile/src/App.tsx#L83-L136)
- [App.tsx:170-258](file://artifacts/job-application-master-profile/src/App.tsx#L170-L258)
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

## Architecture Overview
The flow begins with user input in the UI, which determines the appropriate input widget and validates at the browser level (e.g., HTML5 constraints). Answers are stored locally and later normalized into a canonical Master Profile. Downstream components consume this normalized model.

```mermaid
sequenceDiagram
participant U as "User"
participant Q as "QuestionCard (App.tsx)"
participant V as "Visibility Rules (App.tsx)"
participant S as "Local Storage"
participant N as "normalizeAnswerMap (masterProfile.ts)"
participant M as "masterProfileFromAnswers (masterProfile.ts)"
U->>Q : Type answer or select YES/NO
Q->>V : visibleForQuestion(id, answers)
V-->>Q : Show/hide follow-ups
Q->>S : Persist answers
U->>M : Trigger resume/export
M->>N : Normalize raw answers
N-->>M : AnswerMap<number,string>
M-->>U : MasterProfile for consumers
```

**Diagram sources**
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [App.tsx:542-610](file://artifacts/job-application-master-profile/src/App.tsx#L542-L610)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

## Detailed Component Analysis

### Field Type Detection Logic
Field type is inferred from the question text using keyword matching:
- Email: matches “email”
- URL: matches “url”, “website”, “linkedin”, “github”, “doi”
- Date: matches “date”, “when was”, “when did”, “when does”
- Number: matches “how many”, “how large”, “what percentage”, “salary”, “compensation”, “gpa”, “score”, “years of”, “percentage of travel”
- Default: text

This logic drives the HTML input type attribute and influences browser-native validation behaviors.

```mermaid
flowchart TD
Start(["Input question text"]) --> CheckEmail{"Contains 'email'?"}
CheckEmail --> |Yes| TypeEmail["Type = email"]
CheckEmail --> |No| CheckURL{"Contains 'url'|'website'|'linkedin'|'github'|'doi'?"}
CheckURL --> |Yes| TypeURL["Type = url"]
CheckURL --> |No| CheckDate{"Contains 'date'|'when ...'?"}
CheckDate --> |Yes| TypeDate["Type = date"]
CheckDate --> |No| CheckNumber{"Contains numeric indicators?"}
CheckNumber --> |Yes| TypeNumber["Type = number"]
CheckNumber --> |No| TypeText["Type = text"]
```

**Diagram sources**
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)

**Section sources**
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)

### Case Sensitivity Rules
Case-sensitive inputs are applied when the question implies identifiers or values where casing matters:
- Keywords include “email”, “url”, “website”, “linkedin”, “github”, “doi”, “file”, “path”, “password”, “identifier”, “number”, “candidate id”, and “reference” combined with “phone”.

These fields render with a distinct class to indicate strict casing expectations.

**Section sources**
- [App.tsx:114-131](file://artifacts/job-application-master-profile/src/App.tsx#L114-L131)

### Long Answer Detection (Textarea vs Input)
Long answers are detected by:
- Question text length exceeding a threshold
- Presence of semantic cues like “responsibilit”, “achievement”, “project”, “skill”, “experience”, “information”, “example”, “goal”, “qualification”, “coursework”, “topic”, “purpose”, “outcome”, “result”, “challenge”, “evidence”, “summary”, “objective”, “answer”, “work samples”, “case stud”, “additional”, “professional work”, “interests”

When true, a textarea is rendered; otherwise, a single-line input is used.

**Section sources**
- [App.tsx:106-112](file://artifacts/job-application-master-profile/src/App.tsx#L106-L112)

### Yes/No Question Identification
Yes/No questions are identified by a predefined set of question IDs. These render as toggle buttons and can trigger conditional sections.

**Section sources**
- [App.tsx:56-85](file://artifacts/job-application-master-profile/src/App.tsx#L56-L85)

### Conditional Visibility Logic
Conditional groups define parent-child relationships. A child question is visible only if its parent yes/no question has been answered “YES”. The visibility function checks the current answers against these groups.

```mermaid
flowchart TD
A["Parent question answered?"] --> |YES| ShowChildren["Show child questions"]
A --> |NO| HideChildren["Hide child questions"]
```

**Diagram sources**
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)

**Section sources**
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [questions.py:353-371](file://questions.py#L353-L371)

### Validation Rules Applied During Submission
- Browser-level validation: HTML5 input types provide built-in validation hints (e.g., email format, date picker). No custom validation messages are enforced in the UI.
- Requiredness: The questionnaire marks some questions as required in the CSV generator; however, the runtime UI treats all fields as optional unless explicitly gated by conditional logic.
- Sanitization:
  - Trimming: When reading answers via helper functions, values are trimmed before use.
  - List parsing: Multi-value fields are split by newlines, bullets, or semicolons and trimmed to produce clean lists.
  - Normalization: Raw answers are coerced to strings and keyed by numeric question IDs to ensure compatibility with local storage and exports.

```mermaid
flowchart TD
Raw["Raw answers"] --> Trim["Trim whitespace"]
Trim --> Split["Split multi-values"]
Split --> Clean["Filter empty items"]
Clean --> Map["Normalize to AnswerMap"]
Map --> Profile["Build MasterProfile"]
```

**Diagram sources**
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

**Section sources**
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

### Error Handling for Invalid Data
- UI-level: No explicit per-field validation errors are displayed; invalid formats rely on browser defaults for supported input types.
- Storage safety: Local storage writes are wrapped in try/catch to handle quota or permission errors gracefully.
- Global errors: An error boundary catches unhandled component errors and shows a friendly fallback in development and production.

**Section sources**
- [App.tsx:542-610](file://artifacts/job-application-master-profile/src/App.tsx#L542-L610)
- [error-boundary.tsx:38-83](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L38-L83)

## Dependency Analysis
- App.tsx depends on questionnaire.ts for question definitions and category ordering.
- App.tsx uses masterProfile.ts to normalize answers and build the final profile.
- questions.py mirrors the same conditional groups and mappings to generate the CSV source of truth.

```mermaid
graph LR
Q["questionnaire.ts"] --> A["App.tsx"]
A --> M["masterProfile.ts"]
P["questions.py"] --> A
```

**Diagram sources**
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [App.tsx:17-25](file://artifacts/job-application-master-profile/src/App.tsx#L17-L25)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:353-371](file://questions.py#L353-L371)

**Section sources**
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [App.tsx:17-25](file://artifacts/job-application-master-profile/src/App.tsx#L17-L25)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:353-371](file://questions.py#L353-L371)

## Performance Considerations
- Field type and visibility checks are lightweight string operations over question text and small arrays; they run per render but are negligible for typical questionnaire sizes.
- Normalization iterates over answers once and performs simple splits and filters; complexity is linear in the number of answers.
- Avoid adding heavy regex patterns to hot paths; current regexes are limited to long-answer detection and remain efficient.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and techniques:
- Wrong field type detected:
  - Verify the question text contains expected keywords (e.g., “email”, “url”, “date”, numeric phrases). Adjust wording to match detection rules.
  - Reference: [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- Unexpected case sensitivity:
  - If a field should preserve casing, ensure the question includes one of the sensitive keywords (e.g., “url”, “file”, “path”).
  - Reference: [App.tsx:114-131](file://artifacts/job-application-master-profile/src/App.tsx#L114-L131)
- Follow-up questions not showing:
  - Confirm the parent yes/no question ID is included in the conditional groups and that the answer equals “YES”.
  - Reference: [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54), [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136), [questions.py:353-371](file://questions.py#L353-L371)
- Data not appearing in resume/export:
  - Ensure answers are present and non-empty after trimming; check normalization and list splitting behavior.
  - Reference: [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399), [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- Errors during save:
  - Local storage failures are caught; check browser storage settings and quotas.
  - Reference: [App.tsx:542-610](file://artifacts/job-application-master-profile/src/App.tsx#L542-L610)
- UI crashes:
  - Use the error boundary to catch and display recoverable errors; inspect dev logs for stack traces.
  - Reference: [error-boundary.tsx:38-83](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L38-L83)

**Section sources**
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- [App.tsx:114-131](file://artifacts/job-application-master-profile/src/App.tsx#L114-L131)
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
- [App.tsx:133-136](file://artifacts/job-application-master-profile/src/App.tsx#L133-L136)
- [questions.py:353-371](file://questions.py#L353-L371)
- [masterProfile.ts:385-399](file://artifacts/job-application-master-profile/src/masterProfile.ts#L385-L399)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)
- [App.tsx:542-610](file://artifacts/job-application-master-profile/src/App.tsx#L542-L610)
- [error-boundary.tsx:38-83](file://artifacts/job-application-master-profile/src/components/error-boundary.tsx#L38-L83)

## Conclusion
The validation system combines lightweight, text-based heuristics for field typing and rendering with robust normalization to a stable Master Profile. Conditional visibility driven by yes/no questions enables dynamic flows without complex state management. While there is no explicit per-field validation messaging, browser-native controls and careful normalization ensure consistent, usable data. Extending field types involves updating keyword detection and optionally adjusting case sensitivity and long-answer heuristics.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Adding a New Field Type
Steps to extend field type detection:
- Identify the semantic cue(s) in question text that should map to the new type.
- Update the field type detection function to include the new keywords.
- If the new type requires special handling (e.g., case sensitivity), update the case sensitivity function accordingly.
- Validate behavior by testing representative questions and checking UI rendering and normalization outcomes.

Reference locations:
- Field type detection: [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- Case sensitivity: [App.tsx:114-131](file://artifacts/job-application-master-profile/src/App.tsx#L114-L131)
- Long answer detection: [App.tsx:106-112](file://artifacts/job-application-master-profile/src/App.tsx#L106-L112)

**Section sources**
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)
- [App.tsx:106-112](file://artifacts/job-application-master-profile/src/App.tsx#L106-L112)
- [App.tsx:114-131](file://artifacts/job-application-master-profile/src/App.tsx#L114-L131)

### Example Validation Patterns
- Email pattern: Any question containing “email” will render as an email input, leveraging browser validation.
- URL pattern: Questions mentioning “url”, “website”, “linkedin”, “github”, or “doi” become URL inputs.
- Date pattern: Questions asking “when …” or containing “date” become date inputs.
- Number pattern: Questions about counts, percentages, salaries, GPA, scores, or years become number inputs.
- Text default: All other questions render as text inputs.

References:
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)

**Section sources**
- [App.tsx:87-104](file://artifacts/job-application-master-profile/src/App.tsx#L87-L104)

### Rendering Behavior Summary
- Yes/No: Toggle buttons with conditional notes; NO advances automatically.
- Long answer: Textarea for extended responses.
- Short answer: Single-line input with type derived from field detection.
- Case-sensitive styling: Distinct class for fields requiring exact casing.

References:
- [App.tsx:170-258](file://artifacts/job-application-master-profile/src/App.tsx#L170-L258)

**Section sources**
- [App.tsx:170-258](file://artifacts/job-application-master-profile/src/App.tsx#L170-L258)

### Conditional Groups Source of Truth
The Python script mirrors the frontend conditional groups to generate the CSV used by the app. Keep both synchronized when modifying branching logic.

References:
- [questions.py:353-371](file://questions.py#L353-L371)
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)

**Section sources**
- [questions.py:353-371](file://questions.py#L353-L371)
- [App.tsx:41-54](file://artifacts/job-application-master-profile/src/App.tsx#L41-L54)
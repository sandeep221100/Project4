# External Data Sources and Scripts

<cite>
**Referenced Files in This Document**
- [questionnaire.csv](file://questionnaire.csv)
- [questions.py](file://questions.py)
- [post-merge.sh](file://scripts/post-merge.sh)
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
- [replit.md](file://replit.md)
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
This document explains the external data sources and automation scripts that power the questionnaire system. It covers:
- The CSV-based question data source format and rules
- The Python script that generates the CSV from a canonical definition
- How the application consumes this data to render questions and mappings
- The post-merge automation workflow
- Maintenance procedures for updating question texts and regenerating artifacts
- Troubleshooting guidance for common synchronization and execution issues

## Project Structure
The questionnaire system spans three layers:
- Authoring layer (Python): defines questions, types, mappings, and conditional logic; outputs a CSV artifact
- Data artifact (CSV): the single source of truth for question text, metadata, and ordering
- Consumption layer (TypeScript/React): reads semantic mappings and renders role-specific question flows

```mermaid
graph TB
A["questions.py<br/>Defines questions, types, mappings"] --> B["questionnaire.csv<br/>Generated CSV artifact"]
B --> C["questionnaire.ts<br/>Loads mappings and builds UI categories"]
C --> D["masterProfile.ts<br/>Maps answers to normalized profile fields"]
E["post-merge.sh<br/>Post-merge automation"] --> F["pnpm install<br/>pnpm --filter db push"]
```

**Diagram sources**
- [questions.py:1-481](file://questions.py#L1-L481)
- [questionnaire.csv:1-546](file://questionnaire.csv#L1-L546)
- [questionnaire.ts:1-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L306)
- [masterProfile.ts:1-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L733)
- [post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)

**Section sources**
- [replit.md:5-12](file://replit.md#L5-L12)

## Core Components
- CSV data source: questionnaire.csv contains one row per question per role category with columns defining display order, validation, options, and resume field mapping.
- Generator script: questions.py is the canonical authoring file for question content and metadata; it writes questionnaire.csv.
- TypeScript consumers: questionnaire.ts uses semantic mappings to build UI categories and exposes role-specific ordering; masterProfile.ts maps answers to normalized profile structures.

Key responsibilities:
- Maintain consistency between questions.py and questionnaire.ts by mirroring changes across both files as indicated in comments.
- Regenerate questionnaire.csv whenever question definitions change.
- Keep semantic mappings aligned between the generator and the TypeScript runtime.

**Section sources**
- [questions.py:1-18](file://questions.py#L1-L18)
- [questionnaire.ts:10-13](file://artifacts/job-application-master-profile/src/questionnaire.ts#L10-L13)
- [masterProfile.ts:1-7](file://artifacts/job-application-master-profile/src/masterProfile.ts#L1-L7)

## Architecture Overview
The system follows a clear separation of concerns:
- Authoring: questions.py defines all questions, types, required flags, options, conditional branching, section labels, and role-based ordering.
- Artifact: questionnaire.csv is generated from questions.py and serves as the stable data contract consumed by the app.
- Runtime: questionnaire.ts reads semantic mappings and constructs role-aware question categories; masterProfile.ts normalizes user answers into a typed MasterProfile.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Gen as "questions.py"
participant CSV as "questionnaire.csv"
participant App as "questionnaire.ts"
participant Map as "masterProfile.ts"
Dev->>Gen : Edit question definitions
Gen->>CSV : Write rows with metadata
App->>Map : Import QUESTION_SEMANTIC_MAPPINGS
App->>App : Build categories and role order
Dev->>App : Update TypeScript constants if needed
Note over App,Map : Changes must stay in sync with CSV and mappings
```

**Diagram sources**
- [questions.py:433-476](file://questions.py#L433-L476)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)

## Detailed Component Analysis

### CSV Data Source: questionnaire.csv
Purpose:
- Encodes every question’s display text, type, validation, options, conditional visibility, and mapping to resume fields.
- Organizes questions by role category and section order to drive the UI flow.

Columns and semantics:
- category: Role category slug used to group questions (e.g., students-interns).
- section_order: Numeric position within the overall flow for the category.
- section: Human-readable section label (e.g., Contact details).
- question_id: Unique identifier combining category slug and numeric id (e.g., students-interns_1).
- question: Display text shown to users.
- question_type: Input type such as text, email, date, yesno, textarea, dropdown, multiselect.
- required: TRUE or FALSE indicating mandatory input.
- options: Comma-separated allowed values for dropdown/multiselect.
- conditional_on: Parent question_id that gates visibility when answered YES.
- condition_value: Value required to show child questions (typically YES).
- help_text: Guidance text displayed alongside the question.
- resume_field: Target field path in the normalized profile schema.
- order: Global running order across sections for the category.

Data validation rules:
- Required fields are enforced via the required column; optional fields can be left blank.
- Options restrict valid inputs for dropdown and multiselect types.
- Conditional groups enforce branching behavior based on parent responses.

Versioning considerations:
- Question IDs are stable and must not be renumbered because downstream systems rely on them.
- When adding new questions, append new ids and ensure mappings exist in both the generator and TypeScript runtime.
- Section labels and role orders should be updated consistently in both the generator and TypeScript to keep UI and data aligned.

**Section sources**
- [questions.py:433-476](file://questions.py#L433-L476)
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)

### Generator Script: questions.py
Functionality:
- Defines MAPPING: tuples linking question ids to semantic fields and resume-engine fields.
- Defines QUESTIONS: plain-language question text, input type, help text, options, and required flag.
- Defines CONDITIONAL_GROUPS and CHILD_TO_PARENT: controls branching logic for Yes/No questions.
- Defines SECTION_LABELS, ROLE_ORDER, ROLE_SLUGS, JOB_SEARCH_ORDER: organizes sections and role-specific flows.
- build_rows(): produces rows with category, section ordering, question metadata, and resume field mapping.
- main(): writes questionnaire.csv with UTF-8 BOM encoding and prints summary counts.

Processing logic:
- Iterates through role categories and their ordered sections.
- For each question in a section, computes running order and attaches conditional metadata.
- Normalizes question_type, ensuring yesno is preserved even if ftype is yesno.
- Writes CSV with deterministic fieldnames and consistent ordering.

Optimization opportunities:
- Centralize section labels and role orders to reduce duplication.
- Add automated tests to validate CSV schema and completeness of mappings.

Error handling:
- Uses strict mode via set -e in post-merge script; Python script relies on correct definitions to avoid missing keys.

**Section sources**
- [questions.py:22-187](file://questions.py#L22-L187)
- [questions.py:189-351](file://questions.py#L189-L351)
- [questions.py:353-430](file://questions.py#L353-L430)
- [questions.py:433-476](file://questions.py#L433-L476)

### TypeScript Consumers: questionnaire.ts and masterProfile.ts
questionnaire.ts:
- Imports semantic mappings and builds a list of QuestionnaireQuestion objects with id, category, and question text.
- Exposes RESUME_CATEGORY_ORDER and JOB_SEARCH_CATEGORY_ORDER to define role-specific flows and optional job-search sections.
- Provides utilities to compute categoriesForRole and resumeCategoryCount for UI gating.

masterProfile.ts:
- Defines the canonical mapping registry (QUESTION_SEMANTIC_MAPPINGS) connecting question ids to semantic fields and normalized profile paths.
- Provides normalization functions to convert raw answers into a typed MasterProfile structure.
- Enforces answer aggregation and list parsing for multi-value fields.

Integration points:
- questionnaire.ts depends on masterProfile.ts for semantic mappings.
- Both files must remain synchronized with changes in questions.py and questionnaire.csv.

**Section sources**
- [questionnaire.ts:1-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L37)
- [questionnaire.ts:214-306](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L306)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [masterProfile.ts:590-733](file://artifacts/job-application-master-profile/src/masterProfile.ts#L590-L733)

### Post-Merge Automation: scripts/post-merge.sh
Workflow:
- Runs after merge to ensure dependencies are installed and database schema is pushed.
- Uses pnpm with frozen lockfile to guarantee reproducible installs.
- Executes database migration push for development environments.

Usage:
- Integrate with CI/CD or local hooks to automate environment setup and DB updates.

**Section sources**
- [post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)
- [replit.md:5-12](file://replit.md#L5-L12)

## Dependency Analysis
Relationships:
- questions.py generates questionnaire.csv, which documents the authoritative question set and metadata.
- questionnaire.ts imports semantic mappings from masterProfile.ts and constructs UI categories and role flows.
- masterProfile.ts provides the normalized profile schema and mapping registry used by the rest of the application.

Potential coupling risks:
- If question ids change, downstream consumers may break due to hardcoded references.
- Misalignment between CSV and TypeScript constants can cause UI inconsistencies.

Mitigations:
- Keep question ids stable and never renumber.
- Mirror changes across questions.py and questionnaire.ts as documented in comments.
- Use the post-merge script to ensure environment consistency before deployment.

```mermaid
graph LR
QP["questions.py"] --> QC["questionnaire.csv"]
QT["questionnaire.ts"] --> MP["masterProfile.ts"]
QC -.consumed by.-> QT
QT -.imports mappings.-> MP
```

**Diagram sources**
- [questions.py:433-476](file://questions.py#L433-L476)
- [questionnaire.ts:1-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L1-L37)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)

**Section sources**
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)

## Performance Considerations
- CSV generation is lightweight and runs once during authoring; performance is not a concern at runtime.
- TypeScript consumers build categories and mappings at module load time; caching occurs naturally via module resolution.
- Avoid excessive recomputation by keeping mappings static and derived once per process.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Synchronization mismatch between questions.py and questionnaire.ts:
  - Ensure any change to question ids, semantic fields, or mappings is mirrored in both files as noted in comments.
  - Validate that question_id values in CSV match expected patterns (category_slug_questionId).
- Conditional branching not working:
  - Verify CONDITIONAL_GROUPS and CHILD_TO_PARENT in questions.py align with UI constants in App.tsx referenced by comments.
  - Check that conditional_on and condition_value columns in CSV reflect intended parent-child relationships.
- Required fields not enforced:
  - Confirm required column is TRUE/FALSE correctly and that UI respects this flag.
- Options not applied:
  - Ensure options column lists valid comma-separated values for dropdown/multiselect types.
- Environment setup failures after merge:
  - Run post-merge script to install dependencies and push DB schema changes.
  - Ensure DATABASE_URL is configured for development.

Verification steps:
- Regenerate questionnaire.csv using questions.py and compare diffs to confirm expected changes.
- Typecheck and build the project to catch mismatches early.
- Inspect generated categories in the UI to validate role-specific ordering and conditional visibility.

**Section sources**
- [questions.py:353-371](file://questions.py#L353-L371)
- [post-merge.sh:1-5](file://scripts/post-merge.sh#L1-L5)
- [replit.md:5-12](file://replit.md#L5-L12)

## Conclusion
The questionnaire system relies on a clear separation between authoring, artifact generation, and runtime consumption. The Python script centralizes question definitions and metadata, producing a stable CSV artifact. The TypeScript layer consumes semantic mappings to render role-aware flows and normalize answers into a typed profile. Maintaining alignment across these layers—especially question ids and mappings—is essential for reliable operation. Use the post-merge automation to keep environments consistent and follow the maintenance procedures outlined above to update question texts and regenerate artifacts safely.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Maintenance Procedures
- Updating question texts:
  - Edit QUESTIONS in questions.py to change display text, help text, or options.
  - Regenerate questionnaire.csv by running the Python script.
  - Mirror necessary changes in questionnaire.ts if question ids or mappings are affected.
- Adding new questions:
  - Append new entries to MAPPING and QUESTIONS in questions.py.
  - Update CONDITIONAL_GROUPS if branching is required.
  - Regenerate CSV and update TypeScript constants accordingly.
- Regenerating code artifacts:
  - Run the Python script to produce questionnaire.csv.
  - Execute post-merge script to install dependencies and push DB schema changes.
  - Typecheck and build the project to validate changes.

[No sources needed since this section provides procedural guidance]
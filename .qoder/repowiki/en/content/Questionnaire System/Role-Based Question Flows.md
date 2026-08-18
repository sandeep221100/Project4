# Role-Based Question Flows

<cite>
**Referenced Files in This Document**
- [questionnaire.ts](file://artifacts/job-application-master-profile/src/questionnaire.ts)
- [RoleSelect.tsx](file://artifacts/job-application-master-profile/src/RoleSelect.tsx)
- [App.tsx](file://artifacts/job-application-master-profile/src/App.tsx)
- [masterProfile.ts](file://artifacts/job-application-master-profile/src/masterProfile.ts)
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
This document explains the role-based questionnaire flow that adapts the interview process to five user roles: students-interns, freshers-entry-level, experienced-professionals, career-switchers-returners, and freelance-contract. It focuses on how category order is determined per role, how optional job-search questions are appended, and how the system integrates with the RoleSelect component. It also provides guidance for adding new roles, customizing category sequences, implementing conditional logic, and testing different user journeys.

## Project Structure
The role-based flow is implemented primarily in a small set of files:
- Role selection UI and role definitions live in RoleSelect.tsx.
- The questionnaire data, role-specific ordering, and helper functions live in questionnaire.ts.
- App.tsx orchestrates navigation, conditional visibility, and the “resume complete” checkpoint before optional job-search questions.
- masterProfile.ts defines the normalized profile schema and mappings from questionnaire answers to semantic fields.
- questions.py and questionnaire.csv provide a human-editable source and generated CSV used by tooling; they mirror the TypeScript configuration.

```mermaid
graph TB
A["RoleSelect.tsx"] --> B["App.tsx"]
B --> C["questionnaire.ts"]
C --> D["masterProfile.ts"]
E["questions.py"] --> F["questionnaire.csv"]
C -.uses mapping.-> D
```

**Diagram sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [App.tsx:14-25](file://artifacts/job-application-master-profile/src/App.tsx#L14-L25)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:22-187](file://questions.py#L22-L187)

**Section sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [App.tsx:14-25](file://artifacts/job-application-master-profile/src/App.tsx#L14-L25)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:22-187](file://questions.py#L22-L187)

## Core Components
- Role options and labels: RoleSelect.tsx defines the five roles and their display metadata.
- Questionnaire data: questionnaire.ts builds the question list, groups them by category, and defines role-specific resume section orders plus shared job-search section order.
- Flow orchestration: App.tsx uses categoriesForRole and resumeCategoryCount to drive navigation and show the “resume complete” checkpoint at the right time.
- Data normalization: masterProfile.ts maps answers into a normalized profile structure used downstream (e.g., resume generation).

Key responsibilities:
- RESUME_CATEGORY_ORDER: Defines the priority sequence of resume sections for each role.
- JOB_SEARCH_CATEGORY_ORDER: Defines the fixed order of optional job-search/application questions shown after the resume is complete.
- categoriesForRole(roleId): Returns the ordered categories for a given role or the default category list if no role is selected.
- resumeCategoryCount(roleId): Returns how many initial categories belong to the resume portion (before optional job-search), used to gate the checkpoint.

**Section sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [questionnaire.ts:247-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L297)
- [App.tsx:524-531](file://artifacts/job-application-master-profile/src/App.tsx#L524-L531)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)

## Architecture Overview
The application follows a clear separation between UI, data, and flow control:
- RoleSelect.tsx exposes role choices and returns a roleId when selected.
- App.tsx stores the selected role and computes the active category list via categoriesForRole(selectedRole).
- App.tsx uses resumeCategoryCount(selectedRole) to determine where to pause and ask whether to continue into optional job-search questions.
- questionnaire.ts centralizes all category ordering and question grouping logic.
- masterProfile.ts normalizes answers into a stable profile shape for export and resume generation.

```mermaid
sequenceDiagram
participant User as "User"
participant RoleSelect as "RoleSelect.tsx"
participant App as "App.tsx"
participant Q as "questionnaire.ts"
participant M as "masterProfile.ts"
User->>RoleSelect : Select a role
RoleSelect-->>App : onSelect(roleId)
App->>Q : categoriesForRole(roleId)
Q-->>App : Ordered categories (resume + optional job-search)
App->>Q : resumeCategoryCount(roleId)
Q-->>App : Number of resume-only categories
App->>App : Navigate through categories
Note over App,Q : At resume boundary, show "Resume complete" checkpoint
App->>M : masterProfileFromAnswers(answers)
M-->>App : Normalized profile
```

**Diagram sources**
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)
- [App.tsx:524-531](file://artifacts/job-application-master-profile/src/App.tsx#L524-L531)
- [questionnaire.ts:294-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L294-L305)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

## Detailed Component Analysis

### Role Selection Integration (RoleSelect.tsx)
- Exposes a typed RoleId union for the five supported roles.
- Provides roleOptions with id, title, description, tint, and icon.
- Renders selectable cards and calls onSelect(roleId) which App.tsx consumes to start the role-specific flow.

```mermaid
flowchart TD
Start(["Open Role Select"]) --> Render["Render role cards"]
Render --> Click{"User clicks role?"}
Click --> |Yes| Emit["onSelect(roleId)"]
Click --> |No| Wait["Wait for input"]
Emit --> End(["App receives roleId"])
```

**Diagram sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)

**Section sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)

### Questionnaire Data and Role-Specific Ordering (questionnaire.ts)
- Builds the full questionnaire list from semantic mappings and question text.
- Groups questions by category and maintains a Map of questionsBySection for efficient lookup.
- Defines RESUME_CATEGORY_ORDER per role, ensuring resume-relevant sections appear first and in an audience-appropriate order.
- Defines JOB_SEARCH_CATEGORY_ORDER as a fixed sequence appended after resume content.
- Exposes categoriesForRole(roleId) to return the ordered categories for a role, falling back to default categories if no role is selected.
- Exposes resumeCategoryCount(roleId) to compute how many categories belong to the resume portion, used to trigger the “resume complete” checkpoint.

```mermaid
flowchart TD
A["QUESTION_SEMANTIC_MAPPINGS"] --> B["Build questionnaire list"]
B --> C["Group by category<br/>categories"]
B --> D["Map questionId -> section<br/>questionSection"]
D --> E["Group by section<br/>questionsBySection"]
E --> F["categoriesForSections(sections)"]
F --> G["roleQuestionnaires[roleId]"]
H["RESUME_CATEGORY_ORDER"] --> G
I["JOB_SEARCH_CATEGORY_ORDER"] --> G
G --> J["categoriesForRole(roleId)"]
H --> K["resumeCategoryCount(roleId)"]
```

**Diagram sources**
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)

**Section sources**
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)

### Flow Orchestration and Checkpoint (App.tsx)
- Loads draft state including selectedRole and jobSearchOptIn.
- Computes categories via categoriesForRole(selectedRole) and resumeCount via resumeCategoryCount(selectedRole).
- Detects the resume boundary using isJobSearchGateBoundary and shows JobSearchGate when appropriate.
- Uses visibleForQuestion to hide/show conditional questions based on Yes/No branching.
- Persists answers and progress to localStorage.

```mermaid
sequenceDiagram
participant App as "App.tsx"
participant Q as "questionnaire.ts"
participant UI as "UI"
App->>Q : categoriesForRole(selectedRole)
Q-->>App : categories
App->>Q : resumeCategoryCount(selectedRole)
Q-->>App : resumeCount
loop Iterate categories
App->>UI : Render current category
UI-->>App : Advance to next
App->>App : Check isJobSearchGateBoundary
alt Resume boundary reached
App->>UI : Show JobSearchGate
else Not boundary
App->>UI : Move to next category
end
end
```

**Diagram sources**
- [App.tsx:524-589](file://artifacts/job-application-master-profile/src/App.tsx#L524-L589)
- [questionnaire.ts:294-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L294-L305)

**Section sources**
- [App.tsx:524-589](file://artifacts/job-application-master-profile/src/App.tsx#L524-L589)

### Data Normalization (masterProfile.ts)
- Maps questionnaire answers to a normalized MasterProfile structure.
- Provides masterProfileFromAnswers to build the final profile used by resume generation and exports.
- Ensures compatibility with existing answer storage by keeping raw answers keyed by question id.

```mermaid
classDiagram
class MasterProfile {
+contact
+professionalIdentity
+summary
+experience[]
+education[]
+skills
+certifications[]
+projects[]
+achievements[]
+publications[]
+leadershipVolunteering[]
+languages[]
+additionalProfessionalInformation
+nonResume
}
class masterProfileFromAnswers {
+normalizeAnswerMap(input)
+masterProfileFromAnswers(answers)
}
masterProfileFromAnswers --> MasterProfile : "produces"
```

**Diagram sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

**Section sources**
- [masterProfile.ts:349-383](file://artifacts/job-application-master-profile/src/masterProfile.ts#L349-L383)
- [masterProfile.ts:600-732](file://artifacts/job-application-master-profile/src/masterProfile.ts#L600-L732)

## Dependency Analysis
- RoleSelect.tsx depends on lucide icons and styles; it emits a roleId to App.tsx.
- App.tsx imports categoriesForRole and resumeCategoryCount from questionnaire.ts and displays roleLabel from RoleSelect.tsx.
- questionnaire.ts depends on masterProfile.ts for QUESTION_SEMANTIC_MAPPINGS to map questions to semantic fields.
- questions.py mirrors the same mappings and role orders to generate questionnaire.csv.

```mermaid
graph LR
RoleSelect["RoleSelect.tsx"] --> App["App.tsx"]
App --> Questionnaire["questionnaire.ts"]
Questionnaire --> MasterProfile["masterProfile.ts"]
QuestionsPy["questions.py"] --> CSV["questionnaire.csv"]
Questionnaire -.uses mapping.-> MasterProfile
```

**Diagram sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [App.tsx:14-25](file://artifacts/job-application-master-profile/src/App.tsx#L14-L25)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:22-187](file://questions.py#L22-L187)

**Section sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [App.tsx:14-25](file://artifacts/job-application-master-profile/src/App.tsx#L14-L25)
- [questionnaire.ts:214-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L214-L297)
- [masterProfile.ts:31-192](file://artifacts/job-application-master-profile/src/masterProfile.ts#L31-L192)
- [questions.py:22-187](file://questions.py#L22-L187)

## Performance Considerations
- Category computation is memoized in App.tsx using useMemo to avoid recomputation on re-renders.
- Grouping and lookups in questionnaire.ts use Maps for O(1) access by section and category.
- Conditional visibility filtering runs over the full questionnaire list but remains lightweight due to small dataset size.
- LocalStorage persistence is throttled via setTimeout to reduce write frequency.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- No role selected: categoriesForRole falls back to default categories; ensure RoleSelect sets selectedRole before starting the flow.
- Unexpected checkpoint behavior: verify resumeCategoryCount matches the intended number of resume-only categories for the selected role.
- Conditional questions not appearing: confirm yes/no branching keys and parent-child relationships match those defined in App.tsx and mirrored in questions.py.
- Data mismatch between CSV and app: regenerate questionnaire.csv using questions.py to keep the CSV synchronized with TypeScript mappings.

**Section sources**
- [questionnaire.ts:294-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L294-L305)
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questions.py:353-371](file://questions.py#L353-L371)

## Conclusion
The role-based questionnaire system cleanly separates role selection, category ordering, and flow control. RESUME_CATEGORY_ORDER tailors resume section priority per role, while JOB_SEARCH_CATEGORY_ORDER standardizes optional job-search questions. categoriesForRole and resumeCategoryCount enable dynamic flows and precise checkpoint placement. Extending the system involves adding a new role to RoleSelect, updating RESUME_CATEGORY_ORDER, and ensuring consistency across questionnaire.ts and questions.py.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### How RESUME_CATEGORY_ORDER Determines Priority
- Each role has its own array of section keys defining the order in which resume-related categories appear.
- These arrays prioritize sections most relevant to the audience (e.g., education early for students, experience early for professionals).

**Section sources**
- [questionnaire.ts:247-256](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L256)

### How JOB_SEARCH_CATEGORY_ORDER Provides Optional Questions
- After completing resume categories, users are prompted to opt in to additional job-search/application questions.
- If opted in, these categories follow a fixed order defined in JOB_SEARCH_CATEGORY_ORDER.

**Section sources**
- [questionnaire.ts:258-270](file://artifacts/job-application-master-profile/src/questionnaire.ts#L258-L270)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)

### categoriesForRole Function
- Returns the ordered categories for a given roleId.
- Falls back to default categories if roleId is null/undefined or not recognized.

**Section sources**
- [questionnaire.ts:294-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L294-L297)

### resumeCategoryCount Logic
- Returns the number of categories belonging to the resume portion for a role.
- Used by App.tsx to place the “resume complete” checkpoint at the correct boundary.

**Section sources**
- [questionnaire.ts:299-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L299-L305)
- [App.tsx:524-531](file://artifacts/job-application-master-profile/src/App.tsx#L524-L531)

### Integration with RoleSelect Component
- RoleSelect exposes roleOptions and onSelect(roleId).
- App.tsx consumes the selected role to compute categories and resume count, then drives the flow accordingly.

**Section sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [RoleSelect.tsx:75-150](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L75-L150)
- [App.tsx:665-686](file://artifacts/job-application-master-profile/src/App.tsx#L665-L686)

### Adding a New Role Type
Steps to add a new role:
1. Extend the RoleId type in RoleSelect.tsx with the new role id.
2. Add a new entry to roleOptions with id, title, description, tint, and icon.
3. In questionnaire.ts, add a new key to RESUME_CATEGORY_ORDER defining the resume section order for the new role.
4. Ensure JOB_SEARCH_CATEGORY_ORDER remains unchanged unless you intentionally want to alter job-search ordering globally.
5. Update questions.py ROLE_ORDER and ROLE_SLUGS to reflect the new role, then regenerate questionnaire.csv.
6. Test the flow by selecting the new role and verifying category order and checkpoint behavior.

**Section sources**
- [RoleSelect.tsx:6-61](file://artifacts/job-application-master-profile/src/RoleSelect.tsx#L6-L61)
- [questionnaire.ts:247-297](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L297)
- [questions.py:404-430](file://questions.py#L404-L430)

### Customizing Category Sequences
- Modify RESUME_CATEGORY_ORDER entries to reorder resume sections per role.
- To change job-search ordering globally, update JOB_SEARCH_CATEGORY_ORDER.
- Keep category names consistent with categoryLabels to ensure proper display titles.

**Section sources**
- [questionnaire.ts:14-37](file://artifacts/job-application-master-profile/src/questionnaire.ts#L14-L37)
- [questionnaire.ts:247-270](file://artifacts/job-application-master-profile/src/questionnaire.ts#L247-L270)

### Implementing Role-Specific Conditional Logic
- Use the existing conditionalGroups in App.tsx to define parent-child question visibility.
- Mirror changes in questions.py CONDITIONAL_GROUPS to keep CSV generation consistent.
- For role-specific conditions, consider extending App.tsx to branch based on selectedRole when computing visible questions.

**Section sources**
- [App.tsx:41-59](file://artifacts/job-application-master-profile/src/App.tsx#L41-L59)
- [questions.py:353-371](file://questions.py#L353-L371)

### Creating Custom Role Flows and Testing User Journeys
- Create a new role as described above.
- Validate category order by navigating through the flow and checking that resume sections appear in the expected sequence.
- Confirm the “resume complete” checkpoint appears after resumeCategoryCount categories.
- Opt in to job-search questions and verify JOB_SEARCH_CATEGORY_ORDER is followed.
- Use the “All Pages” panel to jump to categories and verify conditional questions appear/disappear correctly.
- Export CSV and review answers to ensure mapping integrity.

**Section sources**
- [App.tsx:290-333](file://artifacts/job-application-master-profile/src/App.tsx#L290-L333)
- [App.tsx:571-589](file://artifacts/job-application-master-profile/src/App.tsx#L571-L589)
- [questionnaire.ts:294-305](file://artifacts/job-application-master-profile/src/questionnaire.ts#L294-L305)
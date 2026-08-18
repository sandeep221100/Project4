---
kind: business_term
name: Business Glossary
category: business_term
scope:
    - '**'
---

### Master Profile
- Definition：The single source-of-truth data model (`masterProfile.ts`) that aggregates all questionnaire answers into a structured profile used to generate resumes and job applications. It is created from the `AnswerMap` via `masterProfileFromAnswers` and persisted alongside answers in localStorage.
- Aliases：master profile、profile

### AnswerMap
- Definition：The internal key-value store `Record<number, string>` mapping each questionnaire question id to its answer string. Both manual entry and resume-import flows populate this same structure so the existing questionnaire and conditional logic work unchanged.
- Aliases：answers、answer map

### Job Search Gate
- Definition：A checkpoint shown after the user completes all resume categories but before entering the optional job-search/application questionnaire. The gate asks whether the user wants to opt in to additional questions about work authorization, availability, and job preferences; it is gated on `jobSearchOptIn === null` and the boundary between resume and application categories.
- Aliases：resume complete checkpoint、opt-in gate

### Conditional Groups
- Definition：Pairs of parent question ids and child question ids defined in `conditionalGroups`; when the parent is answered YES, the child questions become visible. Used to drive the show/hide behavior of follow-up fields (e.g., experience details, projects, certifications).
- Aliases：parent-child groups、yes-no gates

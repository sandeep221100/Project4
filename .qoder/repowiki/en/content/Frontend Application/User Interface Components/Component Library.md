# Component Library

<cite>
**Referenced Files in This Document**
- [button.tsx](file://artifacts/job-application-master-profile/src/components/ui/button.tsx)
- [dialog.tsx](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx)
- [alert-dialog.tsx](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx)
- [form.tsx](file://artifacts/job-application-master-profile/src/components/ui/form.tsx)
- [input.tsx](file://artifacts/job-application-master-profile/src/components/ui/input.tsx)
- [label.tsx](file://artifacts/job-application-master-profile/src/components/ui/label.tsx)
- [select.tsx](file://artifacts/job-application-master-profile/src/components/ui/select.tsx)
- [checkbox.tsx](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx)
- [radio-group.tsx](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx)
- [tabs.tsx](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx)
- [popover.tsx](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx)
- [card.tsx](file://artifacts/job-application-master-profile/src/components/ui/card.tsx)
- [utils.ts](file://artifacts/job-application-master-profile/src/lib/utils.ts)
- [theme.css](file://artifacts/job-application-master-profile/src/styles/theme.css)
- [components.json](file://artifacts/job-application-master-profile/components.json)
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
This document describes a reusable UI component library built on Radix UI primitives and styled with Tailwind CSS. It covers the available components, their prop interfaces, event handling patterns, styling options, accessibility features, composition approach, theme customization, responsive behavior, performance considerations, and browser compatibility guidance. The library emphasizes accessible, composable building blocks that can be combined to build complex forms and dialogs consistently across applications.

## Project Structure
The component library lives under src/components/ui and is configured via a shadcn-style configuration file. Utilities for class merging are centralized, and theming is defined in a dedicated CSS file.

```mermaid
graph TB
A["src/components/ui"] --> B["button.tsx"]
A --> C["dialog.tsx"]
A --> D["alert-dialog.tsx"]
A --> E["form.tsx"]
A --> F["input.tsx"]
A --> G["label.tsx"]
A --> H["select.tsx"]
A --> I["checkbox.tsx"]
A --> J["radio-group.tsx"]
A --> K["tabs.tsx"]
A --> L["popover.tsx"]
A --> M["card.tsx"]
N["src/lib/utils.ts"] --> A
O["src/styles/theme.css"] --> A
P["components.json"] --> A
```

**Diagram sources**
- [button.tsx:1-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L1-L65)
- [dialog.tsx:1-120](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L1-L120)
- [alert-dialog.tsx:1-139](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx#L1-L139)
- [form.tsx:1-179](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L1-L179)
- [input.tsx:1-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L1-L22)
- [label.tsx:1-26](file://artifacts/job-application-master-profile/src/components/ui/label.tsx#L1-L26)
- [select.tsx:1-159](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L1-L159)
- [checkbox.tsx:1-28](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx#L1-L28)
- [radio-group.tsx:1-42](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx#L1-L42)
- [tabs.tsx:1-53](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx#L1-L53)
- [popover.tsx:1-31](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx#L1-L31)
- [card.tsx:1-83](file://artifacts/job-application-master-profile/src/components/ui/card.tsx#L1-L83)
- [utils.ts:1-8](file://artifacts/job-application-master-profile/src/lib/utils.ts#L1-L8)
- [theme.css:1-80](file://artifacts/job-application-master-profile/src/styles/theme.css#L1-L80)
- [components.json:1-20](file://artifacts/job-application-master-profile/components.json#L1-L20)

**Section sources**
- [components.json:1-20](file://artifacts/job-application-master-profile/components.json#L1-L20)
- [utils.ts:1-8](file://artifacts/job-application-master-profile/src/lib/utils.ts#L1-L8)
- [theme.css:1-80](file://artifacts/job-application-master-profile/src/styles/theme.css#L1-L80)

## Core Components
This section summarizes each component’s purpose, key props, events, styling, and accessibility. For exact prop types and implementation details, refer to the linked source files.

- Button
  - Purpose: Primary interactive element with multiple visual variants and sizes.
  - Props: variant (default, destructive, outline, secondary, ghost, link), size (default, sm, lg, icon), asChild, plus standard button attributes.
  - Events: onClick and other native button events forwarded through.
  - Styling: Uses class-variance-authority variants; merges classes via utility function.
  - Accessibility: Focus-visible ring, disabled states, keyboard support via native button semantics.
  - Reference: [button.tsx:6-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L6-L65)

- Dialog
  - Purpose: Accessible modal dialog with overlay, header, footer, title, description, and close control.
  - Props: Standard Radix Dialog props; content supports overflow and animations.
  - Events: onOpenChange, onClose via Close primitive.
  - Styling: Overlay and content use Tailwind utilities; includes open/closed animations.
  - Accessibility: Trapped focus, escape-to-close, screen-reader friendly close label.
  - Reference: [dialog.tsx:6-119](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L6-L119)

- Alert Dialog
  - Purpose: Confirmation dialog using Dialog primitives with action and cancel buttons styled via Button variants.
  - Props: Standard Radix AlertDialog props; Header/Footer/Title/Description slots.
  - Events: Action and Cancel primitives forward events.
  - Styling: Reuses Button variants for consistent actions.
  - Accessibility: Same guarantees as Dialog; focus management and announcements handled by primitives.
  - Reference: [alert-dialog.tsx:6-139](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx#L6-L139)

- Form (react-hook-form integration)
  - Purpose: Composable form system providing context-driven labels, descriptions, messages, and validation state.
  - Props: FormProvider-based; Field uses ControllerProps from react-hook-form; Item wraps fields with generated IDs.
  - Events: Validation and submission handled by react-hook-form; error display via FormMessage.
  - Styling: Error states apply destructive color; description/message typography.
  - Accessibility: Associates labels and inputs via ids; aria-describedby and aria-invalid applied automatically.
  - Reference: [form.tsx:15-179](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L15-L179)

- Input
  - Purpose: Text input field with consistent sizing, borders, focus rings, and placeholder styles.
  - Props: All standard input attributes; ref forwarding.
  - Events: onChange, onBlur, etc., forwarded through.
  - Styling: Responsive text sizing, focus-visible ring, disabled opacity.
  - Accessibility: Supports all native input behaviors; pairs well with Label and FormLabel.
  - Reference: [input.tsx:4-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L4-L22)

- Label
  - Purpose: Accessible label for form controls with consistent typography and disabled state.
  - Props: Standard label attributes; className override supported.
  - Events: None beyond native label interactions.
  - Styling: Base typography and disabled state via cva.
  - Accessibility: htmlFor association recommended; works with FormControl.
  - Reference: [label.tsx:8-26](file://artifacts/job-application-master-profile/src/components/ui/label.tsx#L8-L26)

- Select
  - Purpose: Accessible select dropdown with trigger, content, items, separators, and scroll buttons.
  - Props: Group, Value, Trigger, Content, Label, Item, Separator, ScrollUp/DownButton.
  - Events: Selection changes via primitives; keyboard navigation supported.
  - Styling: Popper positioning, open/close animations, viewport sizing.
  - Accessibility: Full keyboard support, ARIA roles managed by primitives.
  - Reference: [select.tsx:8-159](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L8-L159)

- Checkbox
  - Purpose: Accessible checkbox with indicator and focus/disabled states.
  - Props: Root props from Radix Checkbox; className override.
  - Events: Checked change via primitives.
  - Styling: Checked state fills primary color; focus-visible ring.
  - Accessibility: Keyboard toggle, ARIA state management.
  - Reference: [checkbox.tsx:6-28](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx#L6-L28)

- Radio Group
  - Purpose: Accessible single-selection radio group with item indicators.
  - Props: Root and Item props from Radix RadioGroup.
  - Events: Selection change via primitives.
  - Styling: Grid layout, focus-visible ring, selected indicator.
  - Accessibility: Arrow key navigation, ARIA role/grouping.
  - Reference: [radio-group.tsx:6-42](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx#L6-L42)

- Tabs
  - Purpose: Tabbed interface with list, triggers, and content panels.
  - Props: List, Trigger, Content from Radix Tabs.
  - Events: Active tab changes via primitives.
  - Styling: Active state background and shadow; focus-visible rings.
  - Accessibility: Keyboard navigation between tabs, ARIA roles.
  - Reference: [tabs.tsx:5-53](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx#L5-L53)

- Popover
  - Purpose: Floating popover anchored to a trigger with portal rendering.
  - Props: Root, Trigger, Anchor, Content with align and sideOffset.
  - Events: Open/close via primitives.
  - Styling: Open/close animations, border, shadow, padding.
  - Accessibility: Focus management and ARIA handled by primitives.
  - Reference: [popover.tsx:5-31](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx#L5-L31)

- Card
  - Purpose: Container for grouping related content with header, title, description, content, and footer sections.
  - Props: Standard div attributes; semantic subcomponents for structure.
  - Events: None beyond native elements.
  - Styling: Border, background, shadow, spacing for header/content/footer.
  - Accessibility: Semantic structure aids assistive technologies.
  - Reference: [card.tsx:4-83](file://artifacts/job-application-master-profile/src/components/ui/card.tsx#L4-L83)

**Section sources**
- [button.tsx:6-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L6-L65)
- [dialog.tsx:6-119](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L6-L119)
- [alert-dialog.tsx:6-139](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx#L6-L139)
- [form.tsx:15-179](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L15-L179)
- [input.tsx:4-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L4-L22)
- [label.tsx:8-26](file://artifacts/job-application-master-profile/src/components/ui/label.tsx#L8-L26)
- [select.tsx:8-159](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L8-L159)
- [checkbox.tsx:6-28](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx#L6-L28)
- [radio-group.tsx:6-42](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx#L6-L42)
- [tabs.tsx:5-53](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx#L5-L53)
- [popover.tsx:5-31](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx#L5-L31)
- [card.tsx:4-83](file://artifacts/job-application-master-profile/src/components/ui/card.tsx#L4-L83)

## Architecture Overview
The library composes Radix UI primitives with Tailwind CSS utilities. Class merging ensures predictable style application, while CSS variables define the design tokens used throughout components.

```mermaid
graph LR
U["utils.ts<br/>class merge"] --> C1["button.tsx"]
U --> C2["dialog.tsx"]
U --> C3["alert-dialog.tsx"]
U --> C4["form.tsx"]
U --> C5["input.tsx"]
U --> C6["label.tsx"]
U --> C7["select.tsx"]
U --> C8["checkbox.tsx"]
U --> C9["radio-group.tsx"]
U --> C10["tabs.tsx"]
U --> C11["popover.tsx"]
U --> C12["card.tsx"]
T["theme.css<br/>design tokens"] --> C1
T --> C2
T --> C3
T --> C4
T --> C5
T --> C6
T --> C7
T --> C8
T --> C9
T --> C10
T --> C11
T --> C12
```

**Diagram sources**
- [utils.ts:1-8](file://artifacts/job-application-master-profile/src/lib/utils.ts#L1-L8)
- [theme.css:1-80](file://artifacts/job-application-master-profile/src/styles/theme.css#L1-L80)
- [button.tsx:1-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L1-L65)
- [dialog.tsx:1-120](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L1-L120)
- [alert-dialog.tsx:1-139](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx#L1-L139)
- [form.tsx:1-179](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L1-L179)
- [input.tsx:1-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L1-L22)
- [label.tsx:1-26](file://artifacts/job-application-master-profile/src/components/ui/label.tsx#L1-L26)
- [select.tsx:1-159](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L1-L159)
- [checkbox.tsx:1-28](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx#L1-L28)
- [radio-group.tsx:1-42](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx#L1-L42)
- [tabs.tsx:1-53](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx#L1-L53)
- [popover.tsx:1-31](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx#L1-L31)
- [card.tsx:1-83](file://artifacts/job-application-master-profile/src/components/ui/card.tsx#L1-L83)

## Detailed Component Analysis

### Button
- Composition: Uses Slot to optionally render as child element; applies variant and size classes via cva.
- Prop Interface: Extends native button attributes with variant, size, and asChild boolean.
- Event Handling: Forwards all native button events; onClick and others work as expected.
- Styling Options: Variants include default, destructive, outline, secondary, ghost, link; sizes include default, sm, lg, icon.
- Accessibility: Focus-visible ring, disabled pointer-events and opacity, keyboard interaction via native semantics.
- Usage Pattern: Combine with icons or text; use asChild to integrate with routing/link libraries.

```mermaid
flowchart TD
Start(["Render Button"]) --> ChooseComp{"asChild?"}
ChooseComp --> |Yes| UseSlot["Render Slot with merged classes"]
ChooseComp --> |No| UseButton["Render button with merged classes"]
UseSlot --> End(["Mount"])
UseButton --> End
```

**Diagram sources**
- [button.tsx:50-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L50-L65)

**Section sources**
- [button.tsx:6-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L6-L65)

### Dialog
- Composition: Wraps Radix Dialog primitives; provides Overlay, Content, Header, Footer, Title, Description, Close.
- Prop Interface: Exposes all Radix Dialog props through wrapped components; Content accepts children and className.
- Event Handling: onOpenChange via Root; Close triggers dismissal.
- Styling Options: Overlay and content include open/closed animations; responsive rounded corners and max height.
- Accessibility: Focus trap, Escape to close, sr-only close label, proper ARIA roles.

```mermaid
sequenceDiagram
participant User as "User"
participant Trigger as "DialogTrigger"
participant Content as "DialogContent"
participant Close as "DialogClose"
User->>Trigger : Click
Trigger->>Content : Open dialog
Content-->>User : Visible overlay + panel
User->>Close : Click close
Close-->>Content : Close dialog
```

**Diagram sources**
- [dialog.tsx:6-119](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L6-L119)

**Section sources**
- [dialog.tsx:6-119](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L6-L119)

### Alert Dialog
- Composition: Based on AlertDialog primitives; reuses Button variants for actions.
- Prop Interface: Standard AlertDialog props; Header/Footer/Title/Description slots.
- Event Handling: Action and Cancel primitives forward events; dismisses on cancel.
- Styling Options: Consistent with Dialog; actions styled via Button variants.
- Accessibility: Inherits Dialog accessibility guarantees.

**Section sources**
- [alert-dialog.tsx:6-139](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx#L6-L139)

### Form System
- Composition: Integrates react-hook-form with custom context providers for labels, descriptions, and messages.
- Prop Interface: FormField uses ControllerProps; FormItem generates unique IDs; FormLabel/FormDescription/FormMessage consume context.
- Event Handling: Validation and submission delegated to react-hook-form; errors displayed via FormMessage.
- Styling Options: Error text uses destructive color; description/message typography set.
- Accessibility: Automatic id linking, aria-describedby, aria-invalid based on validation state.

```mermaid
flowchart TD
A["FormProvider"] --> B["FormField (Controller)"]
B --> C["FormItem (id provider)"]
C --> D["FormControl (Slot)"]
D --> E["Input / Select / Checkbox"]
C --> F["FormLabel (htmlFor)"]
C --> G["FormDescription"]
C --> H["FormMessage (error)"]
```

**Diagram sources**
- [form.tsx:15-179](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L15-L179)
- [input.tsx:4-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L4-L22)
- [label.tsx:8-26](file://artifacts/job-application-master-profile/src/components/ui/label.tsx#L8-L26)

**Section sources**
- [form.tsx:15-179](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L15-L179)

### Input
- Composition: ForwardRef wrapper around native input with class merging.
- Prop Interface: All native input attributes; type and ref supported.
- Event Handling: All native events forwarded.
- Styling Options: Responsive font sizes, focus-visible ring, disabled state.
- Accessibility: Native semantics; pair with Label/FormLabel for best results.

**Section sources**
- [input.tsx:4-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L4-L22)

### Select
- Composition: Wraps Radix Select primitives; includes trigger, content, items, separators, and scroll buttons.
- Prop Interface: Group, Value, Trigger, Content, Label, Item, Separator, ScrollUp/DownButton.
- Event Handling: Selection changes via primitives; keyboard navigation supported.
- Styling Options: Popper positioning, open/close animations, viewport sizing.
- Accessibility: Full keyboard support, ARIA roles managed by primitives.

**Section sources**
- [select.tsx:8-159](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L8-L159)

### Checkbox and Radio Group
- Checkbox
  - Props: Root props from Radix Checkbox; className override.
  - Events: Checked change via primitives.
  - Styling: Checked state fills primary color; focus-visible ring.
  - Accessibility: Keyboard toggle, ARIA state management.
  - Reference: [checkbox.tsx:6-28](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx#L6-L28)
- Radio Group
  - Props: Root and Item props from Radix RadioGroup.
  - Events: Selection change via primitives.
  - Styling: Grid layout, focus-visible ring, selected indicator.
  - Accessibility: Arrow key navigation, ARIA role/grouping.
  - Reference: [radio-group.tsx:6-42](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx#L6-L42)

### Tabs
- Composition: Wraps Radix Tabs primitives for list, triggers, and content panels.
- Props: List, Trigger, Content.
- Events: Active tab changes via primitives.
- Styling: Active state background and shadow; focus-visible rings.
- Accessibility: Keyboard navigation between tabs, ARIA roles.
- Reference: [tabs.tsx:5-53](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx#L5-L53)

### Popover
- Composition: Wraps Radix Popover primitives with portal rendering.
- Props: Root, Trigger, Anchor, Content with align and sideOffset.
- Events: Open/close via primitives.
- Styling: Open/close animations, border, shadow, padding.
- Accessibility: Focus management and ARIA handled by primitives.
- Reference: [popover.tsx:5-31](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx#L5-L31)

### Card
- Composition: Semantic container with header, title, description, content, and footer subcomponents.
- Props: Standard div attributes; subcomponents accept className.
- Events: None beyond native elements.
- Styling: Border, background, shadow, spacing for header/content/footer.
- Accessibility: Semantic structure aids assistive technologies.
- Reference: [card.tsx:4-83](file://artifacts/job-application-master-profile/src/components/ui/card.tsx#L4-L83)

## Dependency Analysis
Components depend on Radix UI primitives for behavior and accessibility, and on Tailwind CSS for styling. Class merging ensures deterministic output when multiple class sources are combined.

```mermaid
graph TB
R["Radix UI Primitives"] --> B["button.tsx"]
R --> D["dialog.tsx"]
R --> AD["alert-dialog.tsx"]
R --> S["select.tsx"]
R --> T["tabs.tsx"]
R --> P["popover.tsx"]
R --> CB["checkbox.tsx"]
R --> RG["radio-group.tsx"]
U["utils.ts<br/>cn()"] --> B
U --> D
U --> AD
U --> S
U --> T
U --> P
U --> CB
U --> RG
Tm["theme.css<br/>CSS variables"] --> B
Tm --> D
Tm --> AD
Tm --> S
Tm --> T
Tm --> P
Tm --> CB
Tm --> RG
```

**Diagram sources**
- [button.tsx:1-65](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L1-L65)
- [dialog.tsx:1-120](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L1-L120)
- [alert-dialog.tsx:1-139](file://artifacts/job-application-master-profile/src/components/ui/alert-dialog.tsx#L1-L139)
- [select.tsx:1-159](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L1-L159)
- [tabs.tsx:1-53](file://artifacts/job-application-master-profile/src/components/ui/tabs.tsx#L1-L53)
- [popover.tsx:1-31](file://artifacts/job-application-master-profile/src/components/ui/popover.tsx#L1-L31)
- [checkbox.tsx:1-28](file://artifacts/job-application-master-profile/src/components/ui/checkbox.tsx#L1-L28)
- [radio-group.tsx:1-42](file://artifacts/job-application-master-profile/src/components/ui/radio-group.tsx#L1-L42)
- [utils.ts:1-8](file://artifacts/job-application-master-profile/src/lib/utils.ts#L1-L8)
- [theme.css:1-80](file://artifacts/job-application-master-profile/src/styles/theme.css#L1-L80)

**Section sources**
- [utils.ts:1-8](file://artifacts/job-application-master-profile/src/lib/utils.ts#L1-L8)
- [theme.css:1-80](file://artifacts/job-application-master-profile/src/styles/theme.css#L1-L80)

## Performance Considerations
- Class merging: Using a centralized cn utility reduces redundant classes and improves CSS specificity predictability.
- Animation usage: Dialogs, selects, and popovers include open/close animations; ensure they are lightweight and avoid layout thrashing.
- Portal rendering: Overlays and floating content are portaled to minimize DOM depth issues and improve stacking context performance.
- Conditional rendering: Keep heavy content out of dialogs/popovers until needed to reduce initial bundle and render cost.
- Theme variables: Prefer CSS variables for colors and spacing to enable fast theme switches without reflows.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Form validation not showing errors
  - Ensure FormField is used within FormProvider and FormItem; verify that error messages are provided via react-hook-form and rendered by FormMessage.
  - Check that FormControl receives correct ids and aria attributes via useFormField.
  - Reference: [form.tsx:41-66](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L41-L66), [form.tsx:145-167](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L145-L167)

- Dialog not closing on Escape
  - Confirm DialogRoot is mounted and DialogClose is present; Radix handles Escape by default.
  - Reference: [dialog.tsx:6-13](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L6-L13), [dialog.tsx:32-51](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L32-L51)

- Select not opening or misaligned
  - Verify SelectContent is inside Select and that portals are available; check z-index and available height variables.
  - Reference: [select.tsx:69-99](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L69-L99)

- Input focus ring missing
  - Ensure focus-visible styles are enabled and no conflicting outlines override them; verify base styles in theme.
  - Reference: [input.tsx:4-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L4-L22), [theme.css:108-117](file://artifacts/job-application-master-profile/src/styles/theme.css#L108-L117)

- Button variant not applying
  - Confirm variant prop matches one of the defined variants; check class merging and that no overriding styles exist.
  - Reference: [button.tsx:6-42](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L6-L42)

**Section sources**
- [form.tsx:41-66](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L41-L66)
- [form.tsx:145-167](file://artifacts/job-application-master-profile/src/components/ui/form.tsx#L145-L167)
- [dialog.tsx:6-13](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L6-L13)
- [dialog.tsx:32-51](file://artifacts/job-application-master-profile/src/components/ui/dialog.tsx#L32-L51)
- [select.tsx:69-99](file://artifacts/job-application-master-profile/src/components/ui/select.tsx#L69-L99)
- [input.tsx:4-22](file://artifacts/job-application-master-profile/src/components/ui/input.tsx#L4-L22)
- [theme.css:108-117](file://artifacts/job-application-master-profile/src/styles/theme.css#L108-L117)
- [button.tsx:6-42](file://artifacts/job-application-master-profile/src/components/ui/button.tsx#L6-L42)

## Conclusion
This component library provides a cohesive set of accessible, composable UI primitives built on Radix UI and styled with Tailwind CSS. By leveraging class merging, CSS variables, and Radix’s robust behavior layer, teams can rapidly assemble consistent forms, dialogs, and interactive surfaces. Follow the documented prop interfaces and accessibility patterns to ensure reliable user experiences across devices and browsers.

[No sources needed since this section summarizes without analyzing specific files]
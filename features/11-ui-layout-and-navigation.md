# Feature 11 — UI Layout & Navigation

This document captures the complete interface structure of Plate 'n' Sheet Professional V4 — how screens are organized, how the user navigates from shape selection to output, and the interaction patterns at each stage. Use this as a reference for building a better product.

---

## Application Entry Flow

```
Launch App
    ↓
Select Category Dialog  (shape picker — modal)
    ↓
Main Working Window  (parameters + 3D model + flat pattern)
    ↓
Print / Export
```

The shape picker is a **blocking modal** — the user must select a shape before the main workspace opens. This is a deliberate design choice: the entire workspace reconfigures around the chosen shape type.

---

## Screen 1: Select Category Dialog

This is the first screen the user sees. It is a full modal dialog with four distinct zones.

### Overall Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│  Select Category                                                 [X] │
├─────────────────┬──────────────────┬───────────────┬─────────────────┤
│                 │                  │               │                 │
│  MAIN           │  SUB-CATEGORY    │  SHAPE        │  WIREFRAME      │
│  CATEGORIES     │  LIST            │  THUMBNAILS   │  PREVIEW        │
│  (left column)  │  (2nd column)    │  (grid)       │  (right panel)  │
│                 │                  │               │                 │
│                 │                  │               │                 │
│                 │                  │               │                 │
├─────────────────┴──────────────────┴───────────────┴─────────────────┤
│  [Shape icon]  Shape Name — one-line description                     │
│                Longer paragraph description of the selected shape    │
├──────────────────────────────────────────────────────────────────────┤
│                                        [Continue]  [Exit]  [Help ?] │
└──────────────────────────────────────────────────────────────────────┘
```

### Zone 1: Main Categories (Left Column)

- Plain vertical text list
- One item per category (e.g., Cones, Cylinders, Branches, Elbows, Transitions, Segmented Bends, Breeches, Pipes Cut by a Plate, Vessel End Caps, Rectangular Ducting - 1, Rectangular Ducting - 2, Helicals and Augers, Prisms and Pyramids, Rectangular Chutes, Other Shapes and Tools)
- Clicking a category immediately updates the sub-category column
- Selected item is highlighted

**Full category list observed in UI:**
1. Cones
2. Cylinders
3. Branches
4. Elbows
5. Transitions
6. Segmented Bends
7. Breeches
8. Pipes Cut by a Plate
9. Vessel End Caps
10. Rectangular Ducting - 1
11. Rectangular Ducting - 2
12. Helicals and Augers
13. Prisms and Pyramids
14. Rectangular Chutes
15. Other Shapes and Tools

### Zone 2: Sub-Category List (Second Column)

- Plain vertical text list — shows variants within the selected main category
- Example for Cones: "Right Cone Frustum", "Right Cone Truncation", "Oblique Cone"
- Clicking a sub-category updates both the thumbnail grid and the wireframe preview
- **Color coding** on items:
  - Normal = shape can be fully flattened (mathematically exact development)
  - Blue-shaded = shape can only be **approximately** flattened (triangulation method, not exact)
  - Grey = all pieces of a multi-piece shape are included

### Zone 3: Shape Thumbnails (Center Grid)

- A grid of small **3D rendered greyscale images** — typically 4–8 thumbnails per shape family showing variants (e.g., different cone proportions)
- Thumbnails are rendered at approximately 64×64 px each
- Clicking a thumbnail selects that specific variant
- Double-clicking a thumbnail confirms the selection (equivalent to clicking Continue)
- Selected thumbnail has a visible highlight/border

### Zone 4: Wireframe Preview (Right Panel)

- Shows a **technical line drawing** (wireframe) of the currently selected shape
- Includes dimension annotation lines (arrows and labels showing which parameter is which — e.g., "D" for diameter, "H" for height)
- This is a static reference drawing — it is NOT a live 3D model at this stage
- Helps the user understand which numbers to enter for which dimension
- Updates immediately when a different sub-category or thumbnail is selected

### Bottom Description Panel

- Shows the **shape name** as a heading (e.g., "Right Cone Frustum - Top Diameter and Height")
- A small 3D icon of the shape (same style as thumbnail)
- A plain-text paragraph describing the shape: what it is, how it's defined, what parameters control it
- Example: *"A simple right cone frustum with a perpendicular axis. The cone is cut parallel to the base. The cone is defined by the base diameter, top diameter and the cutting plane height."*

### Action Buttons (Bottom Right)

| Button | Action |
|--------|--------|
| **Continue** | Confirms selection and opens the main working window |
| **Exit** | Closes the application |
| **?** | Opens help for the shape selector |

---

## Screen 2: Main Working Window

After a shape is selected, the main workspace opens. It remains open for the entire session — the user can change shape parameters and switch views without returning to the selector.

### Overall Layout

```
┌────────────────────────────────────────────────────────────────────┐
│  MENU BAR:  File  Edit  View  Shape  Dimensions  Output  Help      │
├────────────────────────────────────────────────────────────────────┤
│  TOOLBAR (top):  [View angle buttons] [Zoom] [Pan] [Rotate]        │
│                  [3D/Flat toggle] [Auto Dim] [Manual Dim] [Print]  │
├────────────────┬───────────────────────────────────────────────────┤
│                │                                                    │
│  PROPERTIES    │           DRAWING / MODEL AREA                    │
│  PANEL         │                                                    │
│  (left)        │   Shows either:                                   │
│                │   • 3D wireframe model (rotatable)                │
│  Parameter     │   • 2D flat pattern (with dims and labels)        │
│  input fields: │                                                    │
│  - Diameter    │   User switches between them via toolbar button   │
│  - Height      │   or menu item                                    │
│  - Angle       │                                                    │
│  - Thickness   │                                                    │
│  - Offset      │                                                    │
│  - etc.        │                                                    │
│                │                                                    │
│  [Tabs]:       │                                                    │
│  General |     │                                                    │
│  Special |     │                                                    │
│  Output        │                                                    │
│                │                                                    │
└────────────────┴───────────────────────────────────────────────────┘
│  STATUS BAR:  coordinates, zoom level, current mode               │
└────────────────────────────────────────────────────────────────────┘
```

### Properties Panel (Left)

- Fixed-width panel docked to the left
- Contains labelled input fields for all shape parameters
- Fields are grouped logically (geometry first, then fabrication properties)
- Each field has a text label and a numeric input box
- Changing any value immediately re-renders the 3D model in the drawing area
- Tabs divide the panel into three sections:
  - **General** — core geometric dimensions
  - **Special** — seam position, notch styles, lap side, press lines
  - **Output** — join type, thickness, material, stamp settings

### Drawing / Model Area (Center)

The main workspace — takes up the majority of the screen.

#### 3D Model View
- Displays the shape as a **3D wireframe** (no solid rendering — just edges)
- All seam lines, intersection curves, and construction lines are visible
- Rotatable freely by left-click drag
- Pan with right-click drag or middle-click drag
- Zoom with scroll wheel
- Preset view angle buttons in toolbar: Top (T), Front (F), Side (S), Isometric NE/NW/SE/SW (1/2/3/4)

#### Flat Pattern View
- Shows the **unfolded 2D pattern**
- All pattern edges, fold lines, seam allowances, and construction lines visible
- Dimension annotations (auto and manual) appear in this view
- Labels and stamps also appear here
- This is the view used for printing and DXF export

#### Switching Views
- A single toolbar button or keyboard shortcut toggles between 3D and flat pattern
- Both views are live — switching back shows current state

### Toolbar Structure

**View Controls (left group):**
- Top view | Front view | Side view | Iso NE | Iso NW | Iso SE | Iso SW
- Zoom In | Zoom Out | Zoom Window | Zoom All
- Pan tool
- 3D/Flat Pattern toggle

**Dimension Controls (center group):**
- Auto Dimension (places all standard dimensions automatically)
- Manual Horizontal Dimension
- Manual Vertical Dimension
- Manual Offset/Aligned Dimension
- Delete Dimension

**Output Controls (right group):**
- Print
- Print Preview
- DXF Export
- Send to AutoCAD
- Mass Properties

### Menu Bar Structure

| Menu | Key Items |
|------|-----------|
| **File** | New, Open, Save, Save As, Exit |
| **Edit** | Undo, Redo, Select shape again (re-opens category dialog) |
| **View** | 3D Model, Flat Pattern, Grid on/off, Zoom options |
| **Shape** | Re-enter parameters, Special Properties, Join Type, Rotate/Mirror pattern |
| **Dimensions** | Auto Dimension, Manual dimension types, Delete all dims |
| **Output** | Print, Print Preview, DXF Export, Send to AutoCAD, Mass Properties |
| **Help** | Help topics, About |

---

## Key Interaction Patterns

### Pattern: Select → Preview → Confirm
The shape picker uses a classic master-detail-preview pattern:
- Left column (master list of categories)
- Middle column (detail list of sub-types)
- Right area (preview of the selected item)
- Confirm button to proceed

This pattern reduces errors — users see what they are about to create before committing.

### Pattern: Live Parameter Updates
Every parameter change immediately re-renders the 3D model. There is no "Apply" or "Recalculate" button — feedback is instant. This makes the software highly interactive and reduces trial-and-error.

### Pattern: View Toggle (3D ↔ Flat)
The same shape is shown in two representations, switchable with one click. Users verify in 3D, then work in 2D. The two views are always in sync.

### Pattern: Tabs for Progressive Disclosure
The properties panel uses tabs to avoid overwhelming the user:
- **General tab** — always shown first (the essential geometry)
- **Special tab** — only needed for fabrication-specific options
- **Output tab** — only needed when preparing for printing/export

### Pattern: Contextual Help
- Every shape in the picker has a text description explaining what it is
- The wireframe diagram labels each dimension parameter
- F1 opens context-sensitive help for the active dialog or field

---

## Color Coding in the UI

| Color | Meaning |
|-------|---------|
| Normal / white background | Shape is fully flattenable — mathematically exact |
| Blue highlight on sub-category | Shape is **approximately** flattenable only (triangulation) |
| Grey sub-category | Multi-piece shape — all pieces included together |
| Dashed lines in flat pattern | Hidden lines / construction lines |
| Blue lines in flat pattern | Fold / bend / press lines |
| Black lines | Pattern outline and visible edges |

---

## What to Improve in a New Product

Based on analyzing the existing UI, here are the patterns worth keeping and the areas to improve:

### Keep (proven UX patterns)
- 3-column shape picker (categories → subcategories → thumbnails)
- Live parameter re-render (no Apply button)
- Single-toggle between 3D view and flat pattern view
- Tabs for progressive disclosure of properties
- Wireframe dimension diagram in the shape picker (shows which param goes where)
- Color coding to indicate flattenability

### Improve
| Current PnS | Better Approach |
|-------------|----------------|
| Plain text category list | Icon + label cards with visual grouping |
| Small greyscale 3D thumbnails | High-quality rendered shape previews with hover zoom |
| Fixed-width left panel | Collapsible/resizable sidebar |
| Flat Windows dialog boxes | Modern card-based layout with smooth transitions |
| Monospace parameter input fields | Labelled sliders + number inputs with units shown inline |
| Text-only shape description | Rich shape card: name + description + key parameters + 3D preview |
| Single status bar | Inline contextual hints next to each input field |
| Toolbar icon strip | Grouped toolbar with labels, clear visual hierarchy |
| Single flat pattern view | Side-by-side 3D + flat pattern option |
| No search | Shape search / filter by keyword or industry |

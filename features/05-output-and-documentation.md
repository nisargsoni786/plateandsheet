# Feature 05 — Output & Documentation

Once a flat pattern is developed and dimensioned, Plate 'n' Sheet provides several ways to output the result for fabrication and documentation purposes.

---

## Pattern Information (Labels & Stamps)

Every pattern can carry identifying information, stamped automatically or entered manually.

### Automatic Pattern Stamp
When enabled, PnS automatically places a label block on the flat pattern containing:

| Field | Description |
|-------|-------------|
| **Date** | The date the pattern was created |
| **Time** | The time of creation |
| **Item Number** | An auto-incrementing item counter |
| **Project Number** | A project identifier (user-defined in Global Options) |
| **Shape Name** | The name of the shape type (e.g., "Pipe to Pipe") |

### Manual Label
- A free-text label can be positioned anywhere on the drawing
- Useful for adding part names, material specs, revision notes, or customer info
- Font, size, and position are all configurable

### Parameter Summary Label
- A special label that displays a summary of **all the parameters entered** to create the shape
- Example: shows "OD=150, Height=300, Angle=30°, Thickness=2mm"
- Helps future reference — anyone looking at the printed pattern can re-create the shape in PnS exactly

---

## Print / Plot

### Direct Printing
- Prints the flat pattern directly to any **Windows system printer** (inkjet, laser, wide-format plotter)
- No additional software required

### Print Preview Window
- A dedicated **Print Preview** dialog shows exactly how the pattern will appear on paper before printing
- Shows page breaks, scale, and page count
- Allows adjusting before committing to print

### Scale Options
| Scale Mode | Description |
|------------|-------------|
| **Full Scale (1:1)** | Pattern printed at actual size — used for physical templates |
| **Fit to Page** | Pattern scaled down to fit on one sheet of paper |
| **Custom Scale** | User specifies a scale ratio (e.g., 1:5) |
| **Tiled / Multi-page** | Large patterns printed across multiple A4/Letter sheets that can be taped together |

### Paper Size & Orientation
- Supports all standard Windows paper sizes (A4, A3, A2, A1, Letter, Tabloid, etc.)
- Supports custom paper sizes for wide-format plotters
- Portrait and landscape orientation

### What Gets Printed
- The flat pattern outline and internal construction lines
- All dimensions (auto and manual)
- Labels and stamps
- Optional: grid lines, coordinate axes, border frame

---

## DXF Export

DXF (Drawing Exchange Format) is the most important output format — it allows the flat pattern to be sent to CNC cutting machines or imported into CAD software.

### What Can Be Exported

| Export Option | Description |
|---------------|-------------|
| **Pattern only** | Just the flat pattern outline and internal lines |
| **Pattern + Dimensions** | Includes all dimension annotations |
| **Pattern + Text** | Includes all text labels |
| **3D Model** | Exports the 3D wireframe model (for use in CAD) |
| **Full drawing** | Everything — pattern, dims, text, border |

### DXF Layer Configuration
- Each type of entity (outline, dimensions, text, bend lines, hidden lines) can be placed on a **separate DXF layer**
- Layer names are configurable by the user
- Allows CNC software or CAD programs to filter and process each layer independently

### DXF Compatibility
- The exported DXF is compatible with:
  - **AutoCAD** (all versions)
  - **IntelliCAD**
  - **DraftSight**
  - **Any CNC cutting software** that accepts DXF input (plasma, laser, waterjet, router)
  - **Nesting software** for optimizing material usage

### CNC Workflow
```
Plate 'n' Sheet                    CNC Machine
     ↓                                  ↓
Create shape → Develop pattern → Export DXF → Import into CNC software → Cut
```

---

## CNC Piercing Hole Layout

For shapes that require mechanical fasteners (rivets, bolts, screws), Plate 'n' Sheet can generate **piercing hole patterns** directly on the flat pattern. This eliminates the need to manually mark hole positions after cutting.

### Output Modes

PnS provides three modes for outputting piercing hole layouts:

| Mode | Description | Use Case |
|------|-------------|----------|
| **Drawn holes** | Holes drawn as circles on the flat pattern | Visual reference; printed template or DXF with circles on a dedicated layer |
| **Center marks only** | A crosshair / centre mark at each hole centre position | CNC machines that use center-point data to program drilling cycles |
| **DXF point entities** | Each hole center exported as a DXF POINT entity | CNC plasma/laser/punch software that reads point lists for pierce positions |

### Configuration
- Hole diameter and spacing are entered in the shape or special properties dialog
- Holes can be placed along the seam/lap edge at a specified pitch
- A separate DXF layer (`PNS_HOLES` or user-defined) carries the hole data so the CNC operator can isolate the drilling program from the cut program

---

## Send to AutoCAD

For users with AutoCAD or IntelliCAD installed, Plate 'n' Sheet can **directly transfer** the flat pattern into the CAD program without saving a DXF file:

1. Click **"Send to AutoCAD"** button
2. AutoCAD opens automatically (if not already open)
3. The flat pattern appears in AutoCAD as a standard drawing
4. User can then add details, title blocks, or further editing in AutoCAD

### Benefits
- Eliminates the save/open DXF file step
- The pattern arrives already on the correct layers
- Can be combined with other drawings or layouts in AutoCAD

---

## Pattern Repositioning

Before printing or exporting, the flat pattern can be repositioned within the drawing area:

- **Move** the pattern to optimize position on the page
- **Rotate** the pattern to a different orientation (e.g., to fit width better, or align grain direction)
- Rotation is covered in more detail in the Advanced Operations section

This is especially useful when printing multiple patterns on one sheet — reposition and rotate to minimize waste.

---

## Output Summary

| Method | Format | Use Case |
|--------|--------|----------|
| Print (full scale) | Paper / film | Physical cutting template |
| Print (scaled) | Paper | Reference drawing, documentation |
| DXF export | .dxf file | CNC cutting, CAD editing, nesting |
| Send to AutoCAD | Direct transfer | CAD integration workflow |

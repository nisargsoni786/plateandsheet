# Feature 01 — Overview & Fundamentals

## What is Plate 'n' Sheet?

Plate 'n' Sheet Professional is a **flat pattern development** (also called "sheet metal development" or "unfolding") software. It takes a 3D shape description — entered via simple numeric parameters — and produces a 2D flat pattern that can be cut from sheet material and folded/rolled into the finished 3D form.

It requires **no drafting**, **no 3D modeling**, and **no CAD software**.

---

## Core Concept: Flat Pattern Development

When a 3D shape (cone, cylinder, elbow, transition) is unfolded onto a flat plane, the result is called a **development** or **flat pattern**. This flat pattern, when cut from sheet metal and bent/rolled, re-creates the original 3D shape.

Plate 'n' Sheet automates this geometry — a process that previously required manual drafting skills.

---

## Application Window Layout

The interface is divided into three main areas:

### 1. Category Menu (Left Panel)
- Lists all available shape categories (Pipe to Pipe, Rectangle to Round, Vessel End Caps, etc.)
- Shapes are organized by type for easy browsing
- Color-coded indicators show whether a shape can be **fully** or only **partially** flattened

### 2. Drawing / Model Area (Center)
- The main workspace where the 3D model and flat pattern are displayed
- Supports simultaneous viewing of both the 3D wireframe and 2D development
- All drawing interactions (dimension placement, measurements) happen here

### 3. Properties / Dialog Panel (Right or Floating)
- Input fields for shape parameters: diameter, height, angle, offset, thickness, etc.
- Updates the model in real time as values are entered
- Contains tabs for general properties, special properties, and output settings

---

## Basic Workflow

```
Step 1: Select Shape Category
         ↓
Step 2: Enter Parameters (diameter, height, angles, offsets)
         ↓
Step 3: View 3D Model (verify shape looks correct)
         ↓
Step 4: Switch to Flat Pattern View
         ↓
Step 5: Add Dimensions / Labels
         ↓
Step 6: Print or Export DXF
```

---

## Creating a Shape

1. Click a shape from the **Category Menu** on the left
2. A dialog box appears with parameter fields specific to that shape
3. Enter all required dimensions (e.g., top diameter, bottom diameter, height, angle)
4. Click **Create** or press Enter — the 3D model renders immediately
5. Switch to **Pattern View** to see the unfolded development

Parameters vary by shape type:
- Cylindrical shapes: diameter, height
- Cones: top/bottom diameter, height, offset
- Transitions: both end profiles (shape + size), height, angle
- Elbows: pipe diameter, bend radius, number of segments, angle

---

## Developing a Pattern

Once a shape is created:
- Click the **Develop / Flat Pattern** button (or use menu) to unfold the shape
- The flat pattern appears in the drawing area
- The pattern shows the true perimeter, seam line, and all construction lines
- For complex shapes, the software uses triangulation or radial line development methods internally

---

## Getting Help

- **F1 key** opens context-sensitive help within the software
- Each dialog field has a tooltip or associated help text
- The official tutorials (8 PDF modules) are available at [plate-n-sheet.com/tutorials.html](https://www.plate-n-sheet.com/tutorials.html)
- A video tutorial series is available at [cadavenue.com](https://cadavenue.com/platensheet.htm)

---

## Key Advantages

| Feature | Benefit |
|---------|---------|
| No CAD skills needed | Any shop floor worker can operate it |
| Standalone program | No dependency on AutoCAD license |
| Parametric input | Change one number, pattern re-generates instantly |
| DXF export | Direct output to CNC plasma/laser cutters |
| Full-scale print | Can print patterns tiled across A4/letter pages |
| ~200 shape templates | Covers the vast majority of fabrication needs |

---

## Licensing & Security

Plate 'n' Sheet uses a **perpetual, offline-capable** licensing model — no internet connection or subscription is required after purchase.

### USB Hardware Dongle (HASP)
- The license is stored on a **USB hardware security key** (HASP dongle) supplied at purchase
- The software will only run when the dongle is plugged in
- This allows the software to be installed on multiple machines — the license travels with the dongle
- If the dongle is lost or damaged, a replacement can be obtained from the vendor

### Temporary Software Key
- A time-limited software activation key can be issued (e.g., for evaluation or while a replacement dongle is in transit)
- Works without the USB dongle for the duration of the key

### Floating Network License
- Available for organizations with multiple workstations
- A **network license server** holds the license and serves it to workstations on demand
- Multiple machines can have PnS installed; only the licensed number of seats can run simultaneously
- Network node licenses are available as an add-on (charged per machine per year)
- Allows centralized license management without physically moving a dongle

| License Type | Description |
|-------------|-------------|
| Single workstation (dongle) | Standard — dongle required to run |
| Temporary software key | Time-limited, no dongle needed |
| Floating network license | Shared pool for multi-machine shops |

---

## Industries Served

- **Sheet Metal Fabrication** — ductwork, enclosures, hoppers, chutes
- **HVAC** — rectangular and round ducting, transitions, elbows
- **Pipework** — pipe-to-pipe branches, pipe-to-cone intersections
- **Plastics** — same shapes with router depth / thickness compensation
- **Insulation** — jacketing and cladding developments
- **Boilermaking / Pressure Vessels** — vessel end caps, cones, nozzles

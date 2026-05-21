# Feature 08 — AutoCAD Integration

Plate 'n' Sheet can work alongside AutoCAD (and compatible CAD programs like IntelliCAD) in two directions: **sending patterns out** to AutoCAD, and **importing meshes in** from AutoCAD.

---

## Overview

PnS is a standalone program, but many fabrication shops also use AutoCAD for general CAD work. The integration allows:
- Patterns developed in PnS to flow directly into AutoCAD for further drawing work
- Custom shapes modeled in AutoCAD to be imported back into PnS for unfolding

---

## Sending Patterns to AutoCAD

### Method 1: Direct "Send to AutoCAD" Transfer
- A dedicated **"Send to AutoCAD"** button in PnS
- Click it — AutoCAD opens automatically (if installed)
- The flat pattern is transferred directly into the AutoCAD drawing space
- No intermediate file save required

**What transfers:**
- Flat pattern outline (as polylines / lines / arcs)
- Dimension annotations
- Text labels
- Bend / press lines (on a separate layer)
- Hidden lines (on a separate layer)

**AutoCAD requirements:**
- AutoCAD must be installed on the same machine
- The integration uses AutoCAD's COM/ActiveX API
- Compatible with AutoCAD 2000 through current versions
- Also works with IntelliCAD

### Method 2: DXF Export + Open in AutoCAD
- Export as DXF from PnS (see Output & Documentation section)
- Open the DXF in AutoCAD manually
- More portable — works across machines and with any CAD software

---

## Layer Mapping

When transferring to AutoCAD, each element arrives on a specific layer:

| PnS Element | Default AutoCAD Layer |
|-------------|----------------------|
| Pattern outline | `PNS_PATTERN` |
| Dimension lines | `PNS_DIMS` |
| Text / labels | `PNS_TEXT` |
| Bend lines | `PNS_BEND` |
| Hidden lines | `PNS_HIDDEN` |
| Construction lines | `PNS_CONST` |

> Layer names are configurable in Global Options — you can match them to your shop's CAD standards.

---

## Importing Mesh Models from AutoCAD

This is the reverse direction: start in AutoCAD, bring the shape into PnS for unfolding.

### Use Case
- A shape is too complex or irregular for PnS's built-in shape parameters
- The shape already exists in a CAD model
- The designer works in AutoCAD and the fabricator needs a flat pattern

### Creating the Mesh in AutoCAD

AutoCAD mesh types compatible with PnS:
- **RULESURF** — creates a mesh between two defining curves
- **TABSURF** — creates a mesh by extruding a curve along a direction vector
- **EDGESURF** — creates a mesh defined by four boundary curves
- **3DMESH** — a manually defined polygon mesh

**Critical requirements for the mesh:**
1. The mesh must have an **open start edge** and an **open end edge**
   - PnS unfolds from one edge to the other — it cannot unfold a fully closed mesh
   - For closed cross-sections (e.g., a cylinder with circular top and bottom), you must **add a break** in each closed edge to create open start/end edges
2. The mesh density should be sufficient for the complexity of the shape
   - More mesh rows/columns = smoother unfolding but larger file

### Import Process in PnS
1. In PnS, go to the shape list and select **Import Mesh**
2. Click **"Import Mesh from AutoCAD"**
3. PnS connects to the running AutoCAD session via API
4. You are prompted to **click the mesh object** in AutoCAD
5. PnS reads the mesh topology and begins unfolding
6. The flat pattern appears in PnS's drawing area

Alternatively, if the mesh is saved as a DXF:
1. In PnS, select **Import Mesh**
2. Browse to the DXF file
3. Select the mesh entity from the file
4. PnS unfolds it

---

## Creating Mesh Models in AutoCAD — Workflow Example

This is the subject of **Tutorial 7** in the official PnS documentation:

```
AutoCAD Workflow:
1. Draw the 2D profile curves (top and bottom cross-sections)
2. Position them in 3D space (at the correct height/angle)
3. Use RULESURF to mesh between the two profiles
4. Ensure the seam line edge is open (add a split if needed)
5. Save the file as DXF or keep AutoCAD open

Plate 'n' Sheet Workflow:
6. Select Import Mesh
7. Connect to AutoCAD / browse DXF
8. Click the mesh
9. Review the unfolded flat pattern
10. Add dimensions and export
```

---

## Pro Plus Edition — Enhanced CAD Integration

The **Pro Plus edition** includes an enhanced CAD module:
- More advanced direct CAD editing of the pattern
- Ability to modify the developed pattern within a full CAD environment before exporting
- Additional AutoCAD macro/command integration

Standard edition: one-way export + mesh import
Pro Plus edition: deeper bidirectional editing workflow

---

## Compatible CAD Software

| Software | Compatibility |
|----------|--------------|
| AutoCAD (all versions 2000+) | Full — Send to + Import Mesh |
| IntelliCAD | Full — Send to + Import Mesh |
| DraftSight | Via DXF only |
| BricsCAD | Via DXF only |
| LibreCAD | Via DXF only |
| Any DXF-capable program | Via DXF export |

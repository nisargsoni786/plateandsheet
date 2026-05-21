# Feature 06 — Advanced Operations

This covers three advanced capabilities: configuring global software settings, manipulating pattern position and orientation, and importing custom mesh models.

---

## Global Options

Global Options is the central settings panel for Plate 'n' Sheet. It controls the default behavior of the entire software and persists between sessions.

### Units
- **Millimeters (mm)** or **Inches (in)**
- Affects all parameter inputs, dimension displays, and DXF output
- Changing units converts all existing values automatically

### Default Values
- Set default parameter values for each shape type
- Example: set default pipe diameter to 100mm so it's pre-filled each time you create a pipe-to-pipe branch
- Saves time for shops that work primarily with a standard pipe size

### Auto Dimension Settings
- Control how many **step-off divisions** are used in auto dimensioning
- More divisions = more accurate layout markings but more crowded drawing
- Set the default dimension text height
- Set decimal precision (0, 1, 2, or 3 decimal places)

### DXF Layer Names
- Define the names of DXF layers for each entity type:
  - Pattern outline layer
  - Dimension layer
  - Text/label layer
  - Bend/press line layer
  - Hidden line layer
- Useful to match the layer naming convention of your CNC software

### Pattern Stamp Settings
- Enable/disable automatic date, time, item number, project number stamping
- Set the **Project Number** prefix (e.g., "PROJ-2024-")
- Set the **Item Number** starting value and auto-increment step

### Color & Display Settings
- Background color of the drawing area
- Line colors for model edges, pattern lines, dimensions, etc.
- Grid visibility and spacing

### Print Defaults
- Default paper size
- Default scale (full scale vs. fit to page)
- Default print orientation

---

## Rotate and Move

After a flat pattern is generated, it can be repositioned and reoriented within the drawing area. This is useful for:
- Optimizing the layout before printing
- Aligning with material grain direction
- Fitting multiple patterns on one sheet
- Matching orientation required by CNC nesting software

### Move Pattern
- **Click and drag** the pattern to any position in the drawing area
- Or use the **Move dialog** to enter precise X/Y offset values
- The pattern snaps to grid if grid snapping is enabled

### Rotate Pattern
- Select the **Rotate** tool
- Specify a rotation angle (in degrees)
- Specify the rotation center point (center of pattern, or user-defined point)
- Positive angles rotate counterclockwise; negative rotates clockwise
- Common use: rotate a rectangular pattern 90° to fit on a narrower sheet

### Seam Position Rotation
- Separate from the visual rotation above
- **Seam rotation** moves the position of the longitudinal seam on the 3D model
- Changing the seam position changes which edge of the flat pattern is the "join" edge
- Useful when you want the seam on a specific side (e.g., the bottom of a cone, away from a weld access issue)

### Mirror
- The flat pattern can be **mirrored** (flipped) horizontally or vertically
- Used when making a left-hand and right-hand version of the same piece

---

## Importing a Mesh

The **Import Mesh** feature allows users to unfold custom 3D shapes that are not in the standard shape library. The shape is created as a 3D mesh in AutoCAD (or IntelliCAD) and then imported into Plate 'n' Sheet for unfolding.

### When to Use Import Mesh
- For non-standard shapes that PnS cannot generate natively
- For shapes derived from an existing CAD model
- For irregular or asymmetric shapes

### Requirements for the Mesh
- The mesh must be a **3D surface mesh** (not a solid model)
- The mesh must have a clearly defined **start edge** and **end edge**
  - These define where the flat pattern will "open up"
  - For closed shapes (like a cylinder), you must introduce a break in the mesh to define the seam
- The mesh is created using AutoCAD's **3D mesh** or **RULESURF / TABSURF / EDGESURF** commands

### Import Process
1. Create the 3D mesh in AutoCAD and save the file
2. In Plate 'n' Sheet, select **Import Mesh** from the shape category menu
3. Click **"Import Mesh from AutoCAD"** (or browse for a DXF containing the mesh)
4. If using live AutoCAD integration, you will be prompted to click the mesh object in AutoCAD
5. Plate 'n' Sheet reads the mesh topology and unfolds it
6. The resulting flat pattern appears in the drawing area

### Limitations
- Only **meshes** are supported — solid models must be converted to mesh surfaces first
- Very complex or highly irregular meshes may not unfold cleanly
- The quality of the unfolding depends on the mesh density — finer mesh = better accuracy

### Mesh Topology Notes
- The mesh rows/columns define the triangulation used for unfolding
- Start and end edges are the two boundary edges — PnS "unrolls" from one edge to the other
- Closed loops (circles, rectangles as closed curves) need a seam break because a closed shape has no natural start/end edge

---

## Summary of Advanced Operations

| Operation | Purpose |
|-----------|---------|
| Global Options | Set units, defaults, layers, colors, print settings — one-time configuration |
| Move | Reposition pattern for optimal print layout |
| Rotate | Reorient pattern for material direction or page fit |
| Mirror | Create left/right symmetric pieces |
| Seam Rotation | Change where the longitudinal seam appears |
| Import Mesh | Unfold custom shapes created in AutoCAD/IntelliCAD |

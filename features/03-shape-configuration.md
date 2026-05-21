# Feature 03 — Shape Configuration

Shape configuration is the process of defining a shape's exact geometry and fabrication properties before the flat pattern is generated. It is done through a dialog panel with multiple tabs/sections.

---

## Shape Properties (General Parameters)

Every shape has a set of **geometric parameters** that define its size and form. These are entered in the main shape dialog.

### Common Parameters Across Shapes

| Parameter | Description |
|-----------|-------------|
| **Diameter / Width / Height** | Primary dimensions of the shape |
| **Top Diameter / Bottom Diameter** | For cones, transitions — each end is defined separately |
| **Offset** | How far the top center is displaced from the bottom center (for oblique shapes) |
| **Angle** | The angular orientation — for branch pipes, for oblique cuts, for segmented bends |
| **Bend Radius** | For elbows and segmented bends — the centerline radius of the bend |
| **Number of Segments** | For segmented bends — how many pieces make up the elbow |
| **Wall Thickness** | Material thickness — affects seam allowances and bend calculations |
| **Height / Length** | The axial length of the shape |

### Parameter Entry Rules
- All dimensions are entered in the user's preferred unit (mm or inches — set in Global Options)
- Parameters update the 3D model in real time as you type
- Invalid values (e.g., top diameter larger than allowed for the shape type) are flagged with an error message

---

## Special Properties

Special Properties extend the basic shape with fabrication-specific details. These are accessed via a secondary tab in the shape dialog.

### Seam Position
- Defines where the **longitudinal seam** (the join line where the flat pattern edges meet after rolling) is placed on the 3D shape
- Can be rotated to any angular position around the circumference
- Important for positioning seams away from stress points or toward accessible weld positions

### Start / End Angle
- For pipe branches and intersections, defines the angular position of the branch relative to the header
- Allows the branch to come in from any direction (top, side, angled, etc.)

### Lap Side
- Specifies which side of the seam gets the **lap overlap** (when using lap joint type)
- Options: inside, outside, or centered
- Affects how the flat pattern edges are drawn (one edge gets extra material added)

### Notch Styles
- When two pieces join, the edges may need **notches** (small cutouts at corners) to allow clean fitting
- Notch styles include: none, square notch, V-notch, radius notch
- Notch size can be set as an absolute value or as a multiple of the material thickness

### Press Lines / Bend Lines
- For shapes that require **press-brake bending** (e.g., rectangular duct sections, pyramid faces)
- The software can mark bend/press lines on the flat pattern
- Bend angles can be printed along each press line

### Rotation of Pattern
- The flat pattern can be rotated for optimal material use or for CNC orientation
- Useful when nesting multiple patterns on a sheet

---

## Join Type

The **Join Type** determines how the edges of a flat pattern connect to form the finished 3D shape. This is a critical fabrication setting.

### Available Join Types

#### 1. Butt Join (Plain Edge)
- Both edges of the pattern are cut to the exact profile — no extra material added
- The edges butt up against each other and are welded or fastened
- Used for: welded pipe fabrication, heavy plate work
- Pattern shows the **exact net shape** with no allowance added

#### 2. Lap Join (Overlap)
- One edge of the pattern is extended by a specified overlap amount
- When the pattern is rolled/formed, one edge overlaps the other
- Used for: HVAC ductwork, light sheet metal, riveted or screwed joints
- The **overlap amount** is set in millimeters or inches in the dialog
- Options: overlap on left edge, right edge, or split (half on each side)

#### 3. Flanged / Folded Edge
- An allowance is added for a folded flange (a small lip bent 90°)
- Used when the seam will be held together by a folded Pittsburgh seam or similar lock seam
- Flange width is configurable

### Join Type Impact on Flat Pattern

| Join Type | Edge Treatment | Extra Material |
|-----------|---------------|----------------|
| Butt | Net cut — no addition | None |
| Lap | One or both edges extended | Equal to overlap setting |
| Flange | Edge extended + marked for bend | Equal to flange width |

### Seam vs. End Joins
- **Seam join** — the longitudinal join along the length of a cylinder or cone
- **End join** — the circumferential join where two pieces connect end-to-end (e.g., elbow segment connections)
- Both can be configured independently

---

## Thickness Settings & Bend Compensation

Material **wall thickness** is set conveniently in the shape properties:

- Affects **lap join overlap** calculations (overlap is typically a multiple of thickness)
- Affects **bend allowance** (for press-braked shapes)
- Affects **mass calculations** (used in the Mass Properties module)
- Does NOT change the overall external dimensions of the shape (the input dimensions are the finished external dimensions)

### K-Factor / Neutral Axis Compensation

For press-braked shapes, Plate 'n' Sheet applies **K-factor compensation** to correctly position the neutral axis — the plane inside the material that neither stretches nor compresses during bending.

#### What is the K-Factor?
- When a sheet is bent, the **outside** of the bend stretches and the **inside** compresses
- The **neutral axis** is the theoretical plane that remains at its original length
- The K-factor defines where this neutral axis sits as a fraction of the material thickness (0 = inside face, 0.5 = midpoint, typically 0.33–0.5 for most metals)
- A higher K-factor shifts the neutral axis toward the outside of the bend

#### Measuring Plane Options

PnS provides three measuring plane configurations to match different workshop practices and drawing standards:

| Measuring Plane | Description | Typical Use |
|-----------------|-------------|-------------|
| **Inside** | Dimensions measured from the inside face of the material | HVAC / light sheet metal where inside dimensions control fit |
| **Mean (Mid-plane)** | Dimensions measured at the mid-thickness | Structural / general fabrication |
| **Outside** | Dimensions measured from the outside face | Pipework where OD is the controlling dimension |

Selecting the correct measuring plane ensures the flat pattern length correctly accounts for the material that is consumed in forming the bend radius.

#### Bend Allowance Calculation
The software computes bend allowance as:
```
Bend Allowance = (π/180) × Bend Angle × (Bend Radius + K-Factor × Thickness)
```
This value is added to the flat pattern length at each bend location so the finished formed part matches the specified dimensions.

### Router Depth (Plastics Industry)
- An additional setting for plastic sheet fabrication
- Specifies the depth of a router groove cut on the inside of a bend line
- Allows the plastic sheet to fold cleanly without cracking
- Shown as a dashed line on the flat pattern

---

## Real-Time Parameter Updates

- As parameters are changed in the dialog, the 3D model updates immediately
- This allows visual verification before committing to printing or exporting
- The flat pattern also updates in real time in the pattern view

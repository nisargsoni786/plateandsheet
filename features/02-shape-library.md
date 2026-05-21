# Feature 02 — Shape Library

Plate 'n' Sheet includes **50+ pre-built shape categories**, each with multiple variations. Users select a shape, enter numeric parameters, and the software generates the flat pattern — no drawing required.

> **Note:** New shapes may be added with software updates. The list below reflects Version 4.

---

## Shape Categories by Group

### Pipe & Cylinder Shapes

| Shape | Description |
|-------|-------------|
| **Right Cylinder** | A straight, vertical cylinder — the most basic shape. Used as a can, drum, or pipe section. |
| **Oblique Cylinder** | A cylinder whose top is cut at an angle (miter cut). Common for angled pipe ends. |
| **Oval Cylinder** | A cylinder with an oval (elliptical) cross-section instead of circular. |

---

### Cone Shapes

| Shape | Description |
|-------|-------------|
| **Right Cone Frustum** | A truncated cone (top and bottom are parallel, horizontal). Used for reducing sections. |
| **Right Cone Truncation** | A cone cut by an angled plane — the cut is not horizontal. |
| **Oblique Cone** | A cone whose apex is offset from the center of the base — not a symmetric cone. |

---

### Pipe-to-Pipe Intersections (Branches)

| Shape | Description |
|-------|-------------|
| **Pipe to Pipe** | A round pipe branching into another round pipe. Both the branch and the header are developed. |
| **Pipe to Pipe (Multiple)** | Multiple branch pipes intersecting a single header pipe at a common point (up to 4 pipes). |
| **Two Pipes Cut by a Plate** | Two intersecting pipes where their junction is cut by a flat plate. |
| **One Pipe Cut by a Plate** | A single pipe with a flat plate cutout developed. |
| **Pipe / Cone Through a Plate** | Develops the opening (saddle) on a flat plate where a pipe or cone passes through. |

---

### Pipe-to-Cone Intersections

| Shape | Description |
|-------|-------------|
| **Pipe to Cone** | A round pipe branching into a cone surface. Develops both pieces. |
| **Pipe to Oblique Cone** | A pipe branching into an oblique (offset-apex) cone. |
| **Cone to Pipe** | Reverse of Pipe to Cone — cone intersects a pipe. |
| **Cone to Cone** | Two cone surfaces intersecting each other. |
| **Cone to Oblique Cone** | A cone intersecting an oblique cone. |
| **Elbow – Pipe to Cone** | An elbow where one end is round pipe and other is a cone. |
| **Elbow – Cone to Pipe** | Reverse of above. |
| **Elbow – Cone to Cone** | Both ends of the elbow are cones. |
| **Elbow – Pipe to Pipe** | Standard round pipe elbow using cone-to-cone method. |

---

### Rectangular / HVAC Ducting

| Shape | Description |
|-------|-------------|
| **Rectangle to Rectangle** | Rectangular duct section with different width/height at each end (offset reducer). |
| **Rectangular Straight** | A straight rectangular duct section. |
| **Rectangular Chute** | A rectangular chute/hopper that may have an angled bottom or sides. |
| **Rectangular Junction** | A rectangular duct Y or T junction for HVAC branch work. |
| **Rectangle to Round** | The classic HVAC transition: square/rectangular duct transitioning to a round pipe. |
| **Rectangle to Cone** | Rectangular end transitioning into a cone. |
| **Rectangle to Oblique Cone** | Rectangular end transitioning into an oblique cone. |
| **Rectangle to Pipe** | Rectangular end transitioning into a round pipe (similar to Rect to Round). |

---

### Ellipse & Oval Transitions

| Shape | Description |
|-------|-------------|
| **Ellipse to Ellipse** | Transition between two elliptical openings. |
| **Ellipse to Rectangle** | Transition from elliptical to rectangular profile. |
| **Ellipse to Round** | Transition from elliptical to circular profile. |
| **Oval to Oval** | Transition between two oval (stadium-shaped) profiles. |
| **Oval to Rectangle** | Oval to rectangular transition. |
| **Oval to Round** | Oval to circular transition. |
| **Oval Cylinder** | A cylinder with oval cross-section. |

---

### Geometric Conversions (Polygon to Round)

| Shape | Description |
|-------|-------------|
| **Hexagon to Round** | 6-sided polygon transitioning to a circle. |
| **Octagon to Round** | 8-sided polygon transitioning to a circle. |
| **Square to Round** | 4-sided square/rectangle to circle (a type of Rectangle to Round). |
| **Round to Round** | Concentric or offset reducer between two different diameter circles. |

---

### Segmented Bends

| Shape | Description |
|-------|-------------|
| **Segmented Bend (Cylindrical)** | A pipe elbow made from multiple flat-cut cylindrical segments (lobster-back). Parameters: pipe diameter, bend angle, number of segments, bend radius. |
| **Segmented Bend (Oval)** | Same as cylindrical but with oval cross-section — used in oval ducting elbows. |
| **Segmented Bend (Tapered)** | A segmented bend where the cross-section tapers from one size to another along the bend. |

---

### Helical Shapes

| Shape | Description |
|-------|-------------|
| **Helical (Parallel)** | A helical (spiral/screw) shape with constant diameter — like an auger screw flight with same inner and outer diameter along the helix. Used for screw conveyors. |
| **Helical (Tapered)** | A helical shape where the diameter changes along the helix — a tapered auger flight. |

---

### Vessel & Pressure Vessel Components 

| Shape | Description |
|-------|-------------|
| **Vessel End Cap (Hemispherical)** | A half-sphere end cap for a pressure vessel or tank. |
| **Vessel End Cap (Torispherical)** | A dished end cap with a torus knuckle radius — the most common industrial vessel head. |
| **Vessel End Cap (Semi-Elliptical)** | An end cap with a 2:1 semi-ellipse profile — common in ASME pressure vessels. |

---

### Structural & Specialty Shapes

| Shape | Description |
|-------|-------------|
| **Baffle Plate** | A perforated or segmented plate used inside shell-and-tube heat exchangers to direct flow and support tubes. |
| **Pipe Gusset** | A gusset plate that connects a pipe to a structural surface — develops the curved saddle cutout. |
| **Breeches (Breech Piece)** | A Y-shaped fitting where one pipe splits into two — develops both branches and the body. |
| **Reducing Breech** | A breech piece where the two outlet pipes are smaller than the inlet. |

---

### Prism & Pyramid Shapes

| Shape | Description |
|-------|-------------|
| **Prism** | A straight polygonal prism (triangular, square, hexagonal cross-sections). |
| **Pyramid** | A pyramid with a polygonal base and a point apex. |

---

### Import

| Shape | Description |
|-------|-------------|
| **Import Mesh** | Import a 3D mesh model from AutoCAD, IntelliCAD, or a DXF file and unfold it into a flat pattern. Used for custom shapes not in the standard library. |

---

## Color Coding in Shape Menu

The shape category menu uses color indicators:
- **Green / filled icon** — shape can be fully and accurately unfolded (triangulation method)
- **Yellow / partial icon** — shape can only be approximately unfolded (triangulation approximation)
- Some shapes (like true spheres) cannot be perfectly developed — PnS indicates this clearly

---

## Shape Variations Within Categories

Each category typically contains multiple sub-variants. For example:
- **Pipe to Pipe** has: square-on, angled branch, lateral branch, T-branch, Y-branch
- **Segmented Bend** has: 2-piece, 3-piece, 4-piece, 5-piece, N-piece
- **Rectangle to Round** has: centered, offset, angled top, angled bottom

All variants are accessible from the shape selection dialog.

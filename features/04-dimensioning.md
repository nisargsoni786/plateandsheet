# Feature 04 — Dimensioning

Dimensioning in Plate 'n' Sheet annotates the flat pattern with measurements that help the fabricator cut, mark, and assemble the piece correctly. The software offers both **automatic** and **manual** dimensioning.

---

## Overview

Dimensions appear on the **flat pattern view** (not the 3D model). They serve two purposes:
1. Communicate the cut shape and its key measurements to the fabricator
2. Provide reference measurements for layout marking on the material

---

## Auto Dimensions

Auto Dimensioning automatically places a standard set of dimensions on the flat pattern with a single click. The dimensions placed are determined by the shape type.

### What Auto Dimensions Include

#### Overall Bounding Dimensions
- The **total width** and **total height** of the flat pattern bounding box
- Shows the minimum sheet size required to cut the piece

#### Step-Off Dimensions
- For shapes with curved or stepped profiles (cones, cylinders, elbows), step-off dimensions are placed at regular intervals around the top and/or base perimeter
- These measure equal chord lengths along the perimeter — the fabricator marks these points on the material to recreate the curved cut line
- Step-off dimensions appear as a series of equal-width measurements along the top and bottom edges of the pattern

#### True Length Dimensions
- Where relevant, the software annotates **true lengths** — the actual straight-line distance along the surface of the shape
- These are especially important for slant heights on cones and oblique edges on transitions
- Each auto dimension showing a true length is labeled "TL" or "True Length"

#### Key Profile Dimensions
- Diameters at top and bottom
- Height/length of the shape
- Critical angles

### Modifying Auto Dimensions
- Individual auto dimensions can be **deleted** without removing all of them
- Deleted auto dimensions can be re-added selectively
- Position of individual dimensions can be adjusted by dragging
- Text size is configurable globally (in Global Options)

---

## Manual Dimensions

Manual dimensioning lets the user add custom dimensions anywhere on the flat pattern.

### Types of Manual Dimensions

#### Horizontal Dimension
- Measures the horizontal distance between two points
- User clicks the first point, then the second point, then places the dimension line
- Dimension line is always horizontal; extension lines drop down from the measured points

#### Vertical Dimension
- Measures the vertical distance between two points
- Extension lines extend horizontally to the dimension line

#### Offset (Aligned) Dimension
- Measures the true distance between two points at any angle
- The dimension line runs parallel to the line connecting the two points
- Used for measuring angled edges, slant heights, or diagonal distances

### How to Place a Manual Dimension
1. Select the dimension tool type (horizontal / vertical / offset)
2. Click the **first point** (snaps to endpoints, midpoints, intersections)
3. Click the **second point**
4. Click to place the **dimension line position** (how far from the points it appears)
5. The dimension value displays automatically

### Manual Dimension Properties
- **Text** can be edited — the measured value is shown by default but can be replaced with custom text
- **Arrows** can be changed (filled, open, tick mark styles)
- **Text position** can be moved along or above the dimension line

---

## Bend Angle Annotations

For shapes requiring press-brake bending:
- The **bend angle** between two adjacent faces is calculated automatically
- The angle value is printed directly on the **press line** (fold line) on the flat pattern
- This tells the operator exactly how many degrees to bend at each fold
- Option to show included angle or complementary angle depending on shop convention

---

## True Length Measurements (Interactive)

Beyond auto dimensions, users can take **on-demand true length measurements** on the 3D model:
- Click two points on the 3D model surface
- The software displays the **true length** of the path between them
- Useful for checking seam lengths, determining cut lengths for banding, etc.
- This is separate from the dimension annotation feature — it's a measurement query tool

---

## Dimension Settings

Configurable via Global Options or the dimension properties dialog:

| Setting | Description |
|---------|-------------|
| **Unit** | mm or inches (affects all dimensions) |
| **Decimal places** | Number of decimal places shown |
| **Text height** | Size of dimension text |
| **Arrow style** | Filled triangle, open, tick |
| **Dimension line offset** | Gap between pattern edge and extension line start |
| **Auto dimension density** | How many step-off divisions are placed (more = more accurate layout) |

---

## Practical Usage Tips

- **Auto dimensions first** — run auto dimensions to get all the standard measurements, then supplement with manual dimensions for special measurements
- **Delete clutter** — delete auto dimensions that overlap or are not needed for your shop
- **Step-off count** — more step-off divisions give a more accurate layout curve, especially on large-diameter pieces
- **True lengths** — always check that the auto dimensions show true lengths for slant edges, not projected lengths

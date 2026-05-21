# Feature 10 — Viewing Controls

Plate 'n' Sheet provides comprehensive viewing tools to inspect both the 3D model and the 2D flat pattern from any angle, at any zoom level.

---

## View Modes

The software maintains two views that can be switched at any time:

### 3D Model View
- Shows the shape as a **3D wireframe**
- Lets you verify the shape looks geometrically correct before developing the pattern
- All edges, seam lines, and intersection curves are visible
- Color can be customized (Global Options)

### Flat Pattern View (Development View)
- Shows the **unfolded 2D pattern**
- This is the working view for adding dimensions, labels, and preparing output
- Shows all pattern lines, fold lines, seam lines, and hidden construction lines

### Switching Between Views
- A toolbar button or menu item toggles between 3D and Flat Pattern views
- Both views are live — switching back shows the current state with any changes applied

---

## Standard View Angles

In 3D model view, preset viewing angles are accessible with a single click:

| View | Keyboard / Button | Description |
|------|------------------|-------------|
| **Top** | T | Looking straight down — plan view |
| **Front** | F | Looking from the front |
| **Side / End** | S | Looking from the side |
| **Isometric NE** | 1 | Northeast isometric — standard 3D view |
| **Isometric NW** | 2 | Northwest isometric |
| **Isometric SE** | 3 | Southeast isometric |
| **Isometric SW** | 4 | Southwest isometric |

These preset views are especially useful for quickly checking that a shape's geometry is correct (e.g., confirming the branch angle is correct in front view).

---

## Dynamic 3D Rotation

The 3D model can be **freely rotated** to any angle using the mouse:

### Mouse Controls
| Action | Result |
|--------|--------|
| **Left-click + drag** | Rotate the 3D model freely |
| **Right-click + drag** | Pan (move the view without rotating) |
| **Scroll wheel** | Zoom in / out |
| **Middle-click + drag** | Pan (alternate method) |

### Real-Time Rotation
- Rotation is smooth and real-time
- All wireframe edges update as the model rotates
- Useful for inspecting how two intersecting shapes meet at their junction line

---

## Zoom

### Zoom In / Out
- **Mouse wheel** scroll — most common method
- **Zoom In button** — click to zoom in by a fixed step
- **Zoom Out button** — click to zoom out by a fixed step
- **Zoom Window** — draw a rectangle to zoom into a specific area
- **Zoom All / Zoom Extents** — fits the entire drawing/pattern into the window

### Zoom for Printing
- The zoom level in the drawing view does NOT affect the print scale
- Print scale is set separately in the Print dialog

---

## Pan

### Pan Controls
- **Right-click + drag** (in most modes)
- **Middle-click + drag**
- **Pan tool** — click the pan icon in the toolbar, then drag
- **Arrow keys** — nudge the view in small steps

---

## Grid Display

A coordinate grid can be overlaid on the flat pattern view:
- Shows the X/Y coordinate system
- Grid spacing is configurable (in Global Options)
- Helps with manual dimension checking and alignment
- Grid is for display only — does not print unless specifically enabled

---

## True Length Measurement Tool

While not strictly a "viewing" tool, the measurement tool works in conjunction with the views:

1. In **3D Model view**, click two points on the model surface
2. The **true length** of the line connecting those points (along the surface) is displayed
3. Useful for checking seam lengths, verifying dimensions before committing to print

---

## Color Customization

Line colors in both views are fully customizable:

| Element | Default Color | Configurable? |
|---------|--------------|---------------|
| Pattern outline | Black | Yes |
| Internal fold lines | Blue | Yes |
| Hidden lines | Grey / dashed | Yes |
| Construction lines | Light grey | Yes |
| Dimension lines | Dark grey | Yes |
| Text | Black | Yes |
| Background | White | Yes |

Color settings are in Global Options and apply to both screen display and printed output.

---

## Diagonal Lines

- On the flat pattern, **diagonal construction lines** can optionally be shown
- These are lines that cross the pattern area, used as an aid for manual layout
- Can be toggled on/off without affecting the printed output

---

## View Summary

| Control | Method |
|---------|--------|
| Switch 3D ↔ Flat Pattern | Toolbar button |
| Preset view angle | T, F, S, 1–4 keys or buttons |
| Free 3D rotation | Left-click + drag |
| Pan | Right-click + drag / middle drag |
| Zoom | Mouse wheel / zoom buttons |
| Zoom to area | Zoom Window tool |
| Fit all | Zoom Extents button |
| Grid | Toggle in View menu |
| Measure true length | Measurement tool in 3D view |

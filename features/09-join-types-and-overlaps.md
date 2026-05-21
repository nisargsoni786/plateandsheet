# Feature 09 — Join Types & Overlaps

Join types define how the edges of a flat pattern connect when the piece is formed into its 3D shape. Selecting the correct join type is critical for accurate material take-off and proper fit-up in fabrication.

---

## What is a Join?

When a flat pattern is rolled, bent, or folded into a 3D shape, the two longitudinal edges of the pattern meet to form the **seam**. The join type determines:
- Whether the edges are cut flush (butt) or one overlaps the other (lap)
- How much extra material is added for the overlap
- How the seam will be fastened (welded, riveted, screwed, folded, etc.)

---

## Join Type 1: Butt Join

### Description
Both edges of the flat pattern are cut to the **exact net size** of the shape. No extra material is added. When the piece is formed, the edges butt together edge-to-edge.

### Pattern Representation
- Both edges of the flat pattern are the **true perimeter profile**
- No extra width is added on either side

### Applications
- **Welded fabrication** (most common for steel pipework, tanks, ducts)
- Thick plate work where welding is the primary joining method
- Where a smooth exterior surface is required (no step from overlap)

### Weld Types Used With Butt Join
- V-groove weld (for thicker materials)
- Square butt weld (for thinner materials < 3mm)
- J-groove or U-groove (for heavy wall pipe)

### Advantages
- No extra material cost
- Provides a flush surface on both inside and outside
- Stronger joint when properly welded

### Disadvantages
- Requires precise fit-up
- Edges must be prepared (cleaned, possibly beveled) before welding

---

## Join Type 2: Lap Join (Overlap Join)

### Description
One edge of the flat pattern is **extended** by a specified overlap amount. When the piece is formed, one edge sits on top of (laps over) the other edge.

### Pattern Representation
- One edge is the true profile
- The opposite edge is extended by the **overlap amount** (e.g., 20mm)
- The total flat pattern width = net circumference + overlap amount

### Overlap Amount
- Set in the shape configuration dialog
- Typically expressed in mm (or inches)
- Common rule of thumb: overlap = 3× to 5× the material thickness
- For HVAC light gauge: 10–20mm overlap
- For heavier gauge: 25–50mm overlap

### Lap Side Options
- **Lap on left** — the left edge (as viewed in the flat pattern) gets extended
- **Lap on right** — the right edge gets extended
- **Split lap** — half the overlap on each side (useful when both edges will be visible)

### Applications
- **HVAC ductwork** (sheet metal seams)
- **Light gauge fabrication** (bins, enclosures, covers)
- **Riveted or screwed joints**
- **Adhesive-bonded joints** in plastics

### Common Fastening Methods With Lap Join
- Rivets or blind rivets
- Self-drilling screws
- Pop rivets
- Adhesive (for plastics)
- Spot welding
- Folded / hammered seam (lock seam)

### Advantages
- Easier alignment during assembly — the overlap allows positional tolerance
- Self-supporting before fastening (pieces don't fall apart)
- Allows use of mechanical fasteners without weld prep

### Disadvantages
- Extra material cost (overlap material is additional to the net shape)
- Creates a step on the inside or outside surface
- Not suitable for pressure-bearing applications (unless seal-welded)

---

## Join Type 3: Flanged / Folded Edge

### Description
A flange allowance is added to the edge of the pattern. The extra material is folded over 90° to create a stiffening lip or a locking flange.

### Applications
- **Pittsburgh lock seam** (HVAC ductwork)
- **Grooved seam** (snap-lock duct)
- **Flanged connections** (where matching flanges are bolted together)
- Stiffening edges of hoppers and bins

### Flange Width
- Configured in the special properties panel
- Typical HVAC flange: 10–15mm
- Structural flange: 25–50mm

### Pattern Representation
- The fold line is shown as a dashed **bend line** on the flat pattern
- The flange material extends beyond the bend line
- Bend angle (90°) may be annotated on the bend line

---

## End Joins vs. Seam Joins

### Seam Join (Longitudinal)
- The join running along the **length** of the shape (e.g., the long seam of a cylinder)
- This is what's configured by the Join Type setting

### End Join (Circumferential)
- Where two sections join **end-to-end** (e.g., two elbow segments meeting)
- For segmented bends, each segment's top and bottom edges meet the adjacent segment
- End joins are typically butt welded in fabrication — PnS shows these as the cut profile at top and bottom of each segment

---

## Overlap Positioning on the 3D Model

When a lap join is selected, the **seam position** setting (in Special Properties) controls where the lap appears:
- Rotating the seam position changes which side of the finished piece the overlap appears on
- Example: for a pipe-to-pipe branch, you may want the seam on the "back" of the pipe, away from the visible face

---

## Summary Comparison

| Property | Butt Join | Lap Join | Flanged Edge |
|----------|-----------|----------|--------------|
| Extra material | None | Overlap amount | Flange width |
| Fastening | Welding | Rivets, screws, welding | Bolts, folded seam |
| Surface finish | Flush | Stepped | Stepped + bent |
| Typical use | Steel pipe / vessels | HVAC / light sheet | HVAC / enclosures |
| Fit-up difficulty | Harder (precise) | Easier (forgiving) | Medium |
| Pressure rating | High (when welded) | Low–medium | Low |

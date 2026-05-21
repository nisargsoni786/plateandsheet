# Feature 07 — Mass Properties & Materials Editor

The Mass Properties module provides area and weight calculations for the developed shape, along with a material database to support cost estimation.

---

## Overview

This module answers three practical questions:
1. **How much material** does this shape consume?
2. **How heavy** will the finished piece be?
3. **How much will it cost** to make?

---

## Area Calculations

Plate 'n' Sheet calculates two types of area for each shape:

### Rectangular Area
- The area of the **bounding rectangle** that encloses the flat pattern
- Represents the minimum sheet size needed (width × height)
- Useful for estimating material order quantity when cutting from standard sheet sizes
- Formula: `Rectangular Area = Bounding Width × Bounding Height`

### True Cut Area (Net Area)
- The **actual surface area** of the flat pattern itself — just the shape, not the rectangle
- Accounts for all curved edges and cutouts in the pattern
- More accurate for precise material usage calculations
- Represents the true amount of material consumed by the piece

### Example
For a cone frustum:
- Rectangular area might be 0.85 m²
- True cut area (just the cone sector) might be 0.62 m²
- The difference (0.23 m²) is scrap/offcut material

---

## Mass / Weight Calculation

### How It Works
1. The software uses the **True Cut Area** of the flat pattern
2. Multiplies by the **material thickness** (set in shape properties)
3. Multiplies by the **material density** (from the Materials Editor or entered manually)

```
Mass = True Cut Area × Thickness × Density
```

### Both Calculations Provided
- **Rectangular mass** — based on bounding rectangle area (worst-case / maximum material)
- **True cut mass** — based on actual pattern area (actual weight of finished piece)

---

## Materials Editor

The Materials Editor is a built-in database of materials with their densities. It allows you to:
- Select a material to automatically populate the density value
- Add custom materials
- Edit existing material entries

### Pre-Built Material Types
Common materials included:

| Material | Typical Density |
|----------|----------------|
| Mild Steel | 7,850 kg/m³ |
| Stainless Steel 304 | 7,930 kg/m³ |
| Stainless Steel 316 | 7,990 kg/m³ |
| Aluminium | 2,700 kg/m³ |
| Copper | 8,960 kg/m³ |
| Brass | 8,500 kg/m³ |
| PVC (Rigid) | 1,400 kg/m³ |
| Polypropylene | 920 kg/m³ |
| Polyethylene | 950 kg/m³ |

> The exact list may vary by version. The densities shown are typical values.

### Custom Materials
- Users can **add new materials** with a custom name and density value
- **Edit existing entries** to correct or adjust density values
- **Delete** materials no longer needed
- The database persists between sessions

### Selecting a Material
1. Open the Mass Properties panel
2. Click the material dropdown or browse the Materials Editor
3. Select the material — density auto-fills
4. Enter or confirm wall thickness
5. Results update immediately

---

## Cost Calculation

### Material Cost
- Enter a **price per unit weight** (e.g., $/kg or $/lb) or **price per unit area** (e.g., $/m²)
- The software multiplies by the calculated area or mass to give a **material cost estimate**
- Supports both weight-based and area-based pricing models

### Maintainable Price Database
- Material prices can be stored in the database alongside densities
- Update prices without changing the material properties
- Useful for estimating quotes over time as metal prices fluctuate

### Cost Output
The cost estimate is displayed alongside the mass and area values and can be included in the printed documentation or the pattern label.

---

## Using Mass Properties for Project Estimation

The feature is designed to help with quoting and procurement:

1. Create all shapes for a project
2. Record the mass and area for each shape
3. Sum up totals to estimate:
   - Total material weight (for purchasing)
   - Total sheet area (for cutting plan)
   - Total material cost (for quoting)

While PnS doesn't have a full project BOM (bill of materials) module, the per-shape data can be manually tallied or exported to a spreadsheet.

---

## Summary

| Output | Basis | Use |
|--------|-------|-----|
| Rectangular Area | Bounding box | Sheet order quantity |
| True Cut Area | Actual pattern | Accurate material usage |
| Rectangular Mass | Rect. area × thickness × density | Conservative weight estimate |
| True Cut Mass | Net area × thickness × density | Actual piece weight |
| Material Cost | Mass or area × unit price | Quoting, purchasing |

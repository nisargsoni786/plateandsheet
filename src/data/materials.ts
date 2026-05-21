export interface Material {
  id: string
  name: string
  density: number      // kg/m³
  pricePerKg: number   // USD/kg  (0 = not set)
}

export const DEFAULT_MATERIALS: Material[] = [
  { id: 'mild-steel',       name: 'Mild Steel',             density: 7850, pricePerKg: 0.80 },
  { id: 'stainless-304',    name: 'Stainless Steel 304',    density: 7930, pricePerKg: 3.50 },
  { id: 'stainless-316',    name: 'Stainless Steel 316',    density: 7980, pricePerKg: 5.00 },
  { id: 'galvanised-steel', name: 'Galvanised Steel',       density: 7850, pricePerKg: 1.10 },
  { id: 'aluminium-5052',   name: 'Aluminium 5052',         density: 2680, pricePerKg: 3.20 },
  { id: 'aluminium-6061',   name: 'Aluminium 6061',         density: 2700, pricePerKg: 3.80 },
  { id: 'copper',           name: 'Copper',                 density: 8960, pricePerKg: 9.50 },
  { id: 'brass',            name: 'Brass (CuZn37)',         density: 8500, pricePerKg: 7.00 },
  { id: 'titanium-gr2',     name: 'Titanium Grade 2',       density: 4510, pricePerKg: 35.0 },
  { id: 'inconel-625',      name: 'Inconel 625',            density: 8440, pricePerKg: 60.0 },
  { id: 'custom',           name: 'Custom',                 density: 7850, pricePerKg: 1.00 },
]

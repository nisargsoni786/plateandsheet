export type Units = 'mm' | 'in'

export type Flattenability = 'exact' | 'approximate' | 'multi-piece'

export interface Point2D {
  x: number
  y: number
}

export interface Point3D {
  x: number
  y: number
  z: number
}

export interface FlatPattern {
  outline: Point2D[]
  foldLines: [Point2D, Point2D][]
  seamLine: [Point2D, Point2D] | null
  boundingBox: { width: number; height: number }
}

export interface WireframeModel {
  edges: [Point3D, Point3D][]
}

// ── Shape parameter interfaces ────────────────────────────────────────────────

export interface ConeParams {
  baseDiameter: number
  topDiameter: number
  height: number
  offset: number
  thickness: number
}

export interface CylinderParams {
  diameter: number
  height: number
  thickness: number
  cutAngle: number  // oblique cut angle in degrees, 0 = straight
}

export interface ElbowParams {
  diameter: number
  bendRadius: number
  angle: number
  segments: number
  thickness: number
}

export interface TransitionParams {
  bottomWidth: number
  bottomDepth: number
  topWidth: number
  topDepth: number
  height: number
  offset: number
  thickness: number
}

export interface BranchParams {
  headerDiameter: number
  branchDiameter: number
  branchAngle: number
  thickness: number
}

export interface VesselEndParams {
  diameter: number
  crownRadius: number
  knuckleRadius: number
  style: 'flat' | 'dished' | 'hemispherical'
  thickness: number
  gores: number
}

export interface RectDuctParams {
  width: number
  depth: number
  height: number
  thickness: number
}

export interface RectElbowParams {
  width: number
  depth: number
  angle: number
  throatRadius: number
  thickness: number
}

// ── New shape params ──────────────────────────────────────────────────────────

export interface PrismParams {
  shapeType: 'prism'
  sides: number
  diameter: number
  height: number
  thickness: number
}

export interface PyramidParams {
  shapeType: 'pyramid'
  sides: number
  diameter: number
  height: number
  thickness: number
}

export interface PyramidFrustumParams {
  shapeType: 'pyramidFrustum'
  sides: number
  baseDiameter: number
  topDiameter: number
  height: number
  thickness: number
}

export interface OvalCylinderParams {
  shapeType: 'ovalCylinder'
  ovalWidth: number
  ovalDepth: number
  height: number
  thickness: number
}

export interface OvalToRoundParams {
  shapeType: 'ovalToRound'
  ovalWidth: number
  ovalDepth: number
  topDiameter: number
  height: number
  offset: number
  thickness: number
}

export interface OvalToOvalParams {
  shapeType: 'ovalToOval'
  bottomWidth: number
  bottomDepth: number
  topWidth: number
  topDepth: number
  height: number
  offset: number
  thickness: number
}

export interface HelicalParams {
  shapeType: 'helical'
  diameter: number
  pitchDiameter: number
  turns: number
  thickness: number
}

export interface TorisphericalEndParams {
  shapeType: 'torispherical'
  diameter: number
  knuckleRadius: number
  thickness: number
}

export interface SemiEllipticalEndParams {
  shapeType: 'semiElliptical'
  diameter: number
  depth: number
  thickness: number
}

export interface RectToConeParams {
  shapeType: 'rectToCone'
  bottomWidth: number
  bottomDepth: number
  topDiameter: number
  height: number
  offset: number
  thickness: number
}

export interface RectChuteParams {
  shapeType: 'rectChute'
  topWidth: number
  topDepth: number
  bottomWidth: number
  bottomDepth: number
  height: number
  topOffsetX: number
  topOffsetY: number
  thickness: number
}

export interface PolygonToRoundParams {
  shapeType: 'polygonToRound'
  sides: number
  polygonDiameter: number
  topDiameter: number
  height: number
  offset: number
  thickness: number
}

export interface OvalToRectParams {
  shapeType: 'ovalToRect'
  ovalWidth: number
  ovalDepth: number
  rectWidth: number
  rectDepth: number
  height: number
  offset: number
  thickness: number
}

export interface BreechesParams {
  shapeType: 'breeches'
  inletDiameter: number
  outletDiameter: number
  branchAngle: number
  height: number
  thickness: number
}

export interface OvalElbowParams {
  shapeType: 'ovalElbow'
  ovalWidth: number
  ovalDepth: number
  bendAngle: number
  bendRadius: number
  segments: number
  thickness: number
}

export interface TaperedHelicalParams {
  shapeType: 'taperedHelical'
  innerDiameter: number
  outerDiameter: number
  turns: number
  pitch: number
  thickness: number
}

export type ShapeParams =
  | ConeParams
  | CylinderParams
  | ElbowParams
  | TransitionParams
  | BranchParams
  | VesselEndParams
  | RectDuctParams
  | RectElbowParams
  | PrismParams
  | PyramidParams
  | PyramidFrustumParams
  | OvalCylinderParams
  | OvalToRoundParams
  | OvalToOvalParams
  | HelicalParams
  | TorisphericalEndParams
  | SemiEllipticalEndParams
  | RectToConeParams
  | RectChuteParams
  | PolygonToRoundParams
  | OvalToRectParams
  | BreechesParams
  | OvalElbowParams
  | TaperedHelicalParams

// ── Shape definition ──────────────────────────────────────────────────────────

export type ShapeId = string

export interface ShapeDefinition {
  id: ShapeId
  name: string
  description: string
  category: string
  subcategory: string
  flattenability: Flattenability
  defaultParams: ShapeParams
  paramLabels: Record<string, string>
  paramUnits: Record<string, string>
}

export interface AppState {
  selectedShape: ShapeDefinition | null
  params: ShapeParams | null
  units: Units
  activeView: '3d' | 'flat'
  activeTab: 'general' | 'special' | 'output'
}

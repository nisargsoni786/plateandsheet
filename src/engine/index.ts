import type {
  ShapeParams, FlatPattern, WireframeModel,
  ConeParams, CylinderParams, ElbowParams, TransitionParams,
  BranchParams, VesselEndParams, RectDuctParams, RectElbowParams,
  PrismParams, PyramidParams, PyramidFrustumParams,
  OvalCylinderParams, OvalToRoundParams, OvalToOvalParams,
  HelicalParams,
  TorisphericalEndParams, SemiEllipticalEndParams,
  RectChuteParams, RectToConeParams,
  PolygonToRoundParams,
  OvalToRectParams,
  BreechesParams,
  OvalElbowParams,
  TaperedHelicalParams,
} from '../types/shapes'
import { coneFlatPattern, coneWireframe } from './cone'
import { cylinderFlatPattern, cylinderWireframe } from './cylinder'
import { elbowFlatPattern, elbowWireframe } from './elbow'
import { transitionFlatPattern, transitionWireframe } from './transition'
import { branchFlatPattern, branchWireframe } from './branch'
import { vesselEndFlatPattern, vesselEndWireframe } from './vesselEnd'
import {
  torisphericalEndFlatPattern, torisphericalEndWireframe,
  semiEllipticalEndFlatPattern, semiEllipticalEndWireframe,
} from './vesselEnd'
import { rectDuctFlatPattern, rectDuctWireframe, rectElbowFlatPattern, rectElbowWireframe } from './rectDuct'
import {
  prismFlatPattern, prismWireframe,
  pyramidFlatPattern, pyramidWireframe,
  pyramidFrustumFlatPattern, pyramidFrustumWireframe,
} from './prism'
import {
  ovalCylinderFlatPattern, ovalCylinderWireframe,
  ovalToRoundFlatPattern, ovalToRoundWireframe,
  ovalToOvalFlatPattern, ovalToOvalWireframe,
  ovalToRectFlatPattern, ovalToRectWireframe,
} from './oval'
import { helicalFlatPattern, helicalWireframe } from './helical'
import { taperedHelicalFlatPattern, taperedHelicalWireframe } from './helical'
import { rectChuteFlatPattern, rectChuteWireframe, rectToConeFlatPattern, rectToConeWireframe } from './rectChute'
import { polygonToRoundFlatPattern, polygonToRoundWireframe } from './polygonToRound'
import { breechesFlatPattern, breechesWireframe } from './breeches'
import { ovalElbowFlatPattern, ovalElbowWireframe } from './ovalElbow'

const EMPTY_PATTERN: FlatPattern = { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
const EMPTY_WIRE: WireframeModel = { edges: [] }

function isCone(p: ShapeParams): p is ConeParams {
  return 'baseDiameter' in p && 'topDiameter' in p
}
function isCylinder(p: ShapeParams): p is CylinderParams {
  return 'diameter' in p && 'cutAngle' in p
}
function isElbow(p: ShapeParams): p is ElbowParams {
  return 'bendRadius' in p && 'segments' in p
}
function isTransition(p: ShapeParams): p is TransitionParams {
  return 'bottomWidth' in p && !('shapeType' in p)
}
function isBranch(p: ShapeParams): p is BranchParams {
  return 'headerDiameter' in p
}
function isVesselEnd(p: ShapeParams): p is VesselEndParams {
  return 'crownRadius' in p
}
function isRectElbow(p: ShapeParams): p is RectElbowParams {
  return 'throatRadius' in p
}
function isRectDuct(p: ShapeParams): p is RectDuctParams {
  return 'width' in p && 'depth' in p && 'height' in p && !('throatRadius' in p) && !('bottomWidth' in p)
}

// New shape type guards using shapeType discriminant
function isPrism(p: ShapeParams): p is PrismParams {
  return (p as PrismParams).shapeType === 'prism'
}
function isPyramid(p: ShapeParams): p is PyramidParams {
  return (p as PyramidParams).shapeType === 'pyramid'
}
function isPyramidFrustum(p: ShapeParams): p is PyramidFrustumParams {
  return (p as PyramidFrustumParams).shapeType === 'pyramidFrustum'
}
function isOvalCylinder(p: ShapeParams): p is OvalCylinderParams {
  return (p as OvalCylinderParams).shapeType === 'ovalCylinder'
}
function isOvalToRound(p: ShapeParams): p is OvalToRoundParams {
  return (p as OvalToRoundParams).shapeType === 'ovalToRound'
}
function isOvalToOval(p: ShapeParams): p is OvalToOvalParams {
  return (p as OvalToOvalParams).shapeType === 'ovalToOval'
}
function isHelical(p: ShapeParams): p is HelicalParams {
  return (p as HelicalParams).shapeType === 'helical'
}
function isTorispherical(p: ShapeParams): p is TorisphericalEndParams {
  return (p as TorisphericalEndParams).shapeType === 'torispherical'
}
function isSemiElliptical(p: ShapeParams): p is SemiEllipticalEndParams {
  return (p as SemiEllipticalEndParams).shapeType === 'semiElliptical'
}
function isRectChute(p: ShapeParams): p is RectChuteParams {
  return (p as RectChuteParams).shapeType === 'rectChute'
}
function isRectToCone(p: ShapeParams): p is RectToConeParams {
  return (p as RectToConeParams).shapeType === 'rectToCone'
}
function isPolygonToRound(p: ShapeParams): p is PolygonToRoundParams {
  return (p as PolygonToRoundParams).shapeType === 'polygonToRound'
}
function isOvalToRect(p: ShapeParams): p is OvalToRectParams {
  return (p as OvalToRectParams).shapeType === 'ovalToRect'
}
function isBreeches(p: ShapeParams): p is BreechesParams {
  return (p as BreechesParams).shapeType === 'breeches'
}
function isOvalElbow(p: ShapeParams): p is OvalElbowParams {
  return (p as OvalElbowParams).shapeType === 'ovalElbow'
}
function isTaperedHelical(p: ShapeParams): p is TaperedHelicalParams {
  return (p as TaperedHelicalParams).shapeType === 'taperedHelical'
}

export function computeFlatPattern(params: ShapeParams): FlatPattern {
  // Check shapeType-discriminated shapes first to avoid conflicts
  if (isPrism(params)) return prismFlatPattern(params)
  if (isPyramid(params)) return pyramidFlatPattern(params)
  if (isPyramidFrustum(params)) return pyramidFrustumFlatPattern(params)
  if (isOvalCylinder(params)) return ovalCylinderFlatPattern(params)
  if (isOvalToRound(params)) return ovalToRoundFlatPattern(params)
  if (isOvalToOval(params)) return ovalToOvalFlatPattern(params)
  if (isHelical(params)) return helicalFlatPattern(params)
  if (isTorispherical(params)) return torisphericalEndFlatPattern(params)
  if (isSemiElliptical(params)) return semiEllipticalEndFlatPattern(params)
  if (isRectChute(params)) return rectChuteFlatPattern(params)
  if (isRectToCone(params)) return rectToConeFlatPattern(params)
  if (isPolygonToRound(params)) return polygonToRoundFlatPattern(params)
  if (isOvalToRect(params)) return ovalToRectFlatPattern(params)
  if (isBreeches(params)) return breechesFlatPattern(params)
  if (isOvalElbow(params)) return ovalElbowFlatPattern(params)
  if (isTaperedHelical(params)) return taperedHelicalFlatPattern(params)
  // Legacy shapes (no shapeType discriminant)
  if (isCone(params)) return coneFlatPattern(params)
  if (isCylinder(params)) return cylinderFlatPattern(params)
  if (isElbow(params)) return elbowFlatPattern(params)
  if (isTransition(params)) return transitionFlatPattern(params)
  if (isBranch(params)) return branchFlatPattern(params)
  if (isVesselEnd(params)) return vesselEndFlatPattern(params)
  if (isRectElbow(params)) return rectElbowFlatPattern(params)
  if (isRectDuct(params)) return rectDuctFlatPattern(params)
  return EMPTY_PATTERN
}

export function computeWireframe(params: ShapeParams): WireframeModel {
  // Check shapeType-discriminated shapes first
  if (isPrism(params)) return prismWireframe(params)
  if (isPyramid(params)) return pyramidWireframe(params)
  if (isPyramidFrustum(params)) return pyramidFrustumWireframe(params)
  if (isOvalCylinder(params)) return ovalCylinderWireframe(params)
  if (isOvalToRound(params)) return ovalToRoundWireframe(params)
  if (isOvalToOval(params)) return ovalToOvalWireframe(params)
  if (isHelical(params)) return helicalWireframe(params)
  if (isTorispherical(params)) return torisphericalEndWireframe(params)
  if (isSemiElliptical(params)) return semiEllipticalEndWireframe(params)
  if (isRectChute(params)) return rectChuteWireframe(params)
  if (isRectToCone(params)) return rectToConeWireframe(params)
  if (isPolygonToRound(params)) return polygonToRoundWireframe(params)
  if (isOvalToRect(params)) return ovalToRectWireframe(params)
  if (isBreeches(params)) return breechesWireframe(params)
  if (isOvalElbow(params)) return ovalElbowWireframe(params)
  if (isTaperedHelical(params)) return taperedHelicalWireframe(params)
  // Legacy shapes
  if (isCone(params)) return coneWireframe(params)
  if (isCylinder(params)) return cylinderWireframe(params)
  if (isElbow(params)) return elbowWireframe(params)
  if (isTransition(params)) return transitionWireframe(params)
  if (isBranch(params)) return branchWireframe(params)
  if (isVesselEnd(params)) return vesselEndWireframe(params)
  if (isRectElbow(params)) return rectElbowWireframe(params)
  if (isRectDuct(params)) return rectDuctWireframe(params)
  return EMPTY_WIRE
}

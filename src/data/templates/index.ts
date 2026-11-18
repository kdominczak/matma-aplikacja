// Rejestr szablonów: który dział dostaje które szablony i ile wariantów każdego.
// Warianty są stałe (to samo id = ta sama treść i klucz) i działają w „Pudełku porażek”, powtórkach i statystykach jak zwykłe zadania.
import { closedVariants, openVariants, type ClosedTemplate, type ClosedVariant, type OpenTemplate, type OpenVariant } from "@/data/templates/engine";
import {
  absEquation,
  absInequality,
  linearInequality,
  logDifference,
  logSum,
  quadraticInequality,
  quadraticIntegers,
  rationalEquation,
  rationalRootCount,
  rootIdentity,
  smallestInteger,
  squareOfSum,
} from "@/data/templates/algebra";
import {
  circleCenter,
  circleRadius,
  exponentialBase,
  exponentialValue,
  isoscelesAngles,
  lawOfCosines,
  pythagoras,
  rhombusSide,
  shiftedValue,
  shiftVector,
  similarArea,
  triangleAreaSine,
} from "@/data/templates/funkcje-geometria";
import {
  binomialCoefficient,
  conditionalDice,
  derivativeValue,
  doubleAngle,
  localMinimum,
  pointLineDistance,
  polyRemainder,
  polyRootParameter,
  quadraticParameter,
  sequenceLimit,
  sineLaw,
} from "@/data/templates/rozszerzenie";
import {
  cubeFromDiagonal,
  doubleCone,
  fourTermSum,
  geometricRatio,
  integersInIntersection,
  medianMissing,
  originSymmetryLength,
  quadraticMonotonic,
  restorePrice,
  squareAtRoot,
  squareSequenceDifference,
  tangentFromRatio,
} from "@/data/templates/matura-2015";
import { chooseRoles, digitsNoZero, digitsWithZero, parityDigits } from "@/data/templates/kombinatoryka";
import {
  arithmeticSum,
  arithmeticTerm,
  fenceOptimization,
  inscribedAngle,
  linearZero,
  prismDiagonal,
  prismSurface,
  quadraticFromVertex,
} from "@/data/templates/otwarte";
import { linearTrueFalse, powersTrueFalse, segmentTrueFalse, sequenceTrueFalse, trigTrueFalse } from "@/data/templates/prawda-falsz";
import {
  absIntegerSum,
  arcsTriangle,
  circleGeneralRadius,
  distinctDigitsCount,
  exponentialEquation,
  inequalitySystemCount,
  linearFromTwoValues,
  logCombination,
  meanAfterAdding,
  powersOfTwo,
  productMaximum,
  pyramidVolume,
  quadraticIntegerCount,
  rationalCross,
  shiftedMinimum,
  symmetricSums,
  triangleAreaFromVertices,
  trigSquareSum,
  twoDice,
} from "@/data/templates/poziom-3";
import {
  centralInscribed,
  circleThroughPoint,
  graphLevelCount,
  graphValue,
  rectangleMaxArea,
  rightTriangleTrig,
  simpleQuadraticInequality,
  simpleRationalEquation,
  vertexCoordinates,
} from "@/data/templates/poziom-1-2";
import {
  basicCounting,
  bernoulliSixes,
  chordLength,
  circumcircleRadius,
  coneFromSlant,
  cubeVolumeSurface,
  cubicRoots,
  cuboidDiagonal,
  digitSumCount,
  geometricSeriesSum,
  incircleRadius,
  oneRootParameter,
  parallelLinesDistance,
  sqrtDifferenceLimit,
  tangentIntercept,
  trigExactValues,
  trigQuadraticCount,
  twoBallsAtOnce,
  twoSameSignRoots,
} from "@/data/templates/rozszerzenie-poziomy";
import {
  graphSignSet,
  inconsistentSystem,
  interceptTriangle,
  largestAngle,
  priceBeforeChanges,
  rhombusHeight,
  sumOfSquaresMinimum,
} from "@/data/templates/poziom-3-cd";
import { diceSum, divisibleDraw, divisibleOrOpen, gradesMean, statsTrueFalse, urn } from "@/data/templates/prawdopodobienstwo";
import { agesProblem, intersectLines, solveSystem, ticketsProblem } from "@/data/templates/uklady-rownan";

export interface GeneratedTasks {
  closed: ClosedVariant[];
  open: OpenVariant[];
}

/** Ile wariantów: ABCD – 8, P/F – 6 (mniej różnych układów prawdy), otwarte – 6. */
const ABCD = 8;
const TF = 6;
const OPEN = 6;

const SETS: Record<string, { closed?: [ClosedTemplate, number][]; open?: [OpenTemplate, number][] }> = {
  "potegi-i-pierwiastki": {
    closed: [
      [powersTrueFalse, TF],
      [restorePrice, ABCD],
      [powersOfTwo, ABCD],
    ],
    open: [[priceBeforeChanges, OPEN]],
  },
  logarytmy: {
    closed: [[logDifference, ABCD]],
    open: [
      [logSum, OPEN],
      [logCombination, OPEN],
    ],
  },
  "wartosc-bezwzgledna": {
    closed: [
      [absEquation, ABCD],
      [absInequality, ABCD],
    ],
    open: [[absIntegerSum, OPEN]],
  },
  "wzory-skroconego-mnozenia": {
    closed: [
      [squareOfSum, ABCD],
      [squareAtRoot, ABCD],
    ],
    open: [
      [rootIdentity, OPEN],
      [symmetricSums, OPEN],
    ],
  },
  "nierownosci-liniowe": {
    closed: [
      [linearInequality, ABCD],
      [integersInIntersection, ABCD],
    ],
    open: [
      [smallestInteger, OPEN],
      [inequalitySystemCount, OPEN],
    ],
  },
  "nierownosci-kwadratowe": {
    closed: [[quadraticInequality, ABCD]],
    open: [
      [quadraticIntegers, OPEN],
      [quadraticIntegerCount, OPEN],
      [simpleQuadraticInequality, OPEN],
    ],
  },
  "rownania-wymierne": {
    closed: [[rationalRootCount, ABCD]],
    open: [
      [rationalEquation, OPEN],
      [rationalCross, OPEN],
      [simpleRationalEquation, OPEN],
    ],
  },
  "wykres-funkcji": {
    open: [
      [graphValue, OPEN],
      [graphLevelCount, OPEN],
      [graphSignSet, OPEN],
    ],
  },
  "przeksztalcenia-wykresow": {
    closed: [[shiftVector, ABCD]],
    open: [
      [shiftedValue, OPEN],
      [shiftedMinimum, OPEN],
    ],
  },
  "funkcja-wykladnicza-i-logarytmiczna": {
    closed: [
      [exponentialValue, ABCD],
      [exponentialBase, ABCD],
    ],
    open: [[exponentialEquation, OPEN]],
  },
  "rownanie-okregu": {
    closed: [[circleCenter, ABCD]],
    open: [
      [circleRadius, OPEN],
      [circleGeneralRadius, OPEN],
      [circleThroughPoint, OPEN],
    ],
  },
  "twierdzenie-cosinusow": {
    open: [
      [triangleAreaSine, OPEN],
      [lawOfCosines, OPEN],
      [largestAngle, OPEN],
    ],
  },
  "trojkaty-i-czworokaty": {
    closed: [
      [pythagoras, ABCD],
      [isoscelesAngles, ABCD],
    ],
    open: [
      [similarArea, OPEN],
      [rhombusSide, OPEN],
      [rhombusHeight, OPEN],
    ],
  },
  "funkcja-liniowa": {
    closed: [[linearTrueFalse, TF]],
    open: [
      [linearZero, OPEN],
      [linearFromTwoValues, OPEN],
      [interceptTriangle, OPEN],
    ],
  },
  "uklady-rownan": {
    closed: [
      [solveSystem, ABCD],
      [intersectLines, ABCD],
    ],
    open: [
      [ticketsProblem, OPEN],
      [agesProblem, OPEN],
      [inconsistentSystem, OPEN],
    ],
  },
  ciagi: {
    closed: [
      [sequenceTrueFalse, TF],
      [squareSequenceDifference, ABCD],
      [fourTermSum, ABCD],
    ],
    open: [
      [arithmeticTerm, OPEN],
      [arithmeticSum, OPEN],
      [geometricRatio, OPEN],
    ],
  },
  "okrag-i-kolo": {
    closed: [[centralInscribed, ABCD]],
    open: [
      [inscribedAngle, OPEN],
      [arcsTriangle, OPEN],
    ],
  },
  "punkty-i-proste": {
    closed: [
      [segmentTrueFalse, TF],
      [originSymmetryLength, ABCD],
    ],
    open: [[triangleAreaFromVertices, OPEN]],
  },
  statystyka: {
    closed: [
      [statsTrueFalse, TF],
      [medianMissing, ABCD],
    ],
    open: [
      [gradesMean, OPEN],
      [meanAfterAdding, OPEN],
    ],
  },
  "funkcja-kwadratowa": {
    closed: [
      [quadraticMonotonic, ABCD],
      [vertexCoordinates, ABCD],
    ],
    open: [[quadraticFromVertex, OPEN]],
  },
  trygonometria: {
    closed: [
      [trigTrueFalse, TF],
      [rightTriangleTrig, ABCD],
    ],
    open: [
      [tangentFromRatio, OPEN],
      [trigSquareSum, OPEN],
    ],
  },
  "geometria-przestrzenna": {
    closed: [
      [cubeFromDiagonal, ABCD],
      [doubleCone, ABCD],
    ],
    open: [
      [prismDiagonal, OPEN],
      [prismSurface, OPEN],
      [pyramidVolume, OPEN],
    ],
  },
  optymalizacja: {
    open: [
      [fenceOptimization, OPEN],
      [productMaximum, OPEN],
      [rectangleMaxArea, OPEN],
      [sumOfSquaresMinimum, OPEN],
    ],
  },
  kombinatoryka: {
    closed: [
      [digitsNoZero, ABCD],
      [digitsWithZero, ABCD],
      [chooseRoles, ABCD],
      [parityDigits, 6],
      [distinctDigitsCount, 6],
    ],
  },
  prawdopodobienstwo: {
    closed: [
      [urn, ABCD],
      [diceSum, ABCD],
      [divisibleDraw, ABCD],
    ],
    open: [
      [divisibleOrOpen, OPEN],
      [twoDice, 8],
    ],
  },
  // ── matura rozszerzona ──
  "rz-wielomiany": {
    open: [
      [polyRemainder, OPEN],
      [polyRootParameter, OPEN],
      [cubicRoots, OPEN],
    ],
  },
  "rz-parametr": {
    open: [
      [quadraticParameter, OPEN],
      [oneRootParameter, OPEN],
      [twoSameSignRoots, OPEN],
    ],
  },
  "rz-granice": {
    open: [
      [sequenceLimit, OPEN],
      [sqrtDifferenceLimit, OPEN],
      [geometricSeriesSum, OPEN],
    ],
  },
  "rz-pochodna": {
    open: [
      [derivativeValue, OPEN],
      [localMinimum, OPEN],
      [tangentIntercept, OPEN],
    ],
  },
  "rz-trygonometria": {
    open: [
      [doubleAngle, OPEN],
      [trigExactValues, OPEN],
      [trigQuadraticCount, OPEN],
    ],
  },
  "rz-planimetria": {
    open: [
      [sineLaw, OPEN],
      [incircleRadius, OPEN],
      [circumcircleRadius, OPEN],
    ],
  },
  "rz-geometria-analityczna": {
    open: [
      [pointLineDistance, OPEN],
      [parallelLinesDistance, OPEN],
      [chordLength, OPEN],
    ],
  },
  "rz-stereometria": {
    open: [
      [cubeVolumeSurface, OPEN],
      [cuboidDiagonal, OPEN],
      [coneFromSlant, OPEN],
    ],
  },
  "rz-kombinatoryka": {
    open: [
      [binomialCoefficient, OPEN],
      [basicCounting, OPEN],
      [digitSumCount, OPEN],
    ],
  },
  "rz-prawdopodobienstwo": {
    open: [
      [conditionalDice, OPEN],
      [twoBallsAtOnce, OPEN],
      [bernoulliSixes, OPEN],
    ],
  },
};

const cache = new Map<string, GeneratedTasks>();

/** Warianty z szablonów dla działu (puste, gdy dział nie ma szablonów). */
export function generatedTasks(topicId: string): GeneratedTasks {
  const cached = cache.get(topicId);
  if (cached) return cached;
  const set = SETS[topicId] ?? {};
  const tasks = {
    closed: (set.closed ?? []).flatMap(([t, count]) => closedVariants(t, count)),
    open: (set.open ?? []).flatMap(([t, count]) => openVariants(t, count)),
  };
  cache.set(topicId, tasks);
  return tasks;
}

/** Wszystkie szablony (do testów). */
export const TEMPLATE_TOPICS = Object.keys(SETS);

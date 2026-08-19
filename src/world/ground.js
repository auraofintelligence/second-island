// Holding wet sand open long enough to cast a wall in it.
//
// The owner's correction, 19 August 2026: "speed of tunnelling doesnt matter to me. the tunnelling
// is arbitrary. the wall casting and energy to freeze the wet sand or hold the sand in place when
// all it wants to do is collapse is the objective function."
//
// So this file replaces the wrong objective. src/world/tunnels.js was built around advance rate and
// weeks to completion, which is the metric for boring rock. In saturated sand the machine is not the
// constraint. The ground is. It wants to close, and every metre has to be supported while it is open
// and lined before the support comes off.
//
// The three things that scale differently, which is why the earlier spoil-budget comparison was
// measuring the wrong side of the problem:
//
//   spoil            goes as D squared     a by-product
//   wall area        goes as D             the objective function
//   ground to hold   goes as D, roughly    the other half of the objective function
//
// For a fixed length of network, halving the bore quarters the spoil and only halves the wall. For a
// fixed quantity of spoil, a smaller bore buys more network and therefore MORE wall, not less. The
// two framings point opposite ways and this one is the one the owner named.
//
// Nothing here decides between freezing and pressure support. Both are modelled because he named
// both, and the inputs that separate them are site facts this repository does not hold.

// Physics. These are properties of water and quartz, not of this island, and they are not estimates.
export const PHYSICS = {
  latentHeatFusionWater_kJ_per_kg: 334,
  specificHeatWater_kJ_per_kgK: 4.18,
  specificHeatIce_kJ_per_kgK: 2.09,
  specificHeatQuartz_kJ_per_kgK: 0.83,
  densityWater_kg_per_m3: 1000,
  densityQuartzSolid_kg_per_m3: 2650
};

// Site facts this repository does not have. Every one of them changes the answer, and the first
// three change it by more than any engineering choice does. They are listed here rather than given
// placeholder values, because a placeholder in this file would be a fabricated foundation for every
// number downstream of it.
export const UNKNOWN_SITE_INPUTS = [
  { id: 'porosity', what: 'void fraction of the sand, which sets how much water there is to freeze',
    typicalRangeForDuneSand: [0.30, 0.45], note: 'NOT measured for this island' },
  { id: 'saturation', what: 'how much of that void is water rather than air, which depends on depth below the water table' },
  { id: 'waterTableDepth', what: 'above it the sand is damp and stands up; below it, it does not' },
  { id: 'groundTemperature', what: 'the sensible heat to remove before any ice forms' },
  { id: 'groundwaterVelocity', what: 'moving groundwater carries heat in and can defeat a freeze wall entirely' },
  { id: 'grading', what: 'grain size distribution, which decides whether the ground can be grouted at all' }
];

/**
 * Wall area and lining volume per metre of tunnel. This is the objective function's first half and
 * it is pure geometry, so it has no unknowns in it.
 */
export function wallPerMetre(boreM, liningThicknessM) {
  const circumference = Math.PI * boreM;
  return {
    boreM,
    liningThicknessM,
    wallAreaM2PerM: circumference,
    liningVolumeM3PerM: Math.PI * ((boreM / 2 + liningThicknessM) ** 2 - (boreM / 2) ** 2),
    spoilM3PerM: Math.PI * (boreM / 2) ** 2 * 1.15
  };
}

/**
 * Energy to freeze an annulus of saturated sand around the bore, per metre of tunnel.
 *
 * @param boreM              bore diameter
 * @param freezeThicknessM   radial thickness of the frozen ring
 * @param porosity           void fraction, 0 to 1. NOT known for this island.
 * @param saturation         fraction of void that is water, 0 to 1
 * @param groundTempC        starting ground temperature
 * @param targetTempC        temperature the frozen ring is taken to
 * @param copRefrigeration   coefficient of performance of the plant. Thermodynamic work is the heat
 *                           removed divided by this, and at these temperatures it is well below 1
 *                           for a single stage, so it is an input rather than an assumption.
 */
export function freezeEnergyPerMetre({
  boreM, freezeThicknessM, porosity, saturation = 1,
  groundTempC, targetTempC, copRefrigeration
}) {
  const rOuter = boreM / 2 + freezeThicknessM;
  const rInner = boreM / 2;
  const annulusM3PerM = Math.PI * (rOuter ** 2 - rInner ** 2);

  const waterM3 = annulusM3PerM * porosity * saturation;
  const waterKg = waterM3 * PHYSICS.densityWater_kg_per_m3;
  const solidM3 = annulusM3PerM * (1 - porosity);
  const solidKg = solidM3 * PHYSICS.densityQuartzSolid_kg_per_m3;

  const coolWater = waterKg * PHYSICS.specificHeatWater_kJ_per_kgK * Math.max(0, groundTempC - 0);
  const freeze = waterKg * PHYSICS.latentHeatFusionWater_kJ_per_kg;
  const coolIce = waterKg * PHYSICS.specificHeatIce_kJ_per_kgK * Math.max(0, 0 - targetTempC);
  const coolSolid = solidKg * PHYSICS.specificHeatQuartz_kJ_per_kgK * Math.max(0, groundTempC - targetTempC);

  const heatRemoved_kJ = coolWater + freeze + coolIce + coolSolid;
  const work_kJ = copRefrigeration ? heatRemoved_kJ / copRefrigeration : null;

  return {
    annulusM3PerM,
    waterKgPerM: waterKg,
    breakdown_kJ_per_m: {
      coolingWaterToZero: coolWater,
      latentHeatOfFusion: freeze,
      coolingIceToTarget: coolIce,
      coolingTheSandItself: coolSolid
    },
    latentShareOfHeat: freeze / heatRemoved_kJ,
    heatRemoved_kJ_per_m: heatRemoved_kJ,
    heatRemoved_kWh_per_m: heatRemoved_kJ / 3600,
    plantWork_kWh_per_m: work_kJ === null ? null : work_kJ / 3600,
    holdingLoadNote: 'This is the energy to form the ring once. Holding it costs again, continuously, '
      + 'against heat conducted in from the surrounding ground and carried in by any groundwater '
      + 'movement, until the lining is cast and cured and the ring can be let go. Hold time and '
      + 'groundwater velocity are not in this repository and the holding load cannot be computed '
      + 'without them.'
  };
}

/**
 * The other way he named: hold the sand in place rather than freeze it. Face and radial support by
 * pressure, which is what a closed-face machine does, is a pumping problem rather than a
 * refrigeration one. The support pressure has to at least balance the water pressure at depth plus
 * the earth pressure, so it is set by how deep the tunnel is below the water table.
 */
export function supportPressurePerMetre({ boreM, depthBelowWaterTableM, earthPressureCoefficient }) {
  const waterPressure_kPa = PHYSICS.densityWater_kg_per_m3 * 9.80665 * depthBelowWaterTableM / 1000;
  const faceAreaM2 = Math.PI * (boreM / 2) ** 2;
  return {
    boreM,
    depthBelowWaterTableM,
    waterPressure_kPa,
    earthPressureCoefficient,
    minimumFacePressure_kPa: earthPressureCoefficient === undefined ? null
      : waterPressure_kPa * (1 + earthPressureCoefficient),
    faceAreaM2,
    faceForce_kN: earthPressureCoefficient === undefined ? null
      : waterPressure_kPa * (1 + earthPressureCoefficient) * faceAreaM2,
    note: 'Pressure support has no phase change in it, so its energy is compression and pumping and '
      + 'is orders below a freeze for the same ground. What it costs instead is that the pressure '
      + 'must never lapse, and the earth pressure coefficient for this island sand is not known here.'
  };
}

/**
 * Advance rate, which in sand is not a cutting rate.
 *
 * The owner, 19 August 2026: "you can technically tunnel at the pace a vacuum pump can suck the
 * sand out, or a conveyor can remove it."
 *
 * There is nothing to grind. Advance is spoil removal throughput divided by cross-section, so the
 * same pump drives a small bore far faster than a large one, by the square of the ratio. And that
 * is exactly why the wall is the objective function: removal is cheap enough to outrun the ability
 * to line what has been opened. The binding rate is whichever of the two is slower, and in sand it
 * is the lining.
 *
 * @param boreM
 * @param removalRateM3PerHour   what the vacuum or conveyor moves
 * @param liningRateM2PerHour    what the wall casting achieves, in square metres of wall
 * @param hoursPerWeek
 */
export function advance({ boreM, removalRateM3PerHour, liningRateM2PerHour, hoursPerWeek = 168 }) {
  const areaM2 = Math.PI * (boreM / 2) ** 2;
  const wallM2PerM = Math.PI * boreM;
  const loose = areaM2 * 1.15; // spoil bulks, and the pump moves loose sand not packed sand

  const removalLimitedMPerHour = removalRateM3PerHour === undefined ? null : removalRateM3PerHour / loose;
  const liningLimitedMPerHour = liningRateM2PerHour === undefined ? null : liningRateM2PerHour / wallM2PerM;
  const rates = [removalLimitedMPerHour, liningLimitedMPerHour].filter((r) => r !== null);
  const bindingMPerHour = rates.length ? Math.min(...rates) : null;

  return {
    boreM,
    faceAreaM2: areaM2,
    wallAreaM2PerM: wallM2PerM,
    removalLimitedMPerHour,
    liningLimitedMPerHour,
    bindingMPerHour,
    bindingConstraint: bindingMPerHour === null ? 'not enough inputs'
      : removalLimitedMPerHour === bindingMPerHour ? 'removal' : 'lining',
    metresPerWeek: bindingMPerHour === null ? null : bindingMPerHour * hoursPerWeek,
    hoursPerWeek
  };
}

/** What removal throughput a stated advance implies, which is the question in reverse. */
export function removalImpliedBy({ boreM, metresPerWeek, hoursPerWeek = 168 }) {
  const loose = Math.PI * (boreM / 2) ** 2 * 1.15;
  const mPerHour = metresPerWeek / hoursPerWeek;
  return { boreM, metresPerWeek, hoursPerWeek, m3PerHour: mPerHour * loose, m3PerWeek: metresPerWeek * loose };
}

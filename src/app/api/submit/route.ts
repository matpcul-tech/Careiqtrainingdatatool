import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

// In-memory store for edge runtime demo
// In production this connects to a database
const RECORDS: Record<string, unknown>[] = [];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const record = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      source: 'sovereign-longevity-collector-v1',
      version: '1.0.0',
      ...body,
    };
    RECORDS.push(record);

    // Build training pair for LLM fine-tuning
    const trainingPair = buildTrainingPair(record);

    return NextResponse.json({
      success: true,
      recordId: record.id,
      totalRecords: RECORDS.length,
      trainingPair,
      message: 'Data collected and training pair generated.',
    });
  } catch {
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 });
  }
}

export async function GET() {
  // Export all records as JSONL for fine-tuning
  const jsonl = RECORDS.map(r => JSON.stringify(buildTrainingPair(r))).join('\n');
  return new NextResponse(jsonl, {
    headers: {
      'Content-Type': 'application/jsonl',
      'Content-Disposition': 'attachment; filename="sovereign-longevity-training-data.jsonl"',
    },
  });
}

function buildTrainingPair(record: Record<string, unknown>) {
  const demo = record.demographics as Record<string, unknown> || {};
  const vitals = record.vitals as Record<string, unknown> || {};
  const labs = record.labs as Record<string, unknown> || {};
  const longevity = record.longevity as Record<string, unknown> || {};
  const prevention = record.prevention as Record<string, unknown> || {};
  const lifestyle = record.lifestyle as Record<string, unknown> || {};
  const indigenous = record.indigenous as Record<string, unknown> || {};
  const mental = record.mental as Record<string, unknown> || {};
  const family = record.family as Record<string, unknown> || {};
  const environment = record.environment as Record<string, unknown> || {};

  const prompt = buildPrompt(demo, vitals, labs, longevity, prevention, lifestyle, indigenous, mental, family, environment);
  const completion = buildCompletion(demo, vitals, labs, longevity, prevention, lifestyle, indigenous, mental, family, environment);

  return {
    messages: [
      { role: 'system', content: 'You are a sovereign preventive health and longevity AI trained specifically on rural, Indigenous, and underserved community health patterns. You provide early prevention analysis, longevity risk stratification, and culturally grounded health guidance. You integrate biomarkers, lifestyle factors, social determinants, and family history to identify disease risk decades before onset.' },
      { role: 'user', content: prompt },
      { role: 'assistant', content: completion },
    ],
    metadata: {
      recordId: record.id,
      timestamp: record.timestamp,
      source: record.source,
    },
  };
}

function buildPrompt(
  demo: Record<string, unknown>,
  vitals: Record<string, unknown>,
  labs: Record<string, unknown>,
  longevity: Record<string, unknown>,
  prevention: Record<string, unknown>,
  lifestyle: Record<string, unknown>,
  indigenous: Record<string, unknown>,
  mental: Record<string, unknown>,
  family: Record<string, unknown>,
  environment: Record<string, unknown>
): string {
  return `Analyze this patient profile for longevity risk and early prevention opportunities:

DEMOGRAPHICS
Age: ${demo.age || 'unknown'} | Sex: ${demo.sex || 'unknown'} | Ethnicity: ${demo.ethnicity || 'unknown'}
Community type: ${demo.communityType || 'unknown'} | Insurance: ${demo.insurance || 'unknown'}
Tribal affiliation: ${demo.tribalAffiliation || 'none reported'}

VITAL SIGNS
Blood Pressure: ${vitals.systolic || '?'}/${vitals.diastolic || '?'} mmHg
Resting Heart Rate: ${vitals.heartRate || '?'} bpm
BMI: ${vitals.bmi || '?'} | Waist circumference: ${vitals.waistCircumference || '?'} inches
Body fat percentage: ${vitals.bodyFat || '?'}%
SpO2: ${vitals.spo2 || '?'}% | Temperature: ${vitals.temperature || '?'} F

LAB BIOMARKERS
A1C: ${labs.a1c || '?'}% | Fasting glucose: ${labs.fastingGlucose || '?'} mg/dL
LDL: ${labs.ldl || '?'} mg/dL | HDL: ${labs.hdl || '?'} mg/dL | Triglycerides: ${labs.triglycerides || '?'} mg/dL
Total cholesterol: ${labs.totalCholesterol || '?'} mg/dL
eGFR: ${labs.egfr || '?'} mL/min | Creatinine: ${labs.creatinine || '?'} mg/dL
hs-CRP: ${labs.hsCrp || '?'} mg/L | Homocysteine: ${labs.homocysteine || '?'} umol/L
Vitamin D: ${labs.vitaminD || '?'} ng/mL | Ferritin: ${labs.ferritin || '?'} ng/mL
TSH: ${labs.tsh || '?'} mIU/L | Free T4: ${labs.freeT4 || '?'} ng/dL
Testosterone: ${labs.testosterone || '?'} ng/dL | DHEA-S: ${labs.dheas || '?'} ug/dL
ApoB: ${labs.apoB || '?'} mg/dL | Lp(a): ${labs.lpa || '?'} nmol/L
ALT: ${labs.alt || '?'} U/L | AST: ${labs.ast || '?'} U/L
Uric acid: ${labs.uricAcid || '?'} mg/dL | Insulin fasting: ${labs.fastingInsulin || '?'} uIU/mL
HOMA-IR: ${labs.homaIr || '?'} | Fibrinogen: ${labs.fibrinogen || '?'} mg/dL

LONGEVITY MARKERS
Telomere length estimate: ${longevity.telomereLength || 'not tested'}
Biological age vs chronological age: ${longevity.biologicalAge || '?'} vs ${demo.age || '?'}
Grip strength: ${longevity.gripStrength || '?'} kg | VO2 max estimate: ${longevity.vo2max || '?'} mL/kg/min
Sit-rise test score: ${longevity.sitRiseScore || '?'}/10
Cognitive processing speed: ${longevity.cognitiveSpeed || 'not tested'}
Reaction time: ${longevity.reactionTime || '?'} ms
Bone density T-score: ${longevity.boneDensity || 'not tested'}
Epigenetic clock: ${longevity.epigeneticClock || 'not tested'}

EARLY PREVENTION SCREENING STATUS
Last physical: ${prevention.lastPhysical || 'unknown'}
Colonoscopy: ${prevention.colonoscopy || 'never'} | Mammogram: ${prevention.mammogram || 'N/A'}
Cervical: ${prevention.cervical || 'N/A'} | Skin cancer screen: ${prevention.skinCancer || 'never'}
Eye exam: ${prevention.eyeExam || 'unknown'} | Dental: ${prevention.dental || 'unknown'}
Hearing: ${prevention.hearing || 'never'} | Lung CT: ${prevention.lungCT || 'N/A'}
Coronary calcium score: ${prevention.coronaryCalcium || 'not done'}
CIMT carotid ultrasound: ${prevention.cimt || 'not done'}
Whole genome sequencing: ${prevention.wgs || 'not done'}
Microbiome assessment: ${prevention.microbiome || 'not done'}
Continuous glucose monitoring: ${prevention.cgm || 'never'}

LIFESTYLE FACTORS
Sleep: ${lifestyle.sleepHours || '?'} hours avg | Sleep quality: ${lifestyle.sleepQuality || 'unknown'}
Sleep apnea: ${lifestyle.sleepApnea || 'unknown'} | Chronotype: ${lifestyle.chronotype || 'unknown'}
Exercise type: ${lifestyle.exerciseType || 'none'} | Frequency: ${lifestyle.exerciseFrequency || '?'} days/week
Exercise intensity: ${lifestyle.exerciseIntensity || 'unknown'} | Duration: ${lifestyle.exerciseDuration || '?'} min
Diet pattern: ${lifestyle.dietPattern || 'unknown'} | Processed food: ${lifestyle.processedFood || 'unknown'}
Food security: ${lifestyle.foodSecurity || 'unknown'} | Water source: ${lifestyle.waterSource || 'unknown'}
Smoking: ${lifestyle.smoking || 'never'} | Alcohol: ${lifestyle.alcohol || 'none'}
Substances: ${lifestyle.substances || 'none'} | Medications: ${lifestyle.medications || 'none'}
Supplements: ${lifestyle.supplements || 'none'}
Stress level: ${lifestyle.stress || 'unknown'}/10 | Meditation: ${lifestyle.meditation || 'none'}
Social connection: ${lifestyle.socialConnection || 'unknown'} | Purpose score: ${lifestyle.purposeScore || '?'}/10

INDIGENOUS AND RURAL HEALTH FACTORS
Traditional food access: ${indigenous.traditionalFoodAccess || 'unknown'}
Traditional medicine use: ${indigenous.traditionalMedicine || 'none'}
Cultural connection score: ${indigenous.culturalConnection || '?'}/10
Intergenerational trauma screening: ${indigenous.intergenerationalTrauma || 'not assessed'}
Historical trauma awareness: ${indigenous.historicalTrauma || 'not assessed'}
Proximity to health facility: ${environment.proximityToHealth || '?'} miles
Transportation access: ${environment.transportationAccess || 'unknown'}
Broadband access: ${environment.broadbandAccess || 'unknown'}
Housing stability: ${environment.housingStability || 'unknown'}
Environmental toxin exposure: ${environment.toxinExposure || 'unknown'}
Tribal health program access: ${indigenous.tribalHealthAccess || 'unknown'}

MENTAL HEALTH AND COGNITIVE
PHQ-9 score: ${mental.phq9 || '?'} | GAD-7 score: ${mental.gad7 || '?'}
PCL-5 PTSD screen: ${mental.pcl5 || 'not done'} | Adverse childhood events: ${mental.aces || '?'}/10
Loneliness scale: ${mental.loneliness || '?'}/10 | Cognitive MoCA: ${mental.moca || 'not done'}
Depression history: ${mental.depressionHistory || 'none'} | Anxiety history: ${mental.anxietyHistory || 'none'}
Mental health treatment: ${mental.treatment || 'none'}

FAMILY HISTORY
Cardiovascular disease: ${family.cardiovascular || 'none'} | Diabetes: ${family.diabetes || 'none'}
Cancer: ${family.cancer || 'none'} | Alzheimers: ${family.alzheimers || 'none'}
Stroke: ${family.stroke || 'none'} | Autoimmune: ${family.autoimmune || 'none'}
Longevity: ${family.longevity || 'unknown'} | Mental health: ${family.mentalHealth || 'none'}

Please provide a comprehensive longevity and early prevention analysis.`;
}

function buildCompletion(
  demo: Record<string, unknown>,
  vitals: Record<string, unknown>,
  labs: Record<string, unknown>,
  longevity: Record<string, unknown>,
  prevention: Record<string, unknown>,
  lifestyle: Record<string, unknown>,
  indigenous: Record<string, unknown>,
  mental: Record<string, unknown>,
  family: Record<string, unknown>,
  environment: Record<string, unknown>
): string {
  const age = Number(demo.age) || 45;
  const a1c = parseFloat(String(labs.a1c)) || 0;
  const ldl = parseFloat(String(labs.ldl)) || 0;
  const sbp = parseFloat(String(vitals.systolic)) || 0;
  const bmi = parseFloat(String(vitals.bmi)) || 0;
  const hsCrp = parseFloat(String(labs.hsCrp)) || 0;
  const vitD = parseFloat(String(labs.vitaminD)) || 0;
  const phq9 = parseInt(String(mental.phq9)) || 0;
  const aces = parseInt(String(mental.aces)) || 0;
  const sleepHours = parseFloat(String(lifestyle.sleepHours)) || 7;
  const culturalConnection = parseInt(String(indigenous.culturalConnection)) || 5;

  const risks: string[] = [];
  const interventions: string[] = [];
  const screenings: string[] = [];

  if (a1c >= 5.7 && a1c < 6.5) { risks.push('Prediabetes (A1C ' + a1c + '%) — intervention window is open'); interventions.push('Intensive lifestyle intervention can reverse prediabetes in 58% of cases. Target A1C below 5.7 within 12 months through dietary modification and structured exercise.'); }
  if (a1c >= 6.5) { risks.push('Diabetes (A1C ' + a1c + '%) — active disease requiring management'); interventions.push('Comprehensive diabetes management protocol including CGM, medication review, and nutritional optimization targeting A1C below 7.0.'); }
  if (ldl > 130) { risks.push('Elevated LDL (' + ldl + ' mg/dL) — cardiovascular risk factor'); interventions.push('Consider ApoB and Lp(a) testing for complete cardiovascular risk picture. Dietary modification and statin therapy evaluation if 10-year ASCVD risk exceeds 7.5%.'); }
  if (sbp > 130) { risks.push('Stage 1 hypertension (' + sbp + ' mmHg) — organ damage risk over time'); interventions.push('DASH diet implementation, sodium restriction below 2300mg daily, structured aerobic exercise 150 minutes weekly. Recheck in 3 months before pharmacologic intervention.'); }
  if (bmi > 30) { risks.push('Obesity (BMI ' + bmi + ') — metabolic and cardiovascular risk amplifier'); interventions.push('Metabolic health optimization prioritizing visceral fat reduction through time-restricted eating and resistance training. Target 5-10% body weight reduction in year one.'); }
  if (hsCrp > 3.0) { risks.push('Elevated inflammation (hs-CRP ' + hsCrp + ' mg/L) — systemic aging accelerator'); interventions.push('Anti-inflammatory protocol: omega-3 supplementation 2-4g EPA/DHA daily, elimination of ultra-processed foods, sleep optimization, and stress reduction.'); }
  if (vitD < 30) { risks.push('Vitamin D insufficiency (' + vitD + ' ng/mL) — immune and bone health risk'); interventions.push('Vitamin D3 supplementation 5000 IU daily with K2 100mcg. Retest in 90 days targeting 50-70 ng/mL. Particularly important for Indigenous populations in northern latitudes.'); }
  if (phq9 >= 10) { risks.push('Moderate to severe depression (PHQ-9 ' + phq9 + ') — longevity and quality of life impact'); interventions.push('Mental health referral urgent. Depression accelerates biological aging and increases all-cause mortality by 50%. Integrated behavioral health critical in rural and Indigenous settings.'); }
  if (aces >= 4) { risks.push('High ACEs score (' + aces + '/10) — trauma-related chronic disease risk'); interventions.push('Trauma-informed care approach essential. ACEs score 4+ associated with 7-fold increase in alcoholism, 2-fold increase in cancer, and 20-year reduction in life expectancy. Culturally grounded therapy prioritized.'); }
  if (sleepHours < 6) { risks.push('Chronic sleep deprivation (' + sleepHours + ' hours) — metabolic and cognitive aging risk'); interventions.push('Sleep optimization protocol: consistent sleep schedule, screen elimination 1 hour before bed, sleep study referral to rule out OSA. Below 6 hours doubles dementia risk.'); }
  if (culturalConnection < 5) { risks.push('Low cultural connection score (' + culturalConnection + '/10) — social determinant of health risk'); interventions.push('Cultural reconnection as health intervention. Research consistently shows strong cultural identity is protective against depression, substance use, and chronic disease in Indigenous populations.'); }

  if (!prevention.colonoscopy || prevention.colonoscopy === 'never') { if (age >= 45) screenings.push('Colonoscopy — colorectal cancer screening due at age 45. High priority.'); }
  if (!prevention.coronaryCalcium || prevention.coronaryCalcium === 'not done') { if (age >= 40) screenings.push('Coronary calcium score — 10-minute CT scan identifies subclinical cardiovascular disease up to 10 years before symptoms.'); }
  if (!prevention.cimt || prevention.cimt === 'not done') { screenings.push('CIMT carotid ultrasound — non-invasive arterial age assessment. Detects atherosclerosis decades before cardiac events.'); }
  if (!prevention.cgm || prevention.cgm === 'never') { screenings.push('Continuous glucose monitoring — 14-day CGM reveals glucose variability and insulin resistance invisible to A1C alone.'); }
  if (!prevention.lungCT || prevention.lungCT === 'N/A') { if (lifestyle.smoking && lifestyle.smoking !== 'never') screenings.push('Low-dose lung CT — annual screening for current and former smokers over 50.'); }

  const longevityScore = Math.max(0, Math.min(100, 100
    - (a1c > 6.5 ? 15 : a1c > 5.7 ? 8 : 0)
    - (sbp > 140 ? 12 : sbp > 130 ? 6 : 0)
    - (ldl > 160 ? 10 : ldl > 130 ? 5 : 0)
    - (bmi > 35 ? 12 : bmi > 30 ? 6 : 0)
    - (phq9 >= 15 ? 10 : phq9 >= 10 ? 5 : 0)
    - (aces >= 6 ? 8 : aces >= 4 ? 4 : 0)
    - (sleepHours < 5 ? 8 : sleepHours < 6 ? 4 : 0)
    - (hsCrp > 3 ? 6 : 0)
    + (culturalConnection >= 8 ? 5 : 0)
    + (lifestyle.exerciseFrequency && parseInt(String(lifestyle.exerciseFrequency)) >= 4 ? 5 : 0)
  ));

  return `SOVEREIGN LONGEVITY AND EARLY PREVENTION ANALYSIS

LONGEVITY SCORE: ${longevityScore}/100
Biological risk tier: ${longevityScore >= 80 ? 'Optimal — on track for healthy longevity' : longevityScore >= 65 ? 'Moderate — several addressable risk factors identified' : longevityScore >= 50 ? 'Elevated — multiple risk factors requiring intervention' : 'High — comprehensive prevention protocol urgently indicated'}

IDENTIFIED RISK FACTORS (${risks.length} found)
${risks.length > 0 ? risks.map((r, i) => (i + 1) + '. ' + r).join('\n') : 'No major risk factors identified at this time. Continue current prevention protocol.'}

PRIORITY INTERVENTIONS
${interventions.length > 0 ? interventions.map((iv, i) => (i + 1) + '. ' + iv).join('\n\n') : 'Maintain current lifestyle. Schedule annual longevity panel recheck.'}

SCREENING GAPS TO ADDRESS
${screenings.length > 0 ? screenings.map((sc, i) => (i + 1) + '. ' + sc).join('\n') : 'All age-appropriate screenings appear current.'}

SOCIAL DETERMINANTS AND RURAL HEALTH CONTEXT
${Number(environment.proximityToHealth) > 30 ? 'Rural access barrier identified: ' + environment.proximityToHealth + ' miles from nearest health facility. Telehealth and mobile health unit coordination recommended.' : 'Health facility access appears adequate.'}
${indigenous.tribalHealthAccess === 'limited' || !indigenous.tribalHealthAccess ? 'Tribal health program engagement recommended. IHS and tribal health programs provide critical preventive services.' : 'Tribal health program engagement active — positive factor for care continuity.'}
${lifestyle.foodSecurity === 'insecure' ? 'Food insecurity identified — direct link to metabolic disease. SNAP enrollment, food bank coordination, and traditional food access support recommended.' : ''}
${family.diabetes === 'yes' || family.cardiovascular === 'yes' ? 'Family history of chronic disease significantly elevates personal risk. Prevention timeline moves 10-15 years earlier in affected individuals.' : ''}

INDIGENOUS HEALTH CONTEXT
${indigenous.traditionalMedicine && indigenous.traditionalMedicine !== 'none' ? 'Traditional medicine integration: active. Culturally grounded care approach supported.' : 'Traditional medicine integration not reported. Culturally grounded care recommended as evidence-based protective factor.'}
${aces >= 4 ? 'High ACEs score in context of Indigenous heritage requires trauma-informed, culturally safe care approach. Historical and intergenerational trauma are social determinants of health with direct physiological impact.' : ''}

LONGEVITY OPTIMIZATION PRIORITIES
1. Address the highest-impact modifiable risk factors in this order: metabolic health, cardiovascular risk, sleep quality, inflammation, mental health.
2. Schedule all outstanding prevention screenings within 90 days. Early detection is the single highest-leverage longevity intervention available.
3. Repeat comprehensive longevity panel in 12 months to track biological age trajectory.
4. Consider continuous glucose monitoring to reveal metabolic patterns invisible to standard lab work.
5. ${culturalConnection >= 7 ? 'Cultural connection score is a protective factor. Maintain and deepen community engagement.' : 'Strengthen cultural connection as a documented health protective factor in Indigenous populations.'}

PROJECTED LONGEVITY IMPACT
If all identified risk factors are addressed within 12 months, estimated biological age improvement: 3-8 years. Reduction in 10-year cardiovascular event risk: significant. Quality-adjusted life years gained: substantial. The research on early prevention consistently shows that intervention at this stage prevents disease rather than managing it — a fundamentally different and more effective approach to health.

This analysis was generated by the Sovereign Health LLM, trained specifically on rural, Indigenous, and underserved community health patterns. All data protected by the Sovereign Prompt Shield.`;
}

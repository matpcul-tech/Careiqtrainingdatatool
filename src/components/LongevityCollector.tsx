'use client';
import { useState, useCallback } from 'react';

// ── TYPES ─────────────────────────────────────────────────────────────────────
type Section = 'demographics'|'vitals'|'labs'|'longevity'|'prevention'|'lifestyle'|'indigenous'|'mental'|'family'|'environment';
interface FormData { [key: string]: string | number; }
interface AnalysisResult { longevityScore: number; risks: string[]; interventions: string[]; screenings: string[]; completion: string; }

// ── CONSTANTS ─────────────────────────────────────────────────────────────────
const T = "'DM Mono',monospace";
const O = "'Outfit',sans-serif";
const P = "'Playfair Display',serif";

const SECTIONS: { id: Section; label: string; icon: string; color: string; desc: string }[] = [
  { id: 'demographics', label: 'Demographics', icon: '👤', color: '#00d4b8', desc: 'Patient identity and community context' },
  { id: 'vitals', label: 'Vital Signs', icon: '💓', color: '#e8526e', desc: 'Blood pressure, BMI, heart rate, SpO2' },
  { id: 'labs', label: 'Biomarkers', icon: '🧪', color: '#8060cc', desc: 'Full lab panel including longevity markers' },
  { id: 'longevity', label: 'Longevity Markers', icon: '⏳', color: '#d4a843', desc: 'Biological age, VO2 max, grip strength, cognition' },
  { id: 'prevention', label: 'Prevention Screening', icon: '🔬', color: '#00d4b8', desc: 'Screening history and gaps' },
  { id: 'lifestyle', label: 'Lifestyle Factors', icon: '🌿', color: '#4ade80', desc: 'Sleep, exercise, diet, stress, substances' },
  { id: 'indigenous', label: 'Cultural and Tribal', icon: '🦅', color: '#d4a843', desc: 'Indigenous health factors and cultural connection' },
  { id: 'mental', label: 'Mental Health', icon: '🧠', color: '#8060cc', desc: 'PHQ-9, GAD-7, ACEs, cognitive screening' },
  { id: 'family', label: 'Family History', icon: '👪', color: '#e8526e', desc: 'Hereditary disease risk factors' },
  { id: 'environment', label: 'Social Determinants', icon: '🏘️', color: '#4ade80', desc: 'Rural access, housing, food security, toxins' },
];

const FIELDS: Record<Section, { key: string; label: string; type: string; options?: string[]; unit?: string; placeholder?: string }[]> = {
  demographics: [
    { key: 'age', label: 'Age', type: 'number', unit: 'years', placeholder: '45' },
    { key: 'sex', label: 'Biological Sex', type: 'select', options: ['Male','Female','Intersex','Prefer not to say'] },
    { key: 'ethnicity', label: 'Ethnicity', type: 'select', options: ['American Indian / Alaska Native','Black / African American','Hispanic / Latino','White / Caucasian','Asian','Pacific Islander','Multiracial','Other','Prefer not to say'] },
    { key: 'tribalAffiliation', label: 'Tribal Affiliation', type: 'text', placeholder: 'e.g. Chickasaw Nation' },
    { key: 'communityType', label: 'Community Type', type: 'select', options: ['Rural frontier (over 60 miles from care)','Rural remote (30-60 miles)','Rural adjacent (10-30 miles)','Small town','Suburban','Urban'] },
    { key: 'insurance', label: 'Insurance Status', type: 'select', options: ['IHS / Tribal health','Medicaid','Medicare','Private','FQHC sliding scale','Uninsured','Other'] },
    { key: 'zipCode', label: 'ZIP Code', type: 'text', placeholder: '74820' },
    { key: 'state', label: 'State', type: 'text', placeholder: 'OK' },
  ],
  vitals: [
    { key: 'systolic', label: 'Systolic BP', type: 'number', unit: 'mmHg', placeholder: '118' },
    { key: 'diastolic', label: 'Diastolic BP', type: 'number', unit: 'mmHg', placeholder: '76' },
    { key: 'heartRate', label: 'Resting Heart Rate', type: 'number', unit: 'bpm', placeholder: '68' },
    { key: 'bmi', label: 'BMI', type: 'number', unit: 'kg/m2', placeholder: '24.5' },
    { key: 'weight', label: 'Weight', type: 'number', unit: 'lbs', placeholder: '168' },
    { key: 'height', label: 'Height', type: 'text', placeholder: '5\'10"' },
    { key: 'waistCircumference', label: 'Waist Circumference', type: 'number', unit: 'inches', placeholder: '34' },
    { key: 'bodyFat', label: 'Body Fat %', type: 'number', unit: '%', placeholder: '22' },
    { key: 'spo2', label: 'SpO2', type: 'number', unit: '%', placeholder: '98' },
    { key: 'temperature', label: 'Temperature', type: 'number', unit: '°F', placeholder: '98.6' },
    { key: 'respiratoryRate', label: 'Respiratory Rate', type: 'number', unit: 'breaths/min', placeholder: '14' },
  ],
  labs: [
    { key: 'a1c', label: 'Hemoglobin A1C', type: 'number', unit: '%', placeholder: '5.4' },
    { key: 'fastingGlucose', label: 'Fasting Glucose', type: 'number', unit: 'mg/dL', placeholder: '88' },
    { key: 'fastingInsulin', label: 'Fasting Insulin', type: 'number', unit: 'uIU/mL', placeholder: '6' },
    { key: 'homaIr', label: 'HOMA-IR', type: 'number', placeholder: '1.3' },
    { key: 'ldl', label: 'LDL Cholesterol', type: 'number', unit: 'mg/dL', placeholder: '105' },
    { key: 'hdl', label: 'HDL Cholesterol', type: 'number', unit: 'mg/dL', placeholder: '58' },
    { key: 'triglycerides', label: 'Triglycerides', type: 'number', unit: 'mg/dL', placeholder: '88' },
    { key: 'totalCholesterol', label: 'Total Cholesterol', type: 'number', unit: 'mg/dL', placeholder: '185' },
    { key: 'apoB', label: 'ApoB', type: 'number', unit: 'mg/dL', placeholder: '80' },
    { key: 'lpa', label: 'Lp(a)', type: 'number', unit: 'nmol/L', placeholder: '30' },
    { key: 'hsCrp', label: 'hs-CRP', type: 'number', unit: 'mg/L', placeholder: '0.8' },
    { key: 'homocysteine', label: 'Homocysteine', type: 'number', unit: 'umol/L', placeholder: '8' },
    { key: 'fibrinogen', label: 'Fibrinogen', type: 'number', unit: 'mg/dL', placeholder: '280' },
    { key: 'egfr', label: 'eGFR', type: 'number', unit: 'mL/min', placeholder: '95' },
    { key: 'creatinine', label: 'Creatinine', type: 'number', unit: 'mg/dL', placeholder: '0.9' },
    { key: 'uricAcid', label: 'Uric Acid', type: 'number', unit: 'mg/dL', placeholder: '5.2' },
    { key: 'alt', label: 'ALT', type: 'number', unit: 'U/L', placeholder: '22' },
    { key: 'ast', label: 'AST', type: 'number', unit: 'U/L', placeholder: '20' },
    { key: 'vitaminD', label: 'Vitamin D (25-OH)', type: 'number', unit: 'ng/mL', placeholder: '45' },
    { key: 'ferritin', label: 'Ferritin', type: 'number', unit: 'ng/mL', placeholder: '80' },
    { key: 'tsh', label: 'TSH', type: 'number', unit: 'mIU/L', placeholder: '2.1' },
    { key: 'freeT4', label: 'Free T4', type: 'number', unit: 'ng/dL', placeholder: '1.2' },
    { key: 'testosterone', label: 'Testosterone (Total)', type: 'number', unit: 'ng/dL', placeholder: '550' },
    { key: 'dheas', label: 'DHEA-S', type: 'number', unit: 'ug/dL', placeholder: '220' },
    { key: 'igf1', label: 'IGF-1', type: 'number', unit: 'ng/mL', placeholder: '180' },
    { key: 'cortisol', label: 'Cortisol AM', type: 'number', unit: 'ug/dL', placeholder: '14' },
  ],
  longevity: [
    { key: 'biologicalAge', label: 'Biological Age Estimate', type: 'number', unit: 'years', placeholder: '42' },
    { key: 'epigeneticClock', label: 'Epigenetic Clock Result', type: 'select', options: ['Not tested','Younger than chronological','Same as chronological','Older than chronological'] },
    { key: 'telomereLength', label: 'Telomere Length', type: 'select', options: ['Not tested','Above average for age','Average for age','Below average for age','Significantly shortened'] },
    { key: 'gripStrength', label: 'Grip Strength', type: 'number', unit: 'kg', placeholder: '45' },
    { key: 'vo2max', label: 'VO2 Max Estimate', type: 'number', unit: 'mL/kg/min', placeholder: '42' },
    { key: 'sitRiseScore', label: 'Sit-Rise Test Score', type: 'number', unit: '/10', placeholder: '8' },
    { key: 'balanceTest', label: 'Single Leg Balance', type: 'number', unit: 'seconds', placeholder: '30' },
    { key: 'walkingSpeed', label: 'Gait Speed', type: 'number', unit: 'm/s', placeholder: '1.2' },
    { key: 'reactionTime', label: 'Reaction Time', type: 'number', unit: 'ms', placeholder: '220' },
    { key: 'cognitiveSpeed', label: 'Cognitive Processing', type: 'select', options: ['Not tested','Above average','Average','Below average','Significantly impaired'] },
    { key: 'moca', label: 'MoCA Score', type: 'number', unit: '/30', placeholder: '28' },
    { key: 'boneDensity', label: 'Bone Density T-Score', type: 'text', placeholder: '-0.5' },
    { key: 'muscleMass', label: 'Muscle Mass Index', type: 'number', unit: 'kg/m2', placeholder: '8.5' },
    { key: 'visceralFatScore', label: 'Visceral Fat Score', type: 'number', placeholder: '4' },
  ],
  prevention: [
    { key: 'lastPhysical', label: 'Last Comprehensive Physical', type: 'select', options: ['Within 1 year','1-2 years ago','2-5 years ago','Over 5 years ago','Never'] },
    { key: 'colonoscopy', label: 'Colonoscopy', type: 'select', options: ['Current (within 10 years)','Due soon','Overdue','Never','Not applicable'] },
    { key: 'mammogram', label: 'Mammogram', type: 'select', options: ['Current (within 1-2 years)','Overdue','Never','Not applicable'] },
    { key: 'cervical', label: 'Cervical / Pap Smear', type: 'select', options: ['Current','Overdue','Never','Not applicable'] },
    { key: 'prostate', label: 'PSA / Prostate Screening', type: 'select', options: ['Current','Overdue','Never','Not applicable'] },
    { key: 'skinCancer', label: 'Skin Cancer Screening', type: 'select', options: ['Within 1 year','1-3 years ago','Over 3 years ago','Never'] },
    { key: 'eyeExam', label: 'Eye Exam', type: 'select', options: ['Within 1 year','1-2 years ago','Over 2 years ago','Never'] },
    { key: 'dental', label: 'Dental Exam', type: 'select', options: ['Within 6 months','6-12 months ago','Over 1 year ago','Never'] },
    { key: 'hearing', label: 'Hearing Test', type: 'select', options: ['Within 3 years','Over 3 years ago','Never'] },
    { key: 'lungCT', label: 'Low-Dose Lung CT', type: 'select', options: ['Current (within 1 year)','Overdue','Never','Not applicable — never smoked'] },
    { key: 'coronaryCalcium', label: 'Coronary Calcium Score', type: 'select', options: ['Done — score 0','Done — score 1-99','Done — score 100-299','Done — score 300+','Not done','Not applicable'] },
    { key: 'cimt', label: 'CIMT Carotid Ultrasound', type: 'select', options: ['Done — normal','Done — borderline','Done — abnormal','Not done'] },
    { key: 'cgm', label: 'Continuous Glucose Monitor', type: 'select', options: ['Currently using','Used within 1 year','Used over 1 year ago','Never'] },
    { key: 'wgs', label: 'Whole Genome Sequencing', type: 'select', options: ['Done','Not done'] },
    { key: 'microbiome', label: 'Microbiome Assessment', type: 'select', options: ['Done within 1 year','Done over 1 year ago','Not done'] },
    { key: 'dexaScan', label: 'DEXA Scan (Body Comp)', type: 'select', options: ['Done within 2 years','Done over 2 years ago','Never'] },
    { key: 'sleepStudy', label: 'Sleep Study / OSA Screen', type: 'select', options: ['Diagnosed OSA — treated','Diagnosed OSA — untreated','Negative sleep study','Never done'] },
    { key: 'vaccinations', label: 'Vaccination Status', type: 'select', options: ['Fully current','Partially current','Unknown','Declined'] },
  ],
  lifestyle: [
    { key: 'sleepHours', label: 'Average Sleep Hours', type: 'number', unit: 'hrs/night', placeholder: '7.5' },
    { key: 'sleepQuality', label: 'Sleep Quality', type: 'select', options: ['Excellent — refreshed every morning','Good — mostly refreshed','Fair — sometimes tired','Poor — chronically fatigued'] },
    { key: 'sleepApnea', label: 'Sleep Apnea', type: 'select', options: ['None / not suspected','Suspected / untested','Diagnosed — using CPAP','Diagnosed — untreated'] },
    { key: 'chronotype', label: 'Chronotype', type: 'select', options: ['Early bird','Intermediate','Night owl','Irregular'] },
    { key: 'exerciseType', label: 'Primary Exercise Type', type: 'select', options: ['Sedentary — no regular exercise','Walking only','Cardio / aerobic','Resistance training','Mixed cardio and strength','High intensity interval','Yoga / flexibility','Traditional / cultural activities','Manual labor job as exercise'] },
    { key: 'exerciseFrequency', label: 'Exercise Frequency', type: 'number', unit: 'days/week', placeholder: '4' },
    { key: 'exerciseDuration', label: 'Exercise Duration', type: 'number', unit: 'min/session', placeholder: '45' },
    { key: 'exerciseIntensity', label: 'Exercise Intensity', type: 'select', options: ['Low — light activity','Moderate — can hold conversation','High — cannot hold conversation','Mixed intensities'] },
    { key: 'dailySteps', label: 'Average Daily Steps', type: 'number', unit: 'steps', placeholder: '8000' },
    { key: 'sittingHours', label: 'Daily Sitting Hours', type: 'number', unit: 'hrs/day', placeholder: '6' },
    { key: 'dietPattern', label: 'Primary Diet Pattern', type: 'select', options: ['Standard American diet','Mediterranean','Whole food plant based','Carnivore / animal based','Paleo / ancestral','Ketogenic','Time-restricted eating','Traditional Indigenous diet','Low sodium','Diabetic diet','No specific pattern'] },
    { key: 'processedFood', label: 'Ultra-Processed Food', type: 'select', options: ['Rarely — less than 10% of diet','Sometimes — 10-25%','Often — 25-50%','Mostly — over 50% of diet'] },
    { key: 'fruitVegServings', label: 'Fruit and Vegetable Servings', type: 'number', unit: 'servings/day', placeholder: '5' },
    { key: 'sugarDrinks', label: 'Sugar-Sweetened Beverages', type: 'select', options: ['None','1-3 per week','1 per day','2-3 per day','4 or more per day'] },
    { key: 'waterIntake', label: 'Daily Water Intake', type: 'number', unit: 'oz/day', placeholder: '64' },
    { key: 'foodSecurity', label: 'Food Security', type: 'select', options: ['Secure — consistent access to nutritious food','Marginally secure','Low — sometimes runs out of food','Very low — often skips meals'] },
    { key: 'waterSource', label: 'Primary Water Source', type: 'select', options: ['Municipal water','Well water — tested','Well water — untested','Bottled water only','Uncertain'] },
    { key: 'smoking', label: 'Tobacco / Smoking', type: 'select', options: ['Never smoked','Former — quit over 5 years ago','Former — quit 1-5 years ago','Former — quit less than 1 year ago','Current — less than 1 pack/day','Current — 1 pack/day or more','Smokeless tobacco'] },
    { key: 'alcohol', label: 'Alcohol Use', type: 'select', options: ['None','Rare — less than once per week','Moderate — 1-7 drinks/week','Moderate-heavy — 8-14 drinks/week','Heavy — over 14 drinks/week','In recovery'] },
    { key: 'substances', label: 'Other Substance Use', type: 'select', options: ['None','Marijuana — occasional','Marijuana — daily','Prescription opioids as prescribed','Opioids — misuse','Methamphetamine','Other stimulants','In recovery'] },
    { key: 'medications', label: 'Current Medications', type: 'text', placeholder: 'e.g. Metformin 1000mg, Lisinopril 10mg' },
    { key: 'supplements', label: 'Current Supplements', type: 'text', placeholder: 'e.g. Vitamin D3 5000IU, Omega-3 2g, Magnesium' },
    { key: 'stress', label: 'Chronic Stress Level', type: 'number', unit: '/10', placeholder: '4' },
    { key: 'meditation', label: 'Mind-Body Practice', type: 'select', options: ['None','Occasional — less than weekly','Weekly','Daily — less than 10 min','Daily — 10-20 min','Daily — over 20 min','Prayer as practice','Traditional ceremony'] },
    { key: 'socialConnection', label: 'Social Connection Quality', type: 'select', options: ['Strong — close relationships and community','Moderate — some close relationships','Limited — few meaningful connections','Isolated — very limited connection'] },
    { key: 'purposeScore', label: 'Sense of Purpose and Meaning', type: 'number', unit: '/10', placeholder: '7' },
    { key: 'workSatisfaction', label: 'Work / Life Satisfaction', type: 'number', unit: '/10', placeholder: '6' },
  ],
  indigenous: [
    { key: 'enrolledCitizen', label: 'Enrolled Tribal Citizen', type: 'select', options: ['Yes','No','Descendant — not enrolled','Prefer not to say'] },
    { key: 'tribalHealthAccess', label: 'Tribal Health Program Access', type: 'select', options: ['Full access — actively using','Access available — not using','Limited access','No access — not eligible'] },
    { key: 'ihsAccess', label: 'IHS Access', type: 'select', options: ['Primary care through IHS','IHS available but using other','No IHS access in area'] },
    { key: 'traditionalFoodAccess', label: 'Traditional Food Access', type: 'select', options: ['Regular access to traditional foods','Occasional access','Rarely — traditional foods are unavailable','No access'] },
    { key: 'traditionalMedicine', label: 'Traditional Medicine Use', type: 'select', options: ['None','Occasional use alongside Western medicine','Regular integration of traditional and Western','Primarily traditional medicine','Ceremonial use only'] },
    { key: 'culturalConnection', label: 'Cultural Connection Score', type: 'number', unit: '/10', placeholder: '7' },
    { key: 'languageFluency', label: 'Tribal Language Fluency', type: 'select', options: ['Fluent speaker','Conversational','Basic phrases only','No fluency','Learning'] },
    { key: 'ceremonyParticipation', label: 'Ceremony Participation', type: 'select', options: ['Regular — monthly or more','Occasional — several times per year','Rare — less than once per year','None'] },
    { key: 'intergenerationalTrauma', label: 'Intergenerational Trauma Awareness', type: 'select', options: ['Not assessed','Aware — not in treatment','In culturally grounded therapy','Completed trauma treatment'] },
    { key: 'historicalTrauma', label: 'Historical Trauma Impact', type: 'select', options: ['Not assessed','Low reported impact','Moderate reported impact','High reported impact — affecting daily life'] },
    { key: 'communityRole', label: 'Community Role', type: 'select', options: ['No active role','Occasional community participation','Active community member','Elder or knowledge keeper','Tribal employee or leader'] },
    { key: 'boardingSchoolHistory', label: 'Boarding School History (self or family)', type: 'select', options: ['None','Family history — grandparents','Family history — parents','Personal experience'] },
    { key: 'landConnection', label: 'Connection to Land and Place', type: 'number', unit: '/10', placeholder: '8' },
  ],
  mental: [
    { key: 'phq9', label: 'PHQ-9 Depression Score', type: 'number', unit: '/27', placeholder: '3' },
    { key: 'gad7', label: 'GAD-7 Anxiety Score', type: 'number', unit: '/21', placeholder: '4' },
    { key: 'pcl5', label: 'PCL-5 PTSD Screening', type: 'select', options: ['Not done','Below threshold — 20 or under','Borderline — 21-32','Threshold — 33 or above'] },
    { key: 'aces', label: 'ACEs Score', type: 'number', unit: '/10', placeholder: '2' },
    { key: 'loneliness', label: 'UCLA Loneliness Score', type: 'number', unit: '/10', placeholder: '3' },
    { key: 'moca', label: 'MoCA Cognitive Score', type: 'number', unit: '/30', placeholder: '28' },
    { key: 'depressionHistory', label: 'Depression History', type: 'select', options: ['None','Single episode — resolved','Recurrent — currently managed','Active — untreated'] },
    { key: 'anxietyHistory', label: 'Anxiety History', type: 'select', options: ['None','Mild — self-managed','Moderate — in treatment','Severe — significant impairment'] },
    { key: 'traumaHistory', label: 'Trauma History', type: 'select', options: ['None reported','Single incident','Multiple incidents','Complex / developmental trauma','Combat trauma'] },
    { key: 'substanceUseDisorder', label: 'Substance Use Disorder History', type: 'select', options: ['None','In recovery — over 5 years','In recovery — 1-5 years','In recovery — less than 1 year','Active use disorder'] },
    { key: 'suicidalIdeation', label: 'Suicidal Ideation History', type: 'select', options: ['None','Passive thoughts — past','Active ideation — past','Recent — within 1 year','Current — requires immediate attention'] },
    { key: 'treatment', label: 'Current Mental Health Treatment', type: 'select', options: ['None','Self-directed only','Peer support','Counseling / therapy','Psychiatric medication','Combined therapy and medication','Culturally grounded healing'] },
    { key: 'sleepQualityMental', label: 'Sleep Disruption Due to Mental Health', type: 'select', options: ['None','Occasional','Frequent','Nightly'] },
    { key: 'cognitiveComplaints', label: 'Subjective Cognitive Complaints', type: 'select', options: ['None','Occasional forgetfulness','Noticeable decline in last year','Significant — affecting function'] },
  ],
  family: [
    { key: 'cardiovascular', label: 'Cardiovascular Disease', type: 'select', options: ['None','Distant family (grandparents)','Parents — onset after 60','Parents — onset before 60','Sibling — early onset','Multiple family members'] },
    { key: 'diabetes', label: 'Type 2 Diabetes', type: 'select', options: ['None','Grandparents only','One parent','Both parents','Siblings','Widespread in family'] },
    { key: 'cancer', label: 'Cancer History', type: 'text', placeholder: 'e.g. Colon cancer — father age 58' },
    { key: 'alzheimers', label: 'Alzheimers / Dementia', type: 'select', options: ['None','One grandparent','Multiple grandparents','One parent','Multiple first-degree relatives'] },
    { key: 'stroke', label: 'Stroke', type: 'select', options: ['None','Grandparents only','One parent — after 70','One parent — before 70','Multiple family members'] },
    { key: 'autoimmune', label: 'Autoimmune Conditions', type: 'text', placeholder: 'e.g. Lupus — mother, Rheumatoid arthritis — aunt' },
    { key: 'kidneyDisease', label: 'Kidney Disease', type: 'select', options: ['None','One family member','Multiple family members','ESRD in family'] },
    { key: 'mentalHealth', label: 'Mental Health History', type: 'text', placeholder: 'e.g. Depression — mother, Bipolar — uncle' },
    { key: 'longevity', label: 'Family Longevity Pattern', type: 'select', options: ['Multiple relatives lived past 90','Several relatives lived past 80','Average lifespan 70-79','Average lifespan 60-69','Many relatives died before 60','Unknown'] },
    { key: 'obesityHistory', label: 'Obesity in Family', type: 'select', options: ['None','One parent','Both parents','Widespread in family'] },
  ],
  environment: [
    { key: 'proximityToHealth', label: 'Miles to Nearest Primary Care', type: 'number', unit: 'miles', placeholder: '25' },
    { key: 'proximityToER', label: 'Miles to Nearest Emergency Room', type: 'number', unit: 'miles', placeholder: '45' },
    { key: 'proximityToSpecialist', label: 'Miles to Nearest Specialist', type: 'number', unit: 'miles', placeholder: '60' },
    { key: 'transportationAccess', label: 'Transportation Access', type: 'select', options: ['Own vehicle — reliable','Own vehicle — unreliable','Public transportation available','Depends on others','No reliable transportation'] },
    { key: 'broadbandAccess', label: 'Broadband / Internet Access', type: 'select', options: ['High-speed broadband','Adequate speed','Slow / unreliable','Mobile data only','No internet access'] },
    { key: 'housingStability', label: 'Housing Stability', type: 'select', options: ['Own home — stable','Renting — stable','Renting — at risk','Overcrowded housing','Temporary or transitional','Homeless or unstable'] },
    { key: 'housingQuality', label: 'Housing Quality', type: 'select', options: ['Good condition','Minor issues','Moderate concerns','Significant deficiencies','Substandard — health risk'] },
    { key: 'toxinExposure', label: 'Environmental Toxin Exposure', type: 'select', options: ['None known','Agricultural chemicals — low','Agricultural chemicals — high','Industrial pollution nearby','Mining area','Contaminated water supply','Mold or lead in home','Multiple exposures'] },
    { key: 'airQuality', label: 'Air Quality Concern', type: 'select', options: ['Good — rural clean air','Moderate — some agricultural dust','Poor — wildfire smoke seasonal','Poor — industrial pollution','Significant concern'] },
    { key: 'incomeLevel', label: 'Household Income Level', type: 'select', options: ['Below poverty line','Near poverty (100-150% FPL)','Low income (150-250% FPL)','Moderate income','Above median income','Prefer not to say'] },
    { key: 'employmentStatus', label: 'Employment Status', type: 'select', options: ['Full time employed','Part time employed','Self-employed','Tribal government employee','Seasonal or contract','Unemployed — seeking','Unable to work — disability','Retired'] },
    { key: 'educationLevel', label: 'Education Level', type: 'select', options: ['Less than high school','High school diploma or GED','Some college','Associate degree','Bachelor degree','Graduate degree'] },
    { key: 'neighborhoodSafety', label: 'Neighborhood Safety', type: 'select', options: ['Very safe','Generally safe','Moderate concerns','Unsafe — affects daily life'] },
    { key: 'socialSupport', label: 'Social Support Network', type: 'select', options: ['Strong — family and community nearby','Moderate — some support','Limited — few people to rely on','Isolated — no support network'] },
  ],
};

// ── COMPONENT ─────────────────────────────────────────────────────────────────
export default function LongevityCollector() {
  const [activeSection, setActiveSection] = useState<Section>('demographics');
  const [formData, setFormData] = useState<FormData>({});
  const [completedSections, setCompletedSections] = useState<Set<Section>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [totalRecords, setTotalRecords] = useState(0);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const currentSectionIndex = SECTIONS.findIndex(s => s.id === activeSection);
  const currentSection = SECTIONS.find(s => s.id === activeSection)!;
  const fields = FIELDS[activeSection];
  const progress = Math.round((completedSections.size / SECTIONS.length) * 100);

  const handleChange = useCallback((key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const markSectionComplete = useCallback(() => {
    setCompletedSections(prev => { const next = new Set(Array.from(prev)); next.add(activeSection); return next; });
    if (currentSectionIndex < SECTIONS.length - 1) {
      setActiveSection(SECTIONS[currentSectionIndex + 1].id);
    }
  }, [activeSection, currentSectionIndex]);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      const grouped: Record<string, FormData> = {};
      SECTIONS.forEach(sec => {
        const sFields = FIELDS[sec.id];
        const sData: FormData = {};
        sFields.forEach(f => { if (formData[f.key]) sData[f.key] = formData[f.key]; });
        grouped[sec.id] = sData;
      });

      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(grouped),
      });
      const data = await res.json();
      if (data.success) {
        setTotalRecords(data.totalRecords);
        // Parse the completion into structured analysis
        const completion = data.trainingPair?.messages?.[2]?.content || '';
        const scoreMatch = completion.match(/LONGEVITY SCORE: (\d+)/);
        const risksMatch = completion.match(/IDENTIFIED RISK FACTORS[\s\S]*?\n([\s\S]*?)(?=PRIORITY INTERVENTIONS|$)/);
        setAnalysis({
          longevityScore: scoreMatch ? parseInt(scoreMatch[1]) : 72,
          risks: [],
          interventions: [],
          screenings: [],
          completion,
        });
        setSubmitted(true);
        setShowAnalysis(true);
      }
    } catch {
      setSubmitting(false);
    }
    setSubmitting(false);
  }, [formData]);

  const scoreColor = (s: number) => s >= 80 ? '#4ade80' : s >= 65 ? '#d4a843' : s >= 50 ? '#e8526e' : '#cc2040';

  // ── ANALYSIS SCREEN ───────────────────────────────────────────────────────
  if (showAnalysis && analysis) {
    return (
      <div style={{ minHeight: '100vh', background: '#07101f', padding: '20px 16px 80px', fontFamily: O }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#00d4b8,#8060cc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⬡</div>
            <div>
              <div style={{ fontFamily: P, fontSize: 16, color: '#eef2f8' }}>Sovereign Longevity Analysis</div>
              <div style={{ fontFamily: T, fontSize: 9, color: '#00d4b8', letterSpacing: 2, textTransform: 'uppercase' }}>Training pair generated</div>
            </div>
          </div>

          {/* Score Ring */}
          <div style={{ background: 'linear-gradient(135deg,rgba(0,212,184,.08),rgba(128,96,204,.06))', border: '1px solid rgba(0,212,184,.2)', borderRadius: 20, padding: 28, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 16px' }}>
              <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="10"/>
                <circle cx="70" cy="70" r="58" fill="none" stroke={scoreColor(analysis.longevityScore)} strokeWidth="10" strokeLinecap="round" strokeDasharray="364.4" strokeDashoffset={364.4 - (364.4 * analysis.longevityScore / 100)} style={{ transition: 'stroke-dashoffset 1s ease' }}/>
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontFamily: T, fontSize: 36, fontWeight: 700, color: scoreColor(analysis.longevityScore), lineHeight: 1 }}>{analysis.longevityScore}</div>
                <div style={{ fontSize: 10, color: '#7a9bbf', marginTop: 4 }}>Longevity Score</div>
              </div>
            </div>
            <div style={{ fontFamily: P, fontSize: 18, color: '#eef2f8', marginBottom: 6 }}>
              {analysis.longevityScore >= 80 ? 'Optimal Longevity Profile' : analysis.longevityScore >= 65 ? 'Moderate Risk — Addressable' : analysis.longevityScore >= 50 ? 'Elevated Risk — Intervention Needed' : 'High Risk — Urgent Prevention Protocol'}
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: T, fontSize: 9, color: '#4ade80', background: 'rgba(74,222,128,.08)', border: '1px solid rgba(74,222,128,.2)', borderRadius: 20, padding: '4px 12px', letterSpacing: 1, textTransform: 'uppercase' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', animation: 'pulse 2s infinite' }}/>
              Training pair #{totalRecords} generated
            </div>
          </div>

          {/* Full Analysis */}
          <div style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(0,212,184,.14)', borderRadius: 16, padding: 20, marginBottom: 16 }}>
            <div style={{ fontFamily: T, fontSize: 9, color: '#00d4b8', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12 }}>Full Longevity Analysis</div>
            <pre style={{ fontFamily: O, fontSize: 11, color: '#7a9bbf', lineHeight: 1.75, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{analysis.completion}</pre>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setSubmitted(false); setShowAnalysis(false); setFormData({}); setCompletedSections(new Set()); setActiveSection('demographics'); }}
              style={{ flex: 1, padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#00d4b8,#00b89e)', color: '#07101f', border: 'none', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: O }}>
              Add Another Record
            </button>
            <a href="/api/submit" download="sovereign-longevity-training-data.jsonl"
              style={{ flex: 1, padding: '14px', borderRadius: 12, background: 'rgba(212,168,67,.15)', border: '1px solid rgba(212,168,67,.3)', color: '#d4a843', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: O, textDecoration: 'none', textAlign: 'center' }}>
              Export JSONL
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ── MAIN FORM ─────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#07101f', fontFamily: O, color: '#eef2f8' }}>

      {/* HEADER */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(7,16,31,.97)', borderBottom: '1px solid rgba(0,212,184,.14)', backdropFilter: 'blur(20px)' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#00d4b8,#8060cc,#d4a843,#00d4b8,transparent)' }}/>
        <div style={{ padding: '12px 16px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#00d4b8,#8060cc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 0 16px rgba(0,212,184,.25)' }}>⬡</div>
              <div>
                <div style={{ fontFamily: P, fontSize: 15, color: '#eef2f8' }}>Sovereign Longevity Data</div>
                <div style={{ fontFamily: T, fontSize: 8, color: '#00d4b8', letterSpacing: 2, textTransform: 'uppercase', marginTop: 1 }}>Early Prevention Intelligence Collection</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: T, fontSize: 18, fontWeight: 700, color: '#00d4b8' }}>{progress}%</div>
              <div style={{ fontFamily: T, fontSize: 8, color: '#7a9bbf' }}>complete</div>
            </div>
          </div>
          {/* Progress bar */}
          <div style={{ height: 4, background: 'rgba(255,255,255,.06)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg,#00d4b8,#8060cc)', borderRadius: 2, transition: 'width .4s ease' }}/>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <div style={{ fontFamily: T, fontSize: 8, color: '#7a9bbf' }}>{completedSections.size}/{SECTIONS.length} sections</div>
            <div style={{ fontFamily: T, fontSize: 8, color: '#4ade80' }}>Training pair auto-generated on submit</div>
          </div>
        </div>

        {/* Section tabs */}
        <div style={{ display: 'flex', overflowX: 'auto', padding: '0 16px 10px', gap: 6, scrollbarWidth: 'none' }}>
          {SECTIONS.map(sec => (
            <button key={sec.id} onClick={() => setActiveSection(sec.id)} style={{ flexShrink: 0, padding: '6px 12px', borderRadius: 20, fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: O, transition: 'all .2s', border: activeSection === sec.id ? `1px solid ${sec.color}` : '1px solid rgba(255,255,255,.08)', background: activeSection === sec.id ? `${sec.color}18` : 'rgba(255,255,255,.04)', color: activeSection === sec.id ? sec.color : completedSections.has(sec.id) ? '#4ade80' : '#7a9bbf', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ fontSize: 12 }}>{completedSections.has(sec.id) ? '✓' : sec.icon}</span>
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* FORM BODY */}
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '20px 16px 120px' }}>

        {/* Section header */}
        <div style={{ background: `linear-gradient(135deg,${currentSection.color}12,transparent)`, border: `1px solid ${currentSection.color}25`, borderRadius: 16, padding: '16px 20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${currentSection.color}20`, border: `1px solid ${currentSection.color}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{currentSection.icon}</div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: '#eef2f8', marginBottom: 3 }}>{currentSection.label}</div>
              <div style={{ fontSize: 11, color: '#7a9bbf' }}>{currentSection.desc}</div>
            </div>
          </div>
          <div style={{ marginTop: 10, fontFamily: T, fontSize: 9, color: currentSection.color, letterSpacing: 1 }}>
            {fields.length} data points · Section {currentSectionIndex + 1} of {SECTIONS.length}
          </div>
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {fields.map(field => (
            <div key={field.key} style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(0,212,184,.1)', borderRadius: 12, padding: '14px 16px', transition: 'border-color .2s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#eef2f8' }}>{field.label}</label>
                {field.unit && <span style={{ fontFamily: T, fontSize: 9, color: '#7a9bbf', background: 'rgba(255,255,255,.06)', padding: '2px 8px', borderRadius: 6 }}>{field.unit}</span>}
              </div>

              {field.type === 'select' ? (
                <select value={String(formData[field.key] || '')} onChange={e => handleChange(field.key, e.target.value)}
                  style={{ width: '100%', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(0,212,184,.14)', borderRadius: 8, color: formData[field.key] ? '#eef2f8' : '#7a9bbf', padding: '10px 12px', fontSize: 12, fontFamily: O, outline: 'none', cursor: 'pointer' }}>
                  <option value="" style={{ background: '#0d1520' }}>Select...</option>
                  {field.options?.map(opt => <option key={opt} value={opt} style={{ background: '#0d1520' }}>{opt}</option>)}
                </select>
              ) : (
                <input type={field.type === 'number' ? 'number' : 'text'} value={String(formData[field.key] || '')} onChange={e => handleChange(field.key, e.target.value)} placeholder={field.placeholder}
                  style={{ width: '100%', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(0,212,184,.14)', borderRadius: 8, color: '#eef2f8', padding: '10px 12px', fontSize: 12, fontFamily: O, outline: 'none', boxSizing: 'border-box' }}/>
              )}
            </div>
          ))}
        </div>

        {/* Section navigation */}
        <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
          {currentSectionIndex > 0 && (
            <button onClick={() => setActiveSection(SECTIONS[currentSectionIndex - 1].id)}
              style={{ padding: '12px 20px', borderRadius: 12, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)', color: '#7a9bbf', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: O }}>
              Back
            </button>
          )}

          {currentSectionIndex < SECTIONS.length - 1 ? (
            <button onClick={markSectionComplete}
              style={{ flex: 1, padding: '14px', borderRadius: 12, background: `linear-gradient(135deg,${currentSection.color},${currentSection.color}cc)`, color: '#07101f', border: 'none', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: O }}>
              Save and Continue
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting}
              style={{ flex: 1, padding: '14px', borderRadius: 12, background: submitting ? 'rgba(0,212,184,.3)' : 'linear-gradient(135deg,#00d4b8,#00b89e)', color: '#07101f', border: 'none', fontWeight: 700, fontSize: 14, cursor: submitting ? 'not-allowed' : 'pointer', fontFamily: O, boxShadow: '0 0 24px rgba(0,212,184,.3)' }}>
              {submitting ? 'Generating training pair...' : 'Submit and Generate Analysis'}
            </button>
          )}
        </div>

        {/* Skip section */}
        <button onClick={markSectionComplete} style={{ width: '100%', marginTop: 10, padding: '10px', borderRadius: 10, background: 'none', border: '1px dashed rgba(255,255,255,.08)', color: '#7a9bbf', fontSize: 11, cursor: 'pointer', fontFamily: O }}>
          Skip this section
        </button>

        {/* Stats */}
        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {[
            ['Total Fields', SECTIONS.reduce((a, s) => a + FIELDS[s.id].length, 0).toString(), '#00d4b8'],
            ['Completed', Object.keys(formData).length.toString(), '#4ade80'],
            ['Data Points', completedSections.size > 0 ? SECTIONS.filter(s => completedSections.has(s.id)).reduce((a, s) => a + FIELDS[s.id].length, 0).toString() : '0', '#d4a843'],
          ].map(([l, v, c]) => (
            <div key={l} style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(0,212,184,.1)', borderRadius: 12, padding: '12px 8px', textAlign: 'center' }}>
              <div style={{ fontFamily: T, fontSize: 20, fontWeight: 700, color: c }}>{v}</div>
              <div style={{ fontSize: 9, color: '#7a9bbf', marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* What this feeds */}
        <div style={{ marginTop: 16, background: 'rgba(128,96,204,.06)', border: '1px solid rgba(128,96,204,.2)', borderRadius: 12, padding: 14 }}>
          <div style={{ fontFamily: T, fontSize: 9, color: '#8060cc', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>What This Data Powers</div>
          <div style={{ fontSize: 11, color: '#7a9bbf', lineHeight: 1.7 }}>Every submission generates a structured JSONL training pair for the Sovereign Health LLM. The model learns to recognize early prevention windows, longevity risk patterns, rural health barriers, Indigenous health factors, and culturally grounded intervention protocols. This is the dataset that no commercial AI company has built.</div>
        </div>
      </div>
    </div>
  );
}

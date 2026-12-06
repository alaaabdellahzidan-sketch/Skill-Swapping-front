// Educational question banks. Format: [level, topic, question, CORRECT answer, wrong1, wrong2, wrong3]
// The correct answer is always listed first and tracked by identity when options are shuffled,
// so it stays correct after randomisation. For educational assessment only — not professional licensing.
const PHARMACY = [
  ['easy', 'Basics', 'What does "OTC" mean for a medicine?', 'Over the counter', 'Out of container', 'Oral treatment course', 'Only to clinic'],
  ['easy', 'Routes', 'Which route delivers a drug directly into the bloodstream without an absorption step?', 'Intravenous', 'Oral', 'Topical', 'Sublingual'],
  ['easy', 'Toxicology', 'Overdose of paracetamol (acetaminophen) mainly damages which organ?', 'Liver', 'Lungs', 'Thyroid gland', 'Skin'],
  ['easy', 'Antimicrobials', 'Amoxicillin belongs to which drug class?', 'Penicillin (beta-lactam) antibiotics', 'Antifungals', 'Antivirals', 'Antihistamines'],
  ['easy', 'Therapeutics', 'Insulin is primarily used to treat:', 'Diabetes mellitus', 'Hypertension', 'Asthma', 'Epilepsy'],
  ['easy', 'Calculations', '1 gram equals how many milligrams?', '1000 mg', '100 mg', '10 mg', '10,000 mg'],
  ['easy', 'Adverse effects', 'Aspirin is generally avoided in children with viral illness because of the risk of:', "Reye's syndrome", 'Gray baby syndrome', 'Serotonin syndrome', 'Red man syndrome'],
  ['easy', 'Storage', 'What is the usual advice for storing most oral medicines at home?', 'Cool, dry place away from sunlight and out of children\'s reach', 'In a steamy bathroom cabinet', 'In a car glovebox', 'On a sunny windowsill'],
  ['medium', 'Toxicology', 'Which drug is the specific antidote for opioid overdose?', 'Naloxone', 'Flumazenil', 'Atropine', 'Protamine'],
  ['medium', 'Monitoring', 'Warfarin therapy is monitored using:', 'INR', 'HbA1c', 'Peak flow', 'Serum calcium'],
  ['medium', 'Adverse effects', 'A common adverse effect of ACE inhibitors (e.g. enalapril) is:', 'Dry cough', 'Hirsutism', 'Orange urine', 'Gynecomastia'],
  ['medium', 'Pharmacokinetics', 'Bioavailability is best defined as:', 'The fraction of a dose that reaches the systemic circulation unchanged', 'The rate of renal excretion', 'The amount of drug bound to plasma proteins', 'The time to reach peak concentration'],
  ['medium', 'Interactions', 'Grapefruit juice raises levels of many drugs mainly by inhibiting:', 'Intestinal CYP3A4 enzymes', 'Xanthine oxidase', 'Gastric acid secretion', 'Renal tubular secretion of all drugs'],
  ['medium', 'Pharmacodynamics', 'The main action of metformin is to:', 'Decrease hepatic glucose production and improve insulin sensitivity', 'Block SGLT2 in the kidney', 'Inhibit DPP-4', 'Stimulate insulin release from beta cells like sulfonylureas'],
  ['medium', 'Counselling', 'Tetracyclines should not be taken together with:', 'Milk or antacids containing calcium/magnesium', 'Plain water', 'Sunscreen', 'Eye drops'],
  ['medium', 'Pharmacokinetics', 'The elimination half-life of a drug is the time required for:', 'The plasma concentration to fall by half', 'The drug to reach peak concentration', 'Absorption to be completed', 'The effect to begin'],
  ['hard', 'Pharmacokinetics', 'With first-order elimination and regular dosing, steady state is reached after about:', '4–5 half-lives', '1–2 half-lives', '8–10 half-lives', '15 half-lives'],
  ['hard', 'Therapeutic drug monitoring', 'Which drug has a narrow therapeutic index and needs serum level monitoring?', 'Lithium', 'Amoxicillin', 'Loratadine', 'Famotidine'],
  ['hard', 'Interactions', 'The risk of serotonin syndrome with an SSRI is increased by co-administration of:', 'Linezolid', 'Amoxicillin', 'Metoprolol', 'Pantoprazole'],
  ['hard', 'Pharmacokinetics', 'The loading dose of a drug depends mainly on its:', 'Volume of distribution', 'Clearance', 'Elimination half-life', 'Protein binding only'],
  ['hard', 'Pharmacodynamics', 'A competitive reversible antagonist shifts the agonist dose-response curve:', 'To the right in parallel, without reducing the maximum response', 'To the left', 'Downward, reducing the maximum response', 'Not at all'],
  ['hard', 'Interactions', 'Which drug is an enzyme inducer that can reduce the effect of warfarin?', 'Rifampicin', 'Fluconazole', 'Amiodarone', 'Erythromycin'],
  ['hard', 'Administration', 'Red man syndrome with intravenous vancomycin is reduced by:', 'Slowing the infusion rate', 'Giving it as a rapid IV push', 'Giving it intramuscularly', 'Taking it with food'],
  ['hard', 'Calculations', 'A child weighing 20 kg is prescribed 15 mg/kg/day divided every 8 hours. What is each dose?', '100 mg', '300 mg', '150 mg', '50 mg'],
];

const NURSING = [
  ['easy', 'Vital signs', 'What is the normal resting heart rate range for a healthy adult?', '60–100 beats per minute', '30–50 beats per minute', '110–140 beats per minute', '150–180 beats per minute'],
  ['easy', 'Infection control', 'What is the single most effective way to prevent the spread of infection?', 'Hand hygiene', 'Wearing the same gloves for every patient', 'Routine antibiotics for staff', 'Keeping windows open'],
  ['easy', 'Vital signs', 'What is the approximate normal body temperature of an adult?', '36.5–37.5 °C', '32–33 °C', '39–40 °C', '34–35 °C'],
  ['easy', 'Vital signs', 'What is the normal adult respiratory rate at rest?', '12–20 breaths per minute', '5–8 breaths per minute', '25–35 breaths per minute', '40–50 breaths per minute'],
  ['easy', 'Positioning', 'Which position helps a patient who has difficulty breathing?', 'High Fowler\'s (sitting upright)', 'Supine (flat on the back)', 'Trendelenburg', 'Prone'],
  ['easy', 'Medication safety', 'Which is one of the "rights" of medication administration?', 'Right patient', 'Right hospital', 'Right colour', 'Right nurse preference'],
  ['easy', 'Equipment', 'Blood pressure is measured with a:', 'Sphygmomanometer', 'Spirometer', 'Otoscope', 'Goniometer'],
  ['easy', 'Skin care', 'Which measure helps prevent pressure ulcers in a bedridden patient?', 'Repositioning at regular intervals', 'Keeping the patient in one position', 'Vigorously massaging bony prominences', 'Restricting fluids'],
  ['medium', 'Emergencies', 'Which signs suggest hypoglycaemia?', 'Sweating, shakiness and confusion', 'Fruity breath with deep rapid breathing', 'Persistent dry cough', 'Jaundice'],
  ['medium', 'Neurology', 'What is the maximum score on the Glasgow Coma Scale?', '15', '10', '12', '20'],
  ['medium', 'Emergencies', 'In first aid, "ABC" stands for:', 'Airway, Breathing, Circulation', 'Alert, Bandage, Clean', 'Assess, Bleed, Cover', 'Antiseptic, Bed rest, Calm'],
  ['medium', 'Emergencies', 'What is the recommended adult chest compression rate in CPR?', '100–120 per minute', '60–80 per minute', '140–160 per minute', '30 per minute'],
  ['medium', 'Triage', 'Which patient should a nurse assess first?', 'A patient with an obstructed airway', 'A patient with a sprained ankle', 'A patient with a mild headache', 'A patient due for a routine dressing change'],
  ['medium', 'Patient safety', 'A patient has just fallen. What should the nurse do first?', 'Assess the patient for injury before moving them', 'Move the patient back to bed immediately', 'Give a pain relief medication', 'Leave to complete other tasks'],
  ['medium', 'Infection control', 'Standard precautions should be applied to:', 'All patients regardless of diagnosis', 'Only patients with a known infection', 'Only surgical patients', 'Only children'],
  ['medium', 'Vital signs', 'What is a normal oxygen saturation (SpO2) for a healthy adult?', '95–100%', '80–85%', '60–70%', 'Above 110%'],
  ['hard', 'Skin care', 'Intact skin with non-blanchable redness describes which pressure injury stage?', 'Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'],
  ['hard', 'Electrolytes', 'Which ECG change is characteristic of hyperkalaemia?', 'Peaked T waves', 'Prominent U waves', 'Osborn (J) waves', 'Delta waves'],
  ['hard', 'Fluid balance', 'Which findings suggest fluid volume deficit?', 'Rapid weak pulse and decreased urine output', 'Bounding pulse and peripheral oedema', 'Jugular vein distension', 'Weight gain with crackles in the lungs'],
  ['hard', 'Medication monitoring', 'Which laboratory test is used to monitor unfractionated heparin therapy?', 'aPTT', 'INR', 'HbA1c', 'ESR'],
  ['hard', 'Medication monitoring', 'Which finding suggests digoxin toxicity?', 'Visual disturbances such as yellow-green halos', 'Hair loss', 'Dry cough', 'Increased appetite'],
  ['hard', 'Emergencies', 'What is the priority treatment for anaphylaxis?', 'Intramuscular epinephrine (adrenaline)', 'Oral antihistamine only', 'A cold compress', 'Wait and observe'],
  ['hard', 'Respiratory', 'Which is a classic sign of tension pneumothorax?', 'Tracheal deviation away from the affected side with severe respiratory distress', 'Tracheal deviation toward the affected side with mild cough', 'Increased breath sounds on the affected side', 'Productive cough with fever'],
  ['hard', 'Calculations', 'Order: 500 mg. Available: 250 mg per 5 mL. What volume should be given?', '10 mL', '5 mL', '2.5 mL', '20 mL'],
];

const toQ = ([level, topic, q, ...opts]) => ({ level, topic, q, opts });
export const BANKS = { Pharmacy: PHARMACY.map(toQ), Nursing: NURSING.map(toQ) };
export const MEDICAL_SPECS = Object.keys(BANKS);

const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// 10 random questions from ONE bank: 4 easy + 3 medium + 3 hard, shuffled, options shuffled.
export function getMedicalQuestions(spec, mix = { easy: 4, medium: 3, hard: 3 }) {
  const bank = BANKS[spec];
  if (!bank) return null;
  const picked = Object.entries(mix).flatMap(([lv, n]) => shuffle(bank.filter(x => x.level === lv)).slice(0, n));
  return shuffle(picked).map(({ q, opts, level, topic }) => {
    const options = shuffle(opts.map((text, i) => ({ text, ok: i === 0 })));
    return { q, level, topic, options: options.map(o => o.text), correct: options.findIndex(o => o.ok) };
  });
}

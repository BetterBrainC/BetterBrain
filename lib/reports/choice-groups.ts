/**
 * Option sets for every pill choice group in the clinical report forms.
 * Lives outside the form components so the staff report editor can reach the
 * catalog without pulling the whole forms bundle into the /staff/reports route.
 */

// Underlying set — matches the Swallowing/Hand Function Assessment source docs.
export const UNDERLYING = ["DM", "Hypertension", "Heart disease", "Dyslipidemia", "CKD", "Rheumatoid", "Gout", "No"];
/** โรคประจำตัว on the letterhead — wider than the assessments' Underlying set. */
export const UNDERLYING_TH = [
  "DM", "Hypertension", "Heart disease (on pacemaker)", "Dyslipidemia",
  "Obesity", "Rheumatoid", "Gout", "CKD",
];
export const MOBILITY = ["Walk", "Wheel chair", "Walker/Stretcher/Cane"];
export const YES_NO = ["Yes", "No"];
export const INDIRECT_TEST = [
  "1.1 Being vigilant at least 10 minutes",
  "1.2 Able to cough (voluntary) or throat clearing",
  "1.3 Able to swallow saliva",
];
export const TRIALS = ["1st", "2nd", "3rd", "4th", "5th"];
export const LIQUID_TRIALS = ["3 ml", "5 ml", "10 ml", "20 ml", "50 ml"];
export const SWALLOW_RESULT = ["Result : safe to swallow, minimal risk of aspiration"];
export const CONSCIOUSNESS = ["Alert", "Stupor", "Delirium", "Semi-coma", "Coma"];
export const ORIENTATION = ["Person", "Place", "Time"];
export const FOLLOWS_COMMANDS = ["One-Step", "Multi-Step", "Unable"];
export const COMMUNICATIONS = ["Verbal", "Non-verbal", "None"];
export const FEEDING_BY = ["NG", "PEG", "IV", "Oral"];
export const DROOLING = ["ไม่มี", "มี"];
export const GOAL_ACHIEVED = ["ผ่าน", "ไม่ผ่าน"];
export const ADL_LEVELS = ["น้อย", "ปานกลาง", "ดี", "ปกติ"];
export const STRENGTH_LEVELS = ["แรงน้อย", "แรงปานกลาง", "แรงดี", "แรงปกติ"];
export const ADL_ROWS = [
  { name: "adl_bed_mobility", label: "การเคลื่อนย้ายตัวบนเตียง" },
  { name: "adl_transfer", label: "ลุกนั่งจากที่นอน/เตียงไปยังเก้าอี้" },
  { name: "adl_dressing", label: "การสวมใส่เสื้อผ้า" },
  { name: "adl_eating", label: "การรับประทานอาหาร" },
  { name: "adl_locomotion", label: "การเคลื่อนที่ภายในห้อง/บ้าน" },
  { name: "adl_toileting", label: "การใช้ห้องน้ำ" },
  { name: "adl_bathing", label: "การอาบน้ำ" },
  { name: "adl_grooming", label: "ล้างหน้า/หวีผม/แปรงฟัน" },
];
export const STRENGTH_ROWS = [
  { name: "strength_lips", label: "กล้ามเนื้อปาก" },
  { name: "strength_tongue", label: "การขยับลิ้น" },
  { name: "strength_jaw", label: "การควบคุมขากรรไกร" },
];

/** Report types that own choice groups (matches `reports.report_type`). */
export type ChoiceFormKind = "assessment_swallow" | "assessment_hand" | "assessment_report" | "summary";

export interface ChoiceGroup {
  /** Human label — the field name alone means nothing to Admin. */
  label: string;
  options: string[];
  /** false = exactly one pill (radio on the form). */
  multi: boolean;
  /** Report types whose form renders this group. */
  forms: ChoiceFormKind[];
}

const HEADER_FORMS: ChoiceFormKind[] = ["assessment_swallow", "assessment_hand"];

/**
 * Every pill choice group across the clinical forms, keyed by its payload field.
 * FormData omits an untouched checkbox/radio group entirely, so a report filed
 * with Part 1/Part 2 left blank carried no key at all and Director/Admin had
 * nothing to correct (client 20 ส.ค. 2569). The report editor rebuilds the group
 * from this catalog instead of from whatever happened to be saved.
 */
export const REPORT_CHOICE_GROUPS: Record<string, ChoiceGroup> = {
  // shared header blocks
  underlying: {
    label: "Underlying",
    options: [...new Set([...UNDERLYING, ...UNDERLYING_TH])],
    multi: true,
    forms: [...HEADER_FORMS, "assessment_report"],
  },
  mobility: { label: "Mobility", options: MOBILITY, multi: true, forms: HEADER_FORMS },
  fall_risk: { label: "Fall risk", options: YES_NO, multi: true, forms: HEADER_FORMS },
  fracture_risk: { label: "Fracture risk", options: YES_NO, multi: true, forms: HEADER_FORMS },
  // Swallowing Assessment — Part 1 / Part 2
  indirect_test: { label: "Part 1 · Indirect Swallowing Test", options: INDIRECT_TEST, multi: true, forms: ["assessment_swallow"] },
  semisolid: { label: "2.1 Semi solid trial", options: TRIALS, multi: true, forms: ["assessment_swallow"] },
  liquid: { label: "2.2 Liquid trial : Water", options: LIQUID_TRIALS, multi: true, forms: ["assessment_swallow"] },
  solid: { label: "2.3 Solid trial : Cracker", options: TRIALS, multi: true, forms: ["assessment_swallow"] },
  result: { label: "Result", options: SWALLOW_RESULT, multi: true, forms: ["assessment_swallow"] },
  // Hand Function Assessment
  consciousness: { label: "Consciousness", options: CONSCIOUSNESS, multi: true, forms: ["assessment_hand"] },
  orientation: { label: "Orientation", options: ORIENTATION, multi: true, forms: ["assessment_hand"] },
  follows_commands: { label: "Follows commands", options: FOLLOWS_COMMANDS, multi: true, forms: ["assessment_hand"] },
  communications: { label: "Communications", options: COMMUNICATIONS, multi: true, forms: ["assessment_hand"] },
  // Summary report
  feeding_by: { label: "Feeding by", options: FEEDING_BY, multi: false, forms: ["summary"] },
  drooling: { label: "Drooling", options: DROOLING, multi: false, forms: ["summary"] },
  goal_achieved: { label: "บรรลุเป้าหมาย", options: GOAL_ACHIEVED, multi: false, forms: ["summary"] },
  ...Object.fromEntries(
    ADL_ROWS.map((r) => [r.name, { label: r.label, options: ADL_LEVELS, multi: false, forms: ["summary"] as ChoiceFormKind[] }]),
  ),
  ...Object.fromEntries(
    STRENGTH_ROWS.map((r) => [r.name, { label: r.label, options: STRENGTH_LEVELS, multi: false, forms: ["summary"] as ChoiceFormKind[] }]),
  ),
};

/** The groups one report type's form actually renders. */
export function choiceGroupsFor(reportType: string): [string, ChoiceGroup][] {
  return Object.entries(REPORT_CHOICE_GROUPS).filter(([, g]) =>
    (g.forms as string[]).includes(reportType),
  );
}

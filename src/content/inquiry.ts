/**
 * The inquiry flow's questions, as data.
 *
 * Steps live here rather than in the component so copy can be edited,
 * reordered or added to without touching the form logic. Each step is one
 * easy question answered by clicking. The open text field is optional and
 * sits at the very end, after the visitor has already put effort in.
 */

export interface Choice {
  value: string;
  /** Optional second line. Context that removes hesitation. */
  hint?: string;
}

export interface Step {
  /** Key this answer is stored and submitted under */
  key: string;
  question: string;
  /** Shown under the question. Keep it short. */
  sub?: string;
  choices: Choice[];
}

// ---------------------------------------------------------------------------
// Budget bands. They qualify the lead and, just as importantly, tell a
// small business owner that there is a rung they can afford.
// ---------------------------------------------------------------------------
const BUDGET_BANDS: Choice[] = [
  { value: "Under $500", hint: "A straightforward marketing site lives here" },
  { value: "$500 to $1,500" },
  { value: "$1,500 to $5,000" },
  { value: "$5,000+" },
  { value: "Not sure yet", hint: "We can work it out together" },
];

export const steps: Step[] = [
  {
    key: "project",
    question: "What are you looking to build?",
    sub: "Pick whichever is closest. We'll get into detail later.",
    choices: [
      { value: "A website or landing page", hint: "Marketing site, storefront, portfolio" },
      { value: "A web app or custom software", hint: "Dashboards, portals, internal tools" },
      { value: "ML or automation", hint: "Predictive models, workflow automation" },
      { value: "Something else", hint: "Tell us at the end" },
    ],
  },
  {
    key: "timeline",
    question: "When do you need it?",
    choices: [
      { value: "As soon as possible" },
      { value: "In the next 1 to 3 months" },
      { value: "Later this year" },
      { value: "Just exploring for now", hint: "No pressure, we'll keep it short" },
    ],
  },
  {
    key: "budget",
    question: "What budget range are you working with?",
    sub: "A rough band is fine. It helps us scope something realistic instead of guessing.",
    choices: BUDGET_BANDS,
  },
];

/** Total steps including the final contact details step. */
export const TOTAL_STEPS = steps.length + 1;

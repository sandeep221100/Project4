import { QUESTION_SEMANTIC_MAPPINGS } from './masterProfile';
import type { RoleId } from './RoleSelect';

export type QuestionnaireQuestion = {
  id: number;
  category: string;
  question: string;
};

// Display label for each underlying semantic section. "Resume" sections are
// used to build a person's resume; "job-search" sections (see
// JOB_SEARCH_SECTIONS below) power the optional automated job-application
// questionnaire shown only if the user opts in after finishing their resume.
const categoryLabels: Record<string, string> = {
  contact: 'Contact details',
  professionalIdentity: 'Professional identity',
  summary: 'Professional summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  achievements: 'Achievements',
  certifications: 'Certifications',
  languages: 'Languages',
  additionalProfessionalInformation: 'Additional professional information',
  publications: 'Publications',
  leadership: 'Leadership',
  volunteering: 'Volunteering',
  jobPreferences: 'Job preferences',
  locationPreferences: 'Location preferences',
  salaryPreferences: 'Salary preferences',
  availability: 'Availability',
  workAuthorization: 'Work authorization',
  applicationInformation: 'Application information',
  automationInformation: 'Application automation',
  applicationOnlyInformation: 'Additional application information',
};

function humanize(field: string): string {
  return field
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\[\]/g, '')
    .replace(/\./g, ' ')
    .replace(/^./, (letter) => letter.toUpperCase());
}

// Guided, plain-language question text for every question id. Source of
// truth: questionnaire.csv (repo root). Regenerate both together — see
// scripts referenced in questionnaire.csv's header comment / replit.md.

const QUESTION_TEXT: Record<number, string> = {
  1: 'What is your full name?',
  2: 'How should your name appear on your resume?',
  3: 'What email should employers contact you on?',
  4: 'What phone number should employers use to reach you?',
  5: 'What city and state/country are you based in?',
  6: 'What\'s your LinkedIn profile URL?',
  7: 'Do you have a portfolio, personal website, or GitHub to share?',
  8: 'What role are you targeting?',
  9: 'Is there a second/alternative role title you\'d also consider?',
  10: 'In one line, how would you describe yourself professionally?',
  11: 'Do you have work experience (a job, internship, or similar) to add?',
  12: 'What\'s your job title?',
  13: 'What company or organization is this?',
  14: 'Where is/was this role based?',
  15: 'When did you start?',
  16: 'When did this role end? Leave blank if it\'s current.',
  17: 'What did you actually do in this role?',
  18: 'What are you most proud of achieving in this role?',
  19: 'What measurable results did you deliver?',
  20: 'What tools, software, or technologies did you use?',
  21: 'Do you have a previous (earlier) role to add as well?',
  22: 'What company or organization was this?',
  23: 'What was your job title?',
  24: 'Where was this role based?',
  25: 'What were the start and end dates for this role?',
  26: 'What did you do in this role?',
  27: 'What are you most proud of achieving here?',
  28: 'What measurable results did you deliver?',
  29: 'What tools, software, or technologies did you use?',
  30: 'Do you have another (third) role to add?',
  31: 'What degree or qualification did you earn (or are working toward)?',
  32: 'What did you study?',
  33: 'What school, college, or university is this?',
  34: 'Where is this institution located?',
  35: 'When did you start?',
  36: 'When did you graduate (or expect to)?',
  37: 'What was your GPA or final result? (optional)',
  38: 'Do you have academic honors, distinctions, or a notable GPA to mention?',
  39: 'Do you have a second degree or qualification to add?',
  40: 'Enter the degree, institution, and dates for your second qualification.',
  41: 'What are your strongest professional or soft skills?',
  42: 'What tools or software are you comfortable using?',
  43: 'Do you have a project you\'d like to include?',
  44: 'What\'s the project called, and what was it about?',
  45: 'What did you personally build or contribute?',
  46: 'What tools or technologies did you use?',
  47: 'What was the result or impact?',
  48: 'Do you have another project to add?',
  49: 'Have you won any awards or achievements worth mentioning?',
  50: 'What was the award or achievement?',
  51: 'Write a short professional summary in your own words.',
  52: 'What\'s the work you\'re proudest of, or your strongest skill area?',
  53: 'What 3-4 qualities or strengths best describe how you work?',
  54: 'What\'s the next step you\'re aiming for in your career?',
  55: 'What industries or types of companies interest you most?',
  56: 'What kind of problems or projects do you enjoy working on?',
  57: 'What sets you apart from other candidates for this kind of role?',
  58: 'What value or impact have you created in past roles or projects?',
  59: 'How would you describe the direction your career is heading?',
  60: 'What\'s the one thing you want an employer to take away about you?',
  61: 'Do you want to add this additional role\'s details?',
  62: 'What company, dates, and title was this?',
  63: 'What did you do in this role?',
  64: 'What are you most proud of achieving here?',
  65: 'What measurable results did you deliver?',
  66: 'What problems did you solve in this role?',
  67: 'Did you lead or manage anyone in this role?',
  68: 'What tools, software, or technologies did you use?',
  69: 'Why did you leave, or what prompted the move? (optional)',
  70: 'Anything else about your work history worth mentioning?',
  71: 'Do you have any certifications or licenses to add?',
  72: 'What\'s the certification called?',
  73: 'Who issued it?',
  74: 'When did you obtain it?',
  75: 'Does it expire? If so, when?',
  76: 'Do you have a credential ID or number? (optional)',
  77: 'Is this certification still active?',
  78: 'Any relevant training or coursework to mention?',
  79: 'Do you have another certification to add?',
  80: 'How is this certification relevant to the role you want?',
  81: 'What technical skills do you have?',
  82: 'What business or domain-specific skills do you have?',
  83: 'What analytical skills do you bring?',
  84: 'How would you describe your communication and leadership skills?',
  85: 'Any additional tools you\'re proficient in?',
  86: 'What programming languages or technical systems do you know?',
  87: 'What languages are you proficient in?',
  88: 'How would you rate your proficiency in each?',
  89: 'What\'s the skill you\'re strongest at?',
  90: 'What\'s a skill you\'re actively developing?',
  91: 'Would you like to add another project?',
  92: 'What\'s this project called?',
  93: 'What was the project about?',
  94: 'What was your role on this project?',
  95: 'What did you personally build or contribute?',
  96: 'What tools or technologies did you use?',
  97: 'What was the result or impact?',
  98: 'Who was this project for?',
  99: 'Is there a link to this project (GitHub, live site, etc.)?',
  100: 'Anything else worth noting about this project?',
  101: 'Do you have another achievement to add?',
  102: 'What was the achievement?',
  103: 'Who recognized it, and when?',
  104: 'What was the result or significance of this achievement?',
  105: 'Do you have any publications to include?',
  106: 'What did you publish, where, and when?',
  107: 'Do you have leadership or volunteering experience to add?',
  108: 'What was the role, organization, and what did you contribute?',
  109: 'Is there volunteer work you\'d like to include separately?',
  110: 'Anything else worth adding to your resume?',
  111: 'What job titles are you interested in?',
  112: 'Any alternative job titles you\'d also consider?',
  113: 'Which industries are you interested in?',
  114: 'Are there specific companies you\'d love to work for?',
  115: 'Are there companies or types of roles you\'d like to avoid?',
  116: 'What locations are you open to working in?',
  117: 'Are you open to relocating?',
  118: 'What\'s your preferred work arrangement?',
  119: 'What employment type(s) are you looking for?',
  120: 'What\'s your minimum expected salary or rate? (optional)',
  121: 'When can you start?',
  122: 'What\'s your notice period or expected availability?',
  123: 'Which country/countries are you authorized to work in?',
  124: 'Will you require visa or work sponsorship?',
  125: 'What\'s your current work authorization status?',
  126: 'Does your work authorization have an expiry date? (optional)',
  127: 'Are you willing to travel for work?',
  128: 'Do you have any work restrictions we should know about?',
  129: 'Can your work authorization be verified if asked?',
  130: 'Anything else about your availability worth noting?',
  131: 'Do you have a resume file ready to attach?',
  132: 'Do you have a cover letter ready to attach?',
  133: 'Do you have a portfolio to attach or link?',
  134: 'Do you have references you\'re able to share?',
  135: 'Who would you list as your preferred reference?',
  136: 'What company are they associated with?',
  137: 'What\'s the best way to contact them?',
  138: 'How did you typically hear about roles like this?',
  139: 'How would you summarize yourself in one line for an application form?',
  140: 'How would you answer "Tell me about yourself" in a couple of sentences?',
  141: 'For automated applications: what job titles should we search for?',
  142: 'Any alternative titles to search for as well?',
  143: 'Any priority companies to target first?',
  144: 'Any companies or industries to avoid entirely?',
  145: 'What locations should automated searches focus on?',
  146: 'What\'s the minimum salary automated applications should filter for?',
  147: 'What employment types and arrangements should be included?',
  148: 'How many years of experience should be reflected in applications?',
  149: 'Why are you interested in these kinds of roles?',
  150: 'Why should an employer hire you for these roles?',
  151: 'What\'s your date of birth? (only if a specific application requires it)',
  152: 'What\'s your nationality? (only if a specific application requires it)',
  153: 'Do you have a document proving your work authorization?',
  154: 'Have you previously worked for this company?',
  155: 'Have you previously applied to this company?',
  156: 'Are you subject to any employment restriction (e.g. non-compete)?',
  157: 'Do you need any accommodation for an interview?',
  158: 'Do you need any accommodation in the workplace?',
  159: 'Anything else you\'d like included in applications?',
  160: 'Do you confirm the information you\'ve provided is accurate?',
};

export const questionnaire: QuestionnaireQuestion[] = QUESTION_SEMANTIC_MAPPINGS.map((item) => {
  const [section] = item.semanticField.split('.');
  return {
    id: item.questionId,
    category: categoryLabels[section] ?? humanize(section),
    question: QUESTION_TEXT[item.questionId] ?? `Please provide your ${humanize(item.semanticField)}.`,
  };
});

// Raw section key (e.g. "contact") for each question id — used only to
// build role-specific, ordered category groupings below. The question's
// display `category` (human label) stays on the QuestionnaireQuestion itself.
const questionSection = new Map<number, string>(
  QUESTION_SEMANTIC_MAPPINGS.map((item) => [item.questionId, item.semanticField.split('.')[0]]),
);

const questionsBySection = questionnaire.reduce((result, question) => {
  const section = questionSection.get(question.id) ?? '';
  const existing = result.get(section) ?? [];
  existing.push(question);
  result.set(section, existing);
  return result;
}, new Map<string, QuestionnaireQuestion[]>());

export const categories = Array.from(
  questionnaire.reduce((result, question) => {
    const existing = result.get(question.category) ?? [];
    existing.push(question);
    result.set(question.category, existing);
    return result;
  }, new Map<string, QuestionnaireQuestion[]>()),
).map(([name, questions]) => ({ name, questions }));

// Sections that make up a person's RESUME, in the priority order that best
// suits each of the five audiences (see questionnaire.csv for the full
// rationale). These always come first.
export const RESUME_CATEGORY_ORDER: Record<RoleId, string[]> = {
  'students-interns': ['contact', 'education', 'professionalIdentity', 'summary', 'skills', 'projects', 'experience', 'certifications', 'achievements', 'additionalProfessionalInformation', 'publications', 'leadership', 'volunteering', 'languages'],
  'freshers-entry-level': ['contact', 'professionalIdentity', 'summary', 'education', 'skills', 'projects', 'experience', 'certifications', 'achievements', 'additionalProfessionalInformation', 'publications', 'leadership', 'volunteering', 'languages'],
  'experienced-professionals': ['contact', 'professionalIdentity', 'summary', 'experience', 'skills', 'education', 'projects', 'certifications', 'achievements', 'additionalProfessionalInformation', 'publications', 'leadership', 'volunteering', 'languages'],
  'career-switchers-returners': ['contact', 'professionalIdentity', 'summary', 'skills', 'experience', 'education', 'projects', 'additionalProfessionalInformation', 'certifications', 'achievements', 'publications', 'leadership', 'volunteering', 'languages'],
  'freelance-contract': ['contact', 'professionalIdentity', 'summary', 'experience', 'skills', 'projects', 'education', 'certifications', 'achievements', 'additionalProfessionalInformation', 'publications', 'leadership', 'volunteering', 'languages'],
};

// Sections that make up the OPTIONAL job-search / application questionnaire.
// Same order for every role; only shown if the user opts in after finishing
// their resume (see the "resume complete" checkpoint in App.tsx).
export const JOB_SEARCH_CATEGORY_ORDER: string[] = [
  'jobPreferences',
  'locationPreferences',
  'salaryPreferences',
  'availability',
  'workAuthorization',
  'applicationInformation',
  'automationInformation',
  'applicationOnlyInformation',
];

function categoriesForSections(sections: string[]): typeof categories {
  return sections
    .map((section) => {
      const questions = questionsBySection.get(section) ?? [];
      if (questions.length === 0) return null;
      return { name: categoryLabels[section] ?? humanize(section), questions };
    })
    .filter((entry): entry is { name: string; questions: QuestionnaireQuestion[] } => entry !== null);
}

// Per-role resume categories, in priority order, followed by the shared
// job-search categories. App.tsx inserts the "resume complete" checkpoint
// after `resumeCategoryCount(role)` categories and only continues into the
// remainder if the user opts in.
export const roleQuestionnaires: Record<RoleId, typeof categories> = {
  'students-interns': categoriesForSections([...RESUME_CATEGORY_ORDER['students-interns'], ...JOB_SEARCH_CATEGORY_ORDER]),
  'freshers-entry-level': categoriesForSections([...RESUME_CATEGORY_ORDER['freshers-entry-level'], ...JOB_SEARCH_CATEGORY_ORDER]),
  'experienced-professionals': categoriesForSections([...RESUME_CATEGORY_ORDER['experienced-professionals'], ...JOB_SEARCH_CATEGORY_ORDER]),
  'career-switchers-returners': categoriesForSections([...RESUME_CATEGORY_ORDER['career-switchers-returners'], ...JOB_SEARCH_CATEGORY_ORDER]),
  'freelance-contract': categoriesForSections([...RESUME_CATEGORY_ORDER['freelance-contract'], ...JOB_SEARCH_CATEGORY_ORDER]),
};

export function categoriesForRole(roleId: string | null | undefined): typeof categories {
  if (roleId && roleId in roleQuestionnaires) return roleQuestionnaires[roleId as RoleId];
  return categories;
}

// Number of categories at the start of a role's flow that belong to the
// resume itself (before the optional job-search categories). Used by
// App.tsx to show the "resume complete" checkpoint at the right point.
export function resumeCategoryCount(roleId: string | null | undefined): number {
  if (roleId && roleId in RESUME_CATEGORY_ORDER) return RESUME_CATEGORY_ORDER[roleId as RoleId].length;
  return categories.length;
}

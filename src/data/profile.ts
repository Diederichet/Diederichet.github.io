export const profile = {
  name: 'Ethan Diederich',
  linkedin: 'https://www.linkedin.com/in/diederichethan/',
  github: 'https://github.com/Diederichet',
  resume: '/ethan-diederich-resume.pdf',
  education: [{ institution: 'Clemson University', degree: 'Bachelor of Science in Computer Information Systems', detail: 'Minor in Artificial Intelligence', date: 'August 2025' }],
  certifications: [] as { title: string; verification: string; status: string }[],
};

export interface Contribution {
  id: string;
  title: string;
  need: string;
  work: string;
  significance: string;
  skills: string[];
}

export interface Role {
  slug: string;
  employer: string;
  title: string;
  dates: string;
  location: string;
  summary: string;
  context: string;
  collaboration: string;
  contributions: Contribution[];
}

export const roles: Role[] = [
  {
    slug: 'lean360', employer: 'Lean360', title: 'Junior Technical Consultant',
    dates: 'September 2025 – present', location: 'Greenville, SC',
    summary: 'I build and support business applications, reporting tools, and automated workflows. BMW Manufacturing is my primary consulting client.',
    context: 'My work starts before development. I review incoming requests with the people who run the process, define what the solution needs to do, and estimate implementation effort for resource planning and proposals.',
    collaboration: 'I demonstrate working applications to business users, coordinate user acceptance testing, and carry solutions through deployment. After release, I investigate reported issues and use feedback to decide what needs to change. Technical documentation and training materials help users and colleagues support the tools day to day.',
    contributions: [
      {id: 'document-processing', title: 'From document to structured record',
       need: 'Application information arrives in documents, but the people processing it need individual fields they can retrieve and use.',
       work: 'I built workflows using AI Builder for optical character recognition and field extraction, Power Automate to move the extracted information, and SharePoint to store it.',
       significance: 'Capturing fields in a record gives the next step in the process usable data without requiring someone to retype the entire application.',
       skills: ['Document processing', 'Workflow design', 'SharePoint']},
      {id: 'quality-reporting', title: 'Quality reporting by production shift',
       need: 'An overall defect count says little about when a pattern appeared or which shift warrants a closer look.',
       work: 'I develop database-driven reporting with Oracle APEX and PL/SQL, including time-series views, shift reporting, and configurable filters for manufacturing quality data.',
       significance: 'Stakeholders can narrow the time window and compare shifts before deciding where to investigate. A visible pattern is a starting point, not proof of a cause.',
       skills: ['Oracle APEX', 'PL/SQL', 'Quality analytics']},
      {id: 'delivery', title: 'Making delivery status visible',
       need: 'Business stakeholders need to see outstanding deliverables; technical colleagues need enough context to support the work.',
       work: 'I develop Jira dashboards and project tracking views, and organize documentation and reporting in Confluence. I also coordinate technical questions for the BMW account.',
       significance: 'A shared view of open work supports priority discussions, while written guidance preserves decisions beyond the original conversation.',
       skills: ['Jira', 'Confluence', 'Stakeholder communication']},
    ],
  },
  {
    slug: 'bmw-manufacturing', employer: 'BMW Manufacturing', title: 'Paint Shop Quality Engineering & Digitalization Co-op',
    dates: 'Spring 2024 · Fall 2024 · Summer 2025', location: 'Greer, SC',
    summary: 'Across three co-op rotations, I worked directly with Paint Shop engineers on quality reporting, component usage analysis, and continuous improvement records.',
    context: 'Working inside the manufacturing organization taught me to distinguish a reporting problem from a process problem. A shift comparison, a material estimate, and a training record each need different data and a different way for an engineer to act on it.',
    collaboration: 'I gathered requirements from engineering and quality stakeholders, demonstrated tools, and tested them with users. Alongside Power BI and Oracle development, I gained exposure to SAP and used Power Apps and Power Automate for internal processes.',
    contributions: [
      {id: 'component-usage', title: 'Putting paint usage and cost side by side',
       need: 'Material quantities alone do not tell an engineer what consumption represents in cost terms.',
       work: 'I built a Power BI report that brings paint component usage together with estimated costs for engineering review.',
       significance: 'Engineers can look at consumption and its estimated financial implications together. The estimates provide context; they are not a claim of realized savings.',
       skills: ['Power BI', 'Cost analysis', 'Manufacturing reporting']},
      {id: 'improvement-records', title: 'Tracking Black Belt training',
       need: 'Continuous improvement initiatives depend on knowing which training records are current and which still need attention.',
       work: 'I restructured the underlying records in SharePoint and developed a Power Apps application to centralize Black Belt training information.',
       significance: 'A consistent record structure makes training status easier to report and gives staff one place to maintain the information.',
       skills: ['Power Apps', 'SharePoint', 'Data modeling']},
      {id: 'shift-analysis', title: 'Investigating recurring paint defects',
       need: 'Quality engineers needed to examine defect trends across production shifts.',
       work: 'I used Oracle SQL and Oracle APEX to develop interactive quality dashboards and built digital issue-tracking and reporting tools.',
       significance: 'Engineers could use the shift views to focus root-cause investigations on recurring issues rather than treating all observations as a single total.',
       skills: ['Oracle SQL', 'Oracle APEX', 'Defect trend analysis']},
    ],
  },
  {
    slug: 'clemson-noc', employer: 'Clemson University', title: 'Network Operations Center Intern',
    dates: 'January – May 2025', location: 'Clemson, SC',
    summary: 'I monitored enterprise network infrastructure, investigated incidents, and documented technical findings.',
    context: 'At Clemson’s Network Operations Center, the immediate question was whether a service was working as expected. I supported service reliability by investigating incidents and recording what I found.',
    collaboration: 'Writing down observations made the investigation useful to the people handling resolution. That discipline carries into application support: distinguish what a user reports from what the available evidence shows.',
    contributions: [],
  },
];

interface Capability { title: string; application: string; tools: string[]; role: string; evidence: string }
export const capabilities: Capability[] = [
  { title: 'Analytics & business intelligence', application: 'I build views around the comparison an engineer needs to make: usage against estimated cost, or defect trends across shifts.', tools: ['Power BI', 'Data visualization', 'Operational reporting'], role: 'bmw-manufacturing#component-usage', evidence: 'Paint component usage and cost' },
  { title: 'Databases & reporting', application: 'I use relational data to power reports that let users choose a production shift or time window rather than request another extract.', tools: ['Oracle SQL', 'PL/SQL', 'Relational data modeling', 'Dataverse'], role: 'lean360#quality-reporting', evidence: 'Database-driven quality reporting' },
  { title: 'Business applications', application: 'I translate requirements into forms and data structures people can maintain, including a central record of Black Belt training.', tools: ['Power Apps', 'SharePoint', 'Oracle APEX'], role: 'bmw-manufacturing#improvement-records', evidence: 'Continuous improvement records' },
  { title: 'Automation & document processing', application: 'I connect document intake, field extraction, and storage so that information can move into a business workflow without full manual transcription.', tools: ['Power Automate', 'AI Builder', 'OCR'], role: 'lean360#document-processing', evidence: 'Document intake workflow' },
  { title: 'Enterprise systems & consulting', application: 'I scope requests, estimate effort, run demonstrations, and work with users through testing and production support. My manufacturing experience also includes exposure to SAP.', tools: ['Jira', 'Confluence', 'Requirements gathering', 'User acceptance testing'], role: 'lean360#delivery', evidence: 'Delivery reporting and documentation' },
];

export function experienceUrl(slug: string) {
  const [path, anchor] = slug.split('#');
  return '/experience/' + path + '/' + (anchor ? '#' + anchor : '');
}


export type UserRole = 'student' | 'coordinator' | 'guest';

export type ViewState = 
  | 'landing'
  | 'student-dashboard'
  | 'student-profile'
  | 'student-skills'
  | 'student-academics'
  | 'student-trials'
  | 'student-projects'
  | 'student-aptitude'
  | 'student-resume'
  | 'student-teachers' // New View
  | 'coordinator-dashboard'
  | 'coordinator-reports'
  | 'coordinator-students'
  | 'coordinator-drives'
  | 'coordinator-profile' // New View
  | 'settings';

export type Theme = 'light' | 'dark';
export type AppFont = 'inter' | 'roboto' | 'serif';

export interface AppSettings {
  theme: Theme;
  font: AppFont;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  fileUrl?: string;
}

export interface Subject {
  name: string;
  marks: number;
  maxMarks: number;
}

export interface Semester {
  semNumber: number;
  sgpa: number;
  subjects: Subject[];
}

export interface AcademicRecord {
  tenthMarks: number;
  twelfthMarks: number;
  extraCurricular: string[];
  semesters: Semester[];
}

export interface Certification {
  id: string;
  name: string;
  issuer?: string;
  date?: string;
  skill: string;
  fileUrl?: string;
}

export interface Student {
  id: string;
  name: string;
  usn: string;
  branch: string;
  semester: number;
  cgpa: number;
  readinessScore: number;
  readinessLabel: 'Ready' | 'Improving' | 'Needs Support';
  skills: {
    category: string;
    score: number;
  }[];
  skillTags: string[];
  projects: Project[];
  academics: AcademicRecord;
  certifications: Certification[];
  email?: string;
  phone?: string;
  github?: string;
  about?: string;
  linkedIn?: string;
  profilePic?: string;
  resumeGenerated?: boolean;
  aptitudeScore?: number;
  notifications: Notification[];
  roadmapProgress?: Record<number, 'locked' | 'in-progress' | 'completed'>;
}

export interface Coordinator {
    id: string;
    name: string;
    email: string;
    department: string;
    phone?: string;
    qualification?: string;
    about?: string;
    profilePic?: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface Notification {
  id: string;
  title: string;
  description?: string;
  date: string;
  type: 'Assessment' | 'Workshop' | 'Drive' | 'Interview' | 'Task';
  status: 'Upcoming' | 'Due' | 'Completed' | 'Missed';
  priority: 'High' | 'Medium' | 'Low';
  hasSubmission?: boolean;
  submitted?: boolean;
  read?: boolean;
  // Enhanced Fields
  subtasks?: Subtask[];
  comments?: Comment[];
  attachments?: string[]; // URLs or names
}

export interface RoadmapStep {
  id: number;
  title: string;
  description: string;
  status: 'completed' | 'in-progress' | 'locked';
  type: 'Workshop' | 'Course' | 'Project';
}

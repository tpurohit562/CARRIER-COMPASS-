
import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Badge, ProgressBar, Modal, Input, Select } from '../components/ui';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';
import { 
  CheckCircle2, Clock, Calendar, AlertCircle, ArrowUpRight, 
  BookOpen, Code, Trophy, Map, ChevronRight, Briefcase, Plus, FileText, Upload, 
  Brain, PenTool, Linkedin, XCircle, TrendingUp, BarChart as BarChartIcon,
  Mail, Phone, Github, MapPin, Globe, Edit3, Camera, Download, Award, Shuffle, Image as ImageIcon,
  Trash2, PlusCircle, GraduationCap, ExternalLink, Terminal, Target, Book, Lightbulb, Save, User, Users,
  Lock, Unlock, PlayCircle, CheckSquare, Building2, Printer, Timer, Layout
} from 'lucide-react';
import { Student, Project, Certification, Semester, RoadmapStep, Coordinator } from '../types';

// --- DATA ---
const QUOTES = [
  "Success is where preparation and opportunity meet.",
  "The future depends on what you do today.",
  "Don't watch the clock; do what it does. Keep going.",
  "Your career is a marathon, not a sprint."
];

const SKILLS_DATA = [
  { subject: 'Coding', A: 85, B: 60, fullMark: 100 },
  { subject: 'Aptitude', A: 65, B: 50, fullMark: 100 },
  { subject: 'Comm.', A: 70, B: 65, fullMark: 100 },
  { subject: 'Technical', A: 90, B: 75, fullMark: 100 },
  { subject: 'Projects', A: 80, B: 55, fullMark: 100 },
];

// --- ROADMAP DATA ---
const ROADMAP_STEPS_DEF: RoadmapStep[] = [
    { id: 1, title: 'Programming Fundamentals', description: 'Master logic building, loops, arrays and basic algorithms in C++/Java/Python.', status: 'locked', type: 'Course' },
    { id: 2, title: 'Data Structures & Algo', description: 'Learn Stacks, Queues, Trees, Graphs and Dynamic Programming.', status: 'locked', type: 'Course' },
    { id: 3, title: 'Web Development Basics', description: 'Build static pages using HTML, CSS, and vanilla JavaScript.', status: 'locked', type: 'Project' },
    { id: 4, title: 'Database Management', description: 'Understand SQL, Normalization, and connect DB to backend.', status: 'locked', type: 'Course' },
    { id: 5, title: 'Full Stack Project', description: 'Build a complete application (MERN/Django) and deploy it.', status: 'locked', type: 'Project' },
    { id: 6, title: 'Mock Interviews', description: 'Participate in peer-to-peer mock interviews.', status: 'locked', type: 'Workshop' },
];

const APTITUDE_CATEGORIES = {
    "Quantitative": [
        { q: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?", options: ["120 metres", "180 metres", "324 metres", "150 metres"], ans: 3, explanation: "Speed = 60*(5/18) m/sec = 50/3 m/sec. Length = Speed * Time = (50/3)*9 = 150m." },
        { q: "A fruit seller had some apples. He sells 40% apples and still has 420 apples. Originally, he had:", options: ["588 apples", "600 apples", "672 apples", "700 apples"], ans: 3, explanation: "Remaining % = 100-40=60%. 60% of x = 420 => x = 700." }
    ],
    "Logical": [
      { q: "Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?", options: ["(1/3)", "(1/8)", "(2/8)", "(1/16)"], ans: 1, explanation: "Each number is half the previous number." },
      { q: "SCD, TEF, UGH, ____, WKL", options: ["CMN", "UJI", "VIJ", "IJT"], ans: 2, explanation: "First letter +1, Second +2, Third +2 pattern." },
    ],
    "Verbal": [
      { q: "Antonym of 'Artificial'", options: ["Red", "Natural", "Truthful", "Solid"], ans: 1, explanation: "Natural is the opposite of Artificial." },
      { q: "Synonym of 'Brief'", options: ["Limited", "Small", "Little", "Short"], ans: 3, explanation: "Brief means short in duration." }
    ]
  };
  
const PLACEMENT_TRIALS_DATA = [
    { id: 101, company: "TechCorp", role: "SDE Intern", title: "Recruitment Drive Phase 1", type: "Coding", duration: "90 mins", description: "3 Coding Questions (Arrays, DP, Strings).", difficulty: 'Hard', status: 'Open' },
    { id: 102, company: "DataSys", role: "Analyst", title: "Aptitude & Logic Round", type: "Quiz", duration: "45 mins", description: "30 Questions covering Quant and Data Interpretation.", difficulty: 'Medium', status: 'Closed' },
    { id: 103, company: "StartUp Inc", role: "Frontend Dev", title: "React/JS Assessment", type: "Project", duration: "3 Hours", description: "Build a Todo App with specific requirements.", difficulty: 'Medium', status: 'Open' }
];

interface StudentViewProps {
  view: string;
  student: Student;
  onUpdateStudent: (updated: Partial<Student>) => void;
  onChangeView: (view: any) => void;
  readOnly?: boolean;
}

export const StudentDashboard: React.FC<StudentViewProps> = ({ view, student, onUpdateStudent, onChangeView, readOnly = false }) => {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [randomQuote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  
  // Detailed Analysis Modal
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);

  // --- APTITUDE (PRACTICE MODE) STATE ---
  const [practiceMode, setPracticeMode] = useState<'menu' | 'quiz' | 'result'>('menu');
  const [activePracticeCategory, setActivePracticeCategory] = useState<string>('');
  const [practiceQuestions, setPracticeQuestions] = useState<any[]>([]);
  const [currentPracticeIndex, setCurrentPracticeIndex] = useState(0);
  const [practiceSelectedOption, setPracticeSelectedOption] = useState<number | null>(null);
  const [practiceScore, setPracticeScore] = useState(0);

  // --- TRIALS (EXAM MODE) STATE ---
  const [examMode, setExamMode] = useState<'list' | 'active' | 'result'>('list');
  const [activeExam, setActiveExam] = useState<any>(null);
  const [examQuestions, setExamQuestions] = useState<any[]>([]);
  const [currentExamIndex, setCurrentExamIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>({}); // qIndex -> optionIndex
  const [examTimer, setExamTimer] = useState(0);

  // --- RESUME BUILDER STATE ---
  const [resumeTemplate, setResumeTemplate] = useState<'modern' | 'classic'>('modern');
  const [resumeConfig, setResumeConfig] = useState({
      showGPA: true,
      showProjects: true,
      showSkills: true,
      showCertifications: true,
  });

  // Profile Photo
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tempPhoto, setTempPhoto] = useState<string | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1);

  // Direct Profile Editing Forms
  const [profileForm, setProfileForm] = useState({
    name: student.name,
    email: student.email || '',
    phone: student.phone || '',
    about: student.about || '',
    linkedin: student.linkedIn || '',
    github: student.github || '',
    semester: student.semester.toString(),
    usn: student.usn,
    branch: student.branch,
    tenthMarks: student.academics.tenthMarks.toString(), 
    twelfthMarks: student.academics.twelfthMarks.toString() 
  });
  const [profileMessage, setProfileMessage] = useState('');

  const [newProject, setNewProject] = useState({ title: '', description: '', tech: '' });
  
  // SKILL INPUT STATE
  const [newSkillInput, setNewSkillInput] = useState('');
  const [skillError, setSkillError] = useState(''); 

  // Academics
  const [activeSemTab, setActiveSemTab] = useState<number>(1);
  const [subjectMarks, setSubjectMarks] = useState<{name: string, marks: string, maxMarks: string}[]>([
    { name: 'Mathematics', marks: '', maxMarks: '100' },
    { name: 'Core Subject 1', marks: '', maxMarks: '100' },
    { name: 'Core Subject 2', marks: '', maxMarks: '100' },
    { name: 'Elective', marks: '', maxMarks: '100' },
    { name: 'Lab', marks: '', maxMarks: '100' }
  ]);
  const [prevEducationForm, setPrevEducationForm] = useState({
    tenth: student.academics.tenthMarks.toString() || '',
    twelfth: student.academics.twelfthMarks.toString() || ''
  });

  // Project Detail View
  const [viewProject, setViewProject] = useState<Project | null>(null);

  // Teachers State
  const [teachersList, setTeachersList] = useState<Coordinator[]>([]);
  const [viewTeacher, setViewTeacher] = useState<Coordinator | null>(null);

  // Syncs
  useEffect(() => {
    setProfileForm({
      name: student.name,
      email: student.email || '',
      phone: student.phone || '',
      about: student.about || '',
      linkedin: student.linkedIn || '',
      github: student.github || '',
      semester: student.semester.toString(),
      usn: student.usn,
      branch: student.branch,
      tenthMarks: student.academics.tenthMarks ? student.academics.tenthMarks.toString() : '',
      twelfthMarks: student.academics.twelfthMarks ? student.academics.twelfthMarks.toString() : ''
    });

    setPrevEducationForm({
        tenth: student.academics.tenthMarks ? student.academics.tenthMarks.toString() : '',
        twelfth: student.academics.twelfthMarks ? student.academics.twelfthMarks.toString() : ''
    });
  }, [student]);

  // Fetch Teachers
  useEffect(() => {
      if (view === 'teachers') {
          try {
              const data = localStorage.getItem('career_compass_coordinators_v1');
              if (data) {
                  setTeachersList(Object.values(JSON.parse(data)));
              }
          } catch (e) {
              console.error("Failed to fetch teachers");
          }
      }
  }, [view]);

  // Timer for Exams
  useEffect(() => {
      let interval: any;
      if (examMode === 'active' && examTimer > 0) {
          interval = setInterval(() => {
              setExamTimer(prev => {
                  if (prev <= 1) {
                      finishExam();
                      return 0;
                  }
                  return prev - 1;
              });
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [examMode, examTimer]);

  // Sync Subject Marks when Tab changes
  useEffect(() => {
    const semData = student.academics.semesters.find(s => s.semNumber === activeSemTab);
    if (semData) {
      setSubjectMarks(semData.subjects.map(s => ({
        name: s.name,
        marks: s.marks.toString(),
        maxMarks: s.maxMarks.toString()
      })));
    } else {
      setSubjectMarks([
          { name: '', marks: '', maxMarks: '100' },
          { name: '', marks: '', maxMarks: '100' },
          { name: '', marks: '', maxMarks: '100' },
          { name: '', marks: '', maxMarks: '100' },
          { name: '', marks: '', maxMarks: '100' }
      ]);
    }
  }, [activeSemTab, student.academics.semesters]);

  const handleSaveProfile = () => {
    if (!profileForm.name.trim()) { setProfileMessage('Name is required.'); return; }
    if (profileForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
        setProfileMessage('Invalid email format.'); return;
    }

    onUpdateStudent({
      name: profileForm.name,
      email: profileForm.email,
      phone: profileForm.phone,
      about: profileForm.about,
      linkedIn: profileForm.linkedin,
      github: profileForm.github,
      usn: profileForm.usn,
      semester: parseInt(profileForm.semester) || student.semester,
      branch: profileForm.branch,
      academics: {
          ...student.academics,
          tenthMarks: parseFloat(profileForm.tenthMarks) || 0,
          twelfthMarks: parseFloat(profileForm.twelfthMarks) || 0
      }
    });
    setProfileMessage('Profile updated successfully!');
    setTimeout(() => setProfileMessage(''), 3000);
  };

  const handleUpdatePrevEducation = () => {
      onUpdateStudent({
          academics: {
              ...student.academics,
              tenthMarks: parseFloat(prevEducationForm.tenth) || 0,
              twelfthMarks: parseFloat(prevEducationForm.twelfth) || 0
          }
      });
      alert("Previous education details updated successfully!");
  };

  // Sound Effect Helper
  const playFeedbackSound = (isCorrect: boolean) => {
    try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        if (isCorrect) {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        } else {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(200, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        }
        
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
    } catch(e) {
        // Audio not supported or blocked
    }
  };

  // --- PRACTICE QUIZ LOGIC (Instant Feedback) ---
  const startPracticeQuiz = (category: string, questions: any[]) => {
    setActivePracticeCategory(category);
    setPracticeQuestions(questions);
    setCurrentPracticeIndex(0);
    setPracticeScore(0);
    setPracticeSelectedOption(null);
    setPracticeMode('quiz');
  };

  const handlePracticeOptionClick = (idx: number) => {
    if (practiceSelectedOption !== null) return; 
    setPracticeSelectedOption(idx);
    
    const isCorrect = idx === practiceQuestions[currentPracticeIndex].ans;
    if (isCorrect) {
        setPracticeScore(s => s + 1);
    }
    playFeedbackSound(isCorrect);
  };

  const handleNextPracticeQuestion = () => {
    setPracticeSelectedOption(null);
    if (currentPracticeIndex < practiceQuestions.length - 1) {
      setCurrentPracticeIndex(prev => prev + 1);
    } else {
      setPracticeMode('result');
      // Update global aptitude score average
      const finalScore = Math.round(((practiceScore + (practiceSelectedOption === practiceQuestions[currentPracticeIndex].ans ? 1 : 0)) / practiceQuestions.length) * 100);
      const newAvg = student.aptitudeScore ? Math.round((student.aptitudeScore + finalScore) / 2) : finalScore;
      onUpdateStudent({ aptitudeScore: newAvg });
    }
  };

  // --- EXAM LOGIC (No Immediate Feedback) ---
  const startExam = (trial: any) => {
      // Create mock questions based on the trial type
      // In a real app, fetch questions from DB
      let questions = [];
      if (trial.type === 'Coding') {
           questions = [
               { q: "Which data structure is best for LIFO?", options: ["Queue", "Stack", "Array", "Tree"], ans: 1 },
               { q: "Time complexity of Binary Search?", options: ["O(n)", "O(n^2)", "O(log n)", "O(1)"], ans: 2 },
               { q: "Best sorting algo for almost sorted arrays?", options: ["Quick Sort", "Merge Sort", "Insertion Sort", "Selection Sort"], ans: 2 }
           ];
      } else {
           questions = [...APTITUDE_CATEGORIES.Quantitative, ...APTITUDE_CATEGORIES.Logical];
      }
      
      setActiveExam(trial);
      setExamQuestions(questions);
      setExamAnswers({});
      setCurrentExamIndex(0);
      setExamTimer(parseInt(trial.duration) * 60 || 1800); // 30 mins default if parse fails
      setExamMode('active');
  };

  const handleExamOptionSelect = (qIndex: number, optIndex: number) => {
      setExamAnswers(prev => ({ ...prev, [qIndex]: optIndex }));
  };

  const finishExam = () => {
      setExamMode('result');
      playFeedbackSound(true); // Completion chime
  };

  const calculateExamScore = () => {
      let score = 0;
      examQuestions.forEach((q, idx) => {
          if (examAnswers[idx] === q.ans) score++;
      });
      return score;
  };

  // --- IMAGE HELPERS ---
  const handleProfilePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setTempPhoto(ev.target.result as string);
          setShowPhotoModal(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePhoto = () => {
    if (tempPhoto) {
      onUpdateStudent({ profilePic: tempPhoto });
      setShowPhotoModal(false);
      setTempPhoto(null);
    }
  };

  // --- PROJECT HELPERS ---
  const handleAddProject = () => {
    if (readOnly) return;
    const project: Project = {
      id: Date.now().toString(),
      title: newProject.title,
      description: newProject.description,
      techStack: newProject.tech.split(',').map(s => s.trim()),
      fileUrl: 'simulated_project_report.pdf'
    };
    onUpdateStudent({ projects: [...student.projects, project] });
    setShowProjectModal(false);
    setNewProject({ title: '', description: '', tech: '' });
  };

  const handleAddSkill = () => {
    if (readOnly) return;
    const skillName = newSkillInput.trim();
    if (!skillName) return;
    if (!/^[a-zA-Z\s]+$/.test(skillName)) {
        setSkillError("Invalid Skill Name: Only alphabets and spaces are allowed.");
        return;
    }
    if (student.skillTags?.includes(skillName)) {
        setSkillError("Skill already exists!");
        return;
    }
    onUpdateStudent({ skillTags: [...(student.skillTags || []), skillName] });
    setNewSkillInput('');
    setSkillError('');
    setShowAddSkillModal(false);
  };

  const handleAddSubjectRow = () => {
    setSubjectMarks([...subjectMarks, { name: '', marks: '', maxMarks: '100' }]);
  };

  const handleRemoveSubjectRow = (index: number) => {
    const newSubjects = [...subjectMarks];
    newSubjects.splice(index, 1);
    setSubjectMarks(newSubjects);
  };

  const handleSubjectChange = (index: number, field: 'name' | 'marks' | 'maxMarks', value: string) => {
      const newSubjects = [...subjectMarks];
      newSubjects[index] = { ...newSubjects[index], [field]: value };
      setSubjectMarks(newSubjects);
  };

  const handleSaveSemester = () => {
      if (readOnly) return;

      const validSubjects = subjectMarks.filter(s => s.name.trim() !== '' && s.marks !== '');
      if (validSubjects.length === 0) {
          alert("Please enter at least one subject with marks.");
          return;
      }

      let totalObtained = 0;
      let totalMax = 0;

      const formattedSubjects = validSubjects.map(s => {
          const marks = parseFloat(s.marks);
          const max = parseFloat(s.maxMarks) || 100;
          totalObtained += marks;
          totalMax += max;
          return { name: s.name, marks, maxMarks: max };
      });

      // Simple SGPA calc: (Obtained / Max) * 10
      const calculatedSGPA = parseFloat(((totalObtained / totalMax) * 10).toFixed(2));

      // Update semesters array
      const otherSems = student.academics.semesters.filter(s => s.semNumber !== activeSemTab);
      const newSem: Semester = { semNumber: activeSemTab, sgpa: calculatedSGPA, subjects: formattedSubjects };
      const updatedSemesters = [...otherSems, newSem].sort((a, b) => a.semNumber - b.semNumber);

      // Recalculate CGPA
      const totalSGPA = updatedSemesters.reduce((sum, s) => sum + s.sgpa, 0);
      const calculatedCGPA = parseFloat((totalSGPA / updatedSemesters.length).toFixed(2));

      onUpdateStudent({
          cgpa: calculatedCGPA,
          semester: Math.max(student.semester, activeSemTab),
          academics: { ...student.academics, semesters: updatedSemesters }
      });
      
      alert(`Semester ${activeSemTab} Saved! SGPA: ${calculatedSGPA}`);
  };

  // --- ROADMAP LOGIC ---
  const handleRoadmapStepClick = (stepId: number) => {
      if (readOnly) return;
      
      const currentProgress = student.roadmapProgress || {};
      const currentStatus = currentProgress[stepId] || 'locked';
      
      let newStatus: 'locked' | 'in-progress' | 'completed' = 'locked';
      
      if (currentStatus === 'locked' || !currentStatus) {
           newStatus = 'in-progress';
      } else if (currentStatus === 'in-progress') {
           newStatus = 'completed';
           playFeedbackSound(true); 
      } else {
           newStatus = 'in-progress';
      }

      onUpdateStudent({
          roadmapProgress: {
              ...currentProgress,
              [stepId]: newStatus
          }
      });
  };

  // --- UI RENDERERS ---

  // 1. Resume Builder UI
  const renderResumeBuilder = () => {
      const resumeRef = useRef<HTMLDivElement>(null);

      const handlePrint = () => {
          const content = resumeRef.current;
          if (!content) return;
          
          const printWindow = window.open('', '', 'width=800,height=900');
          if (printWindow) {
              printWindow.document.write('<html><head><title>Resume</title>');
              printWindow.document.write('<script src="https://cdn.tailwindcss.com"></script>'); 
              printWindow.document.write('</head><body class="bg-white">');
              printWindow.document.write(content.innerHTML);
              printWindow.document.write('</body></html>');
              printWindow.document.close();
              printWindow.print();
          }
      };

      return (
        <div className="flex flex-col lg:flex-row gap-8 animate-fade-in h-[calc(100vh-140px)]">
           {/* Sidebar Controls */}
           <div className="w-full lg:w-1/3 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
              <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Resume Builder</h2>
                  <Button onClick={handlePrint} size="sm" className="gap-2"><Printer className="w-4 h-4"/> Print / PDF</Button>
              </div>

              <Card title="Layout & Template">
                 <div className="grid grid-cols-2 gap-4">
                     <button 
                        onClick={() => setResumeTemplate('modern')}
                        className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${resumeTemplate === 'modern' ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500' : 'bg-white border-slate-200 hover:border-slate-300'}`}
                     >
                        <Layout className="w-6 h-6 text-brand-600" />
                        <span className="text-sm font-medium">Modern</span>
                     </button>
                     <button 
                        onClick={() => setResumeTemplate('classic')}
                        className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${resumeTemplate === 'classic' ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500' : 'bg-white border-slate-200 hover:border-slate-300'}`}
                     >
                        <FileText className="w-6 h-6 text-slate-600" />
                        <span className="text-sm font-medium">Classic</span>
                     </button>
                 </div>
              </Card>

              <Card title="Section Visibility">
                 <div className="space-y-3">
                     {[
                         { id: 'showGPA', label: 'Show CGPA/Marks' },
                         { id: 'showProjects', label: 'Show Projects' },
                         { id: 'showSkills', label: 'Show Skills' },
                         { id: 'showCertifications', label: 'Show Certifications' }
                     ].map(opt => (
                         <label key={opt.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg cursor-pointer">
                             <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{opt.label}</span>
                             <input 
                                type="checkbox" 
                                checked={(resumeConfig as any)[opt.id]}
                                onChange={(e) => setResumeConfig({...resumeConfig, [opt.id]: e.target.checked})}
                                className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
                             />
                         </label>
                     ))}
                 </div>
              </Card>
              
              <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm border border-blue-100">
                  <p className="flex gap-2"><Lightbulb className="w-4 h-4 shrink-0"/> Pro Tip: Keep your resume under 1 page. Use action verbs in project descriptions.</p>
              </div>
           </div>

           {/* Preview Area */}
           <div className="flex-1 bg-slate-200 dark:bg-slate-900 rounded-xl overflow-y-auto p-4 lg:p-10 flex justify-center shadow-inner border border-slate-200 dark:border-slate-800 custom-scrollbar">
              <div 
                ref={resumeRef} 
                className={`w-[210mm] min-h-[297mm] bg-white text-slate-900 shadow-2xl origin-top scale-[0.6] sm:scale-[0.7] lg:scale-[0.85] xl:scale-100 transition-transform duration-300 ${resumeTemplate === 'modern' ? 'flex' : 'block p-12'}`}
              >
                 {/* RESUME CONTENT */}
                 {resumeTemplate === 'modern' ? (
                     <>
                        {/* Modern Sidebar */}
                        <div className="w-1/3 bg-slate-900 text-white p-8 space-y-8">
                            <div className="text-center">
                                {student.profilePic && <img src={student.profilePic} className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4 border-slate-700" alt="Profile" />}
                                <h1 className="text-2xl font-bold uppercase tracking-wide">{student.name}</h1>
                                <p className="text-brand-400 font-medium mt-1">{student.branch} Student</p>
                            </div>
                            
                            <div className="space-y-3 text-sm text-slate-300">
                                <div className="flex items-center gap-2"><Mail className="w-4 h-4"/> {student.email}</div>
                                <div className="flex items-center gap-2"><Phone className="w-4 h-4"/> {student.phone || 'N/A'}</div>
                                <div className="flex items-center gap-2"><MapPin className="w-4 h-4"/> Bangalore, India</div>
                                {student.linkedIn && <div className="flex items-center gap-2"><Linkedin className="w-4 h-4"/> linkedin.com/in/...</div>}
                            </div>

                            {resumeConfig.showSkills && (
                                <div>
                                    <h3 className="text-white font-bold uppercase tracking-wider border-b border-slate-700 pb-2 mb-4">Skills</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {student.skillTags.map(skill => (
                                            <span key={skill} className="px-2 py-1 bg-slate-800 text-xs rounded">{skill}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                             <div>
                                <h3 className="text-white font-bold uppercase tracking-wider border-b border-slate-700 pb-2 mb-4">Education</h3>
                                <div className="space-y-4">
                                    <div>
                                        <div className="font-bold text-white">B.E. in {student.branch}</div>
                                        <div className="text-xs text-slate-400">RV College of Engineering</div>
                                        {resumeConfig.showGPA && <div className="text-xs text-brand-400 mt-1">CGPA: {student.cgpa}</div>}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white">Class XII</div>
                                        <div className="text-xs text-slate-400">Pre-University Board</div>
                                        {resumeConfig.showGPA && <div className="text-xs text-brand-400 mt-1">{student.academics.twelfthMarks}%</div>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modern Main Content */}
                        <div className="w-2/3 p-8 space-y-8">
                            <div>
                                <h3 className="text-slate-900 font-bold uppercase tracking-wider border-b-2 border-slate-200 pb-2 mb-4">Profile</h3>
                                <p className="text-sm text-slate-600 leading-relaxed">{student.about || "Passionate engineering student..."}</p>
                            </div>

                            {resumeConfig.showProjects && (
                                <div>
                                    <h3 className="text-slate-900 font-bold uppercase tracking-wider border-b-2 border-slate-200 pb-2 mb-4">Projects</h3>
                                    <div className="space-y-5">
                                        {student.projects.map(proj => (
                                            <div key={proj.id}>
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <h4 className="font-bold text-slate-800">{proj.title}</h4>
                                                </div>
                                                <p className="text-xs text-slate-500 mb-1 italic">{proj.techStack.join(', ')}</p>
                                                <p className="text-sm text-slate-600">{proj.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                             {resumeConfig.showCertifications && student.certifications.length > 0 && (
                                <div>
                                    <h3 className="text-slate-900 font-bold uppercase tracking-wider border-b-2 border-slate-200 pb-2 mb-4">Certifications</h3>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700">
                                        {student.certifications.map(cert => (
                                            <li key={cert.id}><span className="font-semibold">{cert.name}</span> - {cert.skill}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                     </>
                 ) : (
                     // CLASSIC TEMPLATE
                     <div className="space-y-6">
                         <div className="text-center border-b-2 border-black pb-6">
                             <h1 className="text-4xl font-serif font-bold mb-2">{student.name}</h1>
                             <p className="text-sm text-gray-600">{student.email} | {student.phone} | {student.linkedIn}</p>
                         </div>

                         <div>
                             <h3 className="font-serif font-bold text-lg uppercase border-b border-gray-300 mb-3">Education</h3>
                             <div className="flex justify-between mb-2">
                                 <div>
                                     <div className="font-bold">Bachelor of Engineering, {student.branch}</div>
                                     <div className="text-sm text-gray-600">RV College of Engineering</div>
                                 </div>
                                 <div className="text-right">
                                     <div className="text-sm font-bold">2021 - 2025</div>
                                     {resumeConfig.showGPA && <div className="text-sm">CGPA: {student.cgpa}</div>}
                                 </div>
                             </div>
                         </div>

                         {resumeConfig.showSkills && (
                            <div>
                                <h3 className="font-serif font-bold text-lg uppercase border-b border-gray-300 mb-3">Technical Skills</h3>
                                <p className="text-sm text-gray-800">{student.skillTags.join(' • ')}</p>
                            </div>
                         )}

                         {resumeConfig.showProjects && (
                             <div>
                                 <h3 className="font-serif font-bold text-lg uppercase border-b border-gray-300 mb-3">Projects</h3>
                                 {student.projects.map(proj => (
                                     <div key={proj.id} className="mb-4">
                                         <div className="flex justify-between">
                                             <h4 className="font-bold">{proj.title}</h4>
                                         </div>
                                         <p className="text-xs text-gray-500 mb-1">{proj.techStack.join(', ')}</p>
                                         <p className="text-sm text-gray-700">{proj.description}</p>
                                     </div>
                                 ))}
                             </div>
                         )}
                     </div>
                 )}
              </div>
           </div>
        </div>
      );
  }

  // 2. Aptitude Practice Menu
  const renderAptitudeMenu = () => (
    <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2"><Brain className="w-8 h-8 text-brand-500" /> Daily Training Arena</h2>
                <p className="text-slate-500 dark:text-slate-400">Quick-fire quizzes with instant feedback to keep you sharp.</p>
            </div>
            <div className="text-right flex items-center gap-4">
                <div className="hidden md:block">
                    <div className="text-xs text-slate-400 uppercase font-bold">Current Streak</div>
                    <div className="text-2xl font-bold text-amber-500 flex items-center justify-end gap-1">5 Days <Award className="w-5 h-5"/></div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(APTITUDE_CATEGORIES).map(([cat, questions]) => (
                <Card key={cat} className="hover:border-brand-500 cursor-pointer transition-all hover:shadow-lg group" onClick={() => startPracticeQuiz(cat, questions)}>
                    <div className={`h-32 rounded-t-xl flex items-center justify-center ${cat === 'Quantitative' ? 'bg-amber-100 text-amber-600' : cat === 'Logical' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        <Brain className="w-12 h-12 group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="p-4">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{cat} Reasoning</h3>
                        <p className="text-sm text-slate-500 mb-4">{questions.length} Questions • Instant Feedback</p>
                        <Button className="w-full group-hover:bg-brand-600 group-hover:text-white transition-colors" variant="outline">Start Practice</Button>
                    </div>
                </Card>
            ))}
        </div>
    </div>
  );

  // 3. Aptitude Practice Interface (Instant Feedback)
  const renderPracticeInterface = () => {
    const question = practiceQuestions[currentPracticeIndex];
    const isAnswered = practiceSelectedOption !== null;
    const isCorrect = practiceSelectedOption === question.ans;

    return (
      <div className="max-w-3xl mx-auto animate-fade-in pt-6">
        <div className="mb-6 flex justify-between items-center">
          <span className="text-sm font-medium text-slate-500 uppercase tracking-widest">{activePracticeCategory} • Q{currentPracticeIndex + 1}</span>
          <Button variant="ghost" size="sm" onClick={() => setPracticeMode('menu')}>Quit Practice</Button>
        </div>
        
        <ProgressBar value={((currentPracticeIndex + 1) / practiceQuestions.length) * 100} className="mb-8" />

        <Card className="mb-6 border-t-4 border-t-brand-500">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-6 leading-relaxed p-2">
            {question.q}
          </h3>

          <div className="space-y-3">
            {question.options.map((opt: string, idx: number) => {
              let btnClass = "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex justify-between items-center";
              
              if (isAnswered) {
                if (idx === question.ans) btnClass = "w-full text-left p-4 rounded-xl border border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 flex justify-between items-center shadow-md scale-[1.01]";
                else if (idx === practiceSelectedOption) btnClass = "w-full text-left p-4 rounded-xl border border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 flex justify-between items-center";
                else btnClass = "w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 opacity-50 flex justify-between items-center";
              }

              return (
                <button 
                  key={idx} 
                  onClick={() => handlePracticeOptionClick(idx)}
                  disabled={isAnswered}
                  className={btnClass}
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">{opt}</span>
                  {isAnswered && idx === question.ans && <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-scale-in" />}
                  {isAnswered && idx === practiceSelectedOption && idx !== question.ans && <XCircle className="w-5 h-5 text-rose-600 animate-scale-in" />}
                </button>
              );
            })}
          </div>
        </Card>

        {isAnswered && (
          <div className="animate-fade-in-up">
            <div className={`mb-6 p-4 border rounded-xl ${isCorrect ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10' : 'bg-blue-50 border-blue-100 dark:bg-blue-900/10'}`}>
              <h4 className="font-semibold mb-1 flex items-center gap-2 text-slate-900 dark:text-white">
                <Lightbulb className="w-4 h-4" /> Explanation
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300">{question.explanation}</p>
            </div>
            
            <div className="flex justify-end">
              <Button onClick={handleNextPracticeQuestion} size="lg" className="px-8 shadow-lg shadow-brand-500/20">
                {currentPracticeIndex < practiceQuestions.length - 1 ? 'Next Question' : 'View Results'}
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 4. Mock Drive Exam Interface (Timed, No Feedback)
  const renderExamInterface = () => {
      const formatTime = (seconds: number) => {
          const m = Math.floor(seconds / 60);
          const s = seconds % 60;
          return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      };

      const currentQ = examQuestions[currentExamIndex];

      return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-fade-in">
             {/* Question Area */}
             <div className="flex-1 flex flex-col">
                 <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex justify-between items-center mb-4">
                     <div>
                         <h3 className="font-bold text-slate-900 dark:text-white">{activeExam?.company} Placement Drive</h3>
                         <span className="text-xs text-slate-500">{activeExam?.role} Role</span>
                     </div>
                     <div className={`text-xl font-mono font-bold px-4 py-2 rounded-lg ${examTimer < 60 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-700'}`}>
                         {formatTime(examTimer)}
                     </div>
                 </div>

                 <Card className="flex-1 flex flex-col p-6 overflow-y-auto">
                     <div className="mb-6">
                         <span className="text-sm font-semibold text-slate-400 uppercase">Question {currentExamIndex + 1} of {examQuestions.length}</span>
                         <h4 className="text-lg font-medium text-slate-900 dark:text-white mt-2 leading-relaxed">{currentQ.q}</h4>
                     </div>
                     
                     <div className="space-y-3 mb-6">
                         {currentQ.options.map((opt: string, idx: number) => (
                             <button
                                key={idx}
                                onClick={() => handleExamOptionSelect(currentExamIndex, idx)}
                                className={`w-full text-left p-4 rounded-xl border transition-all ${
                                    examAnswers[currentExamIndex] === idx 
                                    ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500' 
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                                }`}
                             >
                                 <div className="flex items-center gap-3">
                                     <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${examAnswers[currentExamIndex] === idx ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-300'}`}>
                                         {String.fromCharCode(65 + idx)}
                                     </div>
                                     <span className="text-sm">{opt}</span>
                                 </div>
                             </button>
                         ))}
                     </div>

                     <div className="mt-auto flex justify-between pt-6 border-t border-slate-100 dark:border-slate-700">
                         <Button 
                            variant="outline" 
                            disabled={currentExamIndex === 0}
                            onClick={() => setCurrentExamIndex(p => p - 1)}
                         >
                             Previous
                         </Button>
                         <Button 
                            disabled={currentExamIndex === examQuestions.length - 1}
                            onClick={() => setCurrentExamIndex(p => p + 1)}
                         >
                             Next
                         </Button>
                     </div>
                 </Card>
             </div>

             {/* Sidebar Palette */}
             <div className="w-full lg:w-72 bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 p-6 flex flex-col">
                 <h4 className="font-bold text-slate-900 dark:text-white mb-4">Question Palette</h4>
                 <div className="grid grid-cols-4 gap-2 mb-6">
                     {examQuestions.map((_, idx) => (
                         <button 
                            key={idx}
                            onClick={() => setCurrentExamIndex(idx)}
                            className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                                currentExamIndex === idx 
                                ? 'ring-2 ring-black dark:ring-white z-10' 
                                : ''
                            } ${
                                examAnswers[idx] !== undefined
                                ? 'bg-blue-500 text-white'
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                            }`}
                         >
                             {idx + 1}
                         </button>
                     ))}
                 </div>
                 
                 <div className="space-y-2 mt-auto">
                     <div className="flex justify-between text-xs text-slate-500">
                         <span>Answered</span>
                         <span>{Object.keys(examAnswers).length}</span>
                     </div>
                     <div className="flex justify-between text-xs text-slate-500">
                         <span>Remaining</span>
                         <span>{examQuestions.length - Object.keys(examAnswers).length}</span>
                     </div>
                     <Button className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={finishExam}>
                         Submit Test
                     </Button>
                 </div>
             </div>
        </div>
      );
  };

  const renderExamResult = () => {
      const score = calculateExamScore();
      const percentage = Math.round((score / examQuestions.length) * 100);
      const passed = percentage >= 60;

      return (
        <div className="max-w-xl mx-auto py-12 text-center animate-fade-in">
             <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${passed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                 {passed ? <Trophy className="w-12 h-12" /> : <AlertCircle className="w-12 h-12" />}
             </div>
             
             <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                 {passed ? "Assessment Cleared!" : "Assessment Failed"}
             </h2>
             <p className="text-slate-500 mb-8">
                 {passed 
                    ? `Great job! You scored above the cutoff for ${activeExam?.company}.` 
                    : `Don't worry. Keep practicing to improve your score for ${activeExam?.company}.`
                 }
             </p>

             <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 mb-8 grid grid-cols-2 gap-4 border border-slate-200 dark:border-slate-700">
                 <div className="space-y-1">
                     <div className="text-3xl font-bold text-slate-900 dark:text-white">{score}/{examQuestions.length}</div>
                     <div className="text-xs text-slate-400 uppercase">Correct Answers</div>
                 </div>
                 <div className="space-y-1">
                     <div className={`text-3xl font-bold ${passed ? 'text-emerald-500' : 'text-rose-500'}`}>{percentage}%</div>
                     <div className="text-xs text-slate-400 uppercase">Total Score</div>
                 </div>
             </div>

             <Button onClick={() => setExamMode('list')} className="w-full">Back to Drives</Button>
        </div>
      );
  };

  // --- MAIN RENDER SWITCH ---

  if (view === 'dashboard') {
    // Derived Calculations
    const lastSem = student.academics.semesters.length > 0 ? student.academics.semesters[student.academics.semesters.length - 1] : null;
    const readinessColor = student.readinessScore > 75 ? 'text-emerald-700 dark:text-emerald-400' : student.readinessScore > 50 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400';

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-end mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Welcome back, {student.name.split(' ')[0]}</p>
          </div>
          <span className="text-xs font-semibold bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500">
             {randomQuote}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 relative overflow-hidden">
             <div className="flex flex-col md:flex-row h-full">
                <div className="w-full md:w-1/2 p-2">
                   <div className="flex items-center gap-2 mb-4">
                      <Trophy className="w-5 h-5 text-brand-600" />
                      <span className="font-bold text-slate-700 dark:text-slate-200">Placement Readiness</span>
                   </div>
                   <div className="flex items-center gap-4 mb-2">
                     <div className={`text-5xl font-bold ${readinessColor}`}>{student.readinessScore}%</div>
                      {student.aptitudeScore !== undefined && student.aptitudeScore > 0 && (
                        <Badge variant="info" className="h-fit py-1">Aptitude: {student.aptitudeScore}%</Badge>
                      )}
                   </div>
                   <p className="text-slate-600 dark:text-slate-300 text-sm mb-6">You are {student.readinessLabel}. Your technical skills are strong, focus on Aptitude.</p>
                   <Button size="sm" onClick={() => setShowAnalysisModal(true)}>View Detailed Analysis</Button>
                </div>
                <div className="w-full md:w-1/2 h-[200px]">
                   <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={SKILLS_DATA}>
                        <PolarGrid stroke="#94a3b8" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="Student" dataKey="A" stroke="#0d9488" fill="#0d9488" fillOpacity={0.5} />
                        <Tooltip />
                      </RadarChart>
                   </ResponsiveContainer>
                </div>
             </div>
          </Card>

          <div className="space-y-4">
             <Card onClick={() => onChangeView('academics')} className="cursor-pointer hover:border-brand-500 transition-colors">
                <div className="flex justify-between items-start">
                   <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Aggregate CGPA</p>
                      <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{student.cgpa || '0.0'}</h3>
                   </div>
                   <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg text-emerald-600">
                      <GraduationCap className="w-6 h-6" />
                   </div>
                </div>
                <div className="mt-4">
                   <ProgressBar value={(student.cgpa / 10) * 100} color="bg-emerald-600" />
                </div>
             </Card>

             <Card onClick={() => onChangeView('projects')} className="cursor-pointer hover:border-blue-500 transition-colors">
                <div className="flex justify-between items-start">
                   <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Projects</p>
                      <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{student.projects.length}</h3>
                   </div>
                   <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600">
                      <Code className="w-6 h-6" />
                   </div>
                </div>
                <div className="mt-4 flex gap-2">
                   {student.skillTags.slice(0,3).map(tag => (
                      <span key={tag} className="text-[10px] px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-600">{tag}</span>
                   ))}
                </div>
             </Card>
          </div>
        </div>
        
        {/* Detailed Analysis Modal */}
        <Modal isOpen={showAnalysisModal} onClose={() => setShowAnalysisModal(false)} title="Readiness Breakdown">
            <div className="space-y-6">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-3">Skill Matrix</h4>
                    <div className="space-y-3">
                        {SKILLS_DATA.map((s) => (
                            <div key={s.subject}>
                                <div className="flex justify-between text-xs mb-1 text-slate-600 dark:text-slate-300">
                                    <span>{s.subject}</span>
                                    <span>{s.A}%</span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                    <div className="bg-brand-600 h-2 rounded-full" style={{ width: `${s.A}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Modal>
      </div>
    );
  }

  // --- VIEW: SKILL ROADMAP ---
  if (view === 'skills') {
      const progress = student.roadmapProgress || {};
      return (
          <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
             <div className="text-center mb-10">
                 <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Your Path to Employment</h2>
                 <p className="text-slate-500 mt-2">Follow these steps to master the skills needed for top placements.</p>
             </div>

             <div className="relative">
                 <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                 <div className="space-y-12">
                     {ROADMAP_STEPS_DEF.map((step, index) => {
                         const status = progress[step.id] || 'locked';
                         const isCompleted = status === 'completed';
                         const isInProgress = status === 'in-progress';

                         return (
                             <div key={step.id} className="relative flex gap-8 group">
                                 <button 
                                     onClick={() => handleRoadmapStepClick(step.id)}
                                     disabled={readOnly}
                                     className={`relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center border-4 shadow-lg transition-all duration-300 ${isCompleted ? 'bg-emerald-500 border-white text-white' : isInProgress ? 'bg-white border-brand-500 text-brand-600' : 'bg-slate-100 border-white text-slate-400 grayscale'}`}
                                 >
                                     {isCompleted ? <CheckCircle2 className="w-8 h-8" /> : isInProgress ? <PlayCircle className="w-8 h-8" /> : <Lock className="w-6 h-6" />}
                                 </button>
                                 <div 
                                    className={`flex-1 p-6 rounded-2xl border transition-all cursor-pointer ${isCompleted ? 'bg-emerald-50/50 border-emerald-100' : isInProgress ? 'bg-white border-brand-200 shadow-lg shadow-brand-500/5' : 'bg-slate-50 border-slate-100 opacity-70'} hover:shadow-md`}
                                    onClick={() => handleRoadmapStepClick(step.id)}
                                 >
                                     <div className="flex justify-between items-start mb-2">
                                         <Badge variant={step.type === 'Project' ? 'warning' : 'info'}>{step.type}</Badge>
                                         <span className={`text-xs font-bold uppercase tracking-wider ${isCompleted ? 'text-emerald-600' : isInProgress ? 'text-brand-600' : 'text-slate-400'}`}>
                                             {isCompleted ? 'Completed' : isInProgress ? 'In Progress' : 'Locked'}
                                         </span>
                                     </div>
                                     <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{step.title}</h3>
                                     <p className="text-slate-600 dark:text-slate-400">{step.description}</p>
                                     {isInProgress && !readOnly && (
                                         <div className="mt-4 pt-4 border-t border-dashed border-brand-200">
                                             <Button size="sm" className="w-full gap-2">Mark as Complete <ArrowUpRight className="w-4 h-4"/></Button>
                                         </div>
                                     )}
                                 </div>
                             </div>
                         );
                     })}
                 </div>
             </div>
          </div>
      );
  }

  // --- VIEW: PLACEMENT TRIALS (EXAM MODE) ---
  if (view === 'trials') {
    if (examMode === 'active') return renderExamInterface();
    if (examMode === 'result') return renderExamResult();

    return (
      <div className="space-y-8 animate-fade-in">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white flex flex-col md:flex-row justify-between items-center shadow-xl">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Mock Placement Drives</h3>
              <p className="text-slate-300">Simulate real timed assessments from top tier companies.</p>
            </div>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
               <div className="bg-white/10 p-3 rounded-lg text-center backdrop-blur-sm">
                   <div className="text-2xl font-bold text-white">3</div>
                   <div className="text-[10px] text-slate-300 uppercase tracking-widest">Active</div>
               </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLACEMENT_TRIALS_DATA.map(trial => (
              <div key={trial.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
                  <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                  <div className="p-6 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                                  <Building2 className="w-6 h-6 text-slate-600" />
                              </div>
                              <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{trial.company}</h4>
                                  <span className="text-xs text-slate-500">{trial.role}</span>
                              </div>
                          </div>
                          <Badge variant={trial.difficulty === 'Hard' ? 'danger' : 'warning'}>{trial.difficulty}</Badge>
                      </div>
                      
                      <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-2">{trial.title}</h3>
                      <p className="text-sm text-slate-500 mb-6 line-clamp-2">{trial.description}</p>
                      
                      <div className="mt-auto space-y-4">
                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
                            <span className="flex items-center gap-2"><Clock className="w-3 h-3"/> {trial.duration}</span>
                            <span className="flex items-center gap-2"><Code className="w-3 h-3"/> {trial.type}</span>
                            <span className="flex items-center gap-2"><Users className="w-3 h-3"/> 200+ Taking</span>
                            <span className="flex items-center gap-2"><Calendar className="w-3 h-3"/> {trial.status}</span>
                        </div>
                        
                        <Button 
                            className="w-full shadow-lg shadow-blue-500/10 bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={() => startExam(trial)}
                            disabled={trial.status === 'Closed'}
                        >
                            {trial.status === 'Closed' ? 'Drive Closed' : 'Start Assessment'}
                        </Button>
                      </div>
                  </div>
              </div>
            ))}
        </div>
      </div>
    );
  }

  // --- VIEW: APTITUDE (PRACTICE MODE) ---
  if (view === 'aptitude') {
    if (practiceMode === 'menu') return renderAptitudeMenu();
    if (practiceMode === 'quiz') return renderPracticeInterface();
    if (practiceMode === 'result') {
         // Reuse a simple result view or custom one for practice
         return (
             <div className="animate-fade-in pb-10 text-center py-10">
                <div className="w-24 h-24 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Target className="w-12 h-12" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Practice Session Complete</h2>
                <p className="text-slate-500 mb-8">You answered {practiceScore} correctly out of {practiceQuestions.length}</p>
                <div className="flex justify-center gap-4">
                    <Button onClick={() => setPracticeMode('menu')} variant="outline">Back to Menu</Button>
                    <Button onClick={() => startPracticeQuiz(activePracticeCategory, practiceQuestions)}>Practice Again</Button>
                </div>
             </div>
         )
    }
  }

  // --- VIEW: RESUME BUILDER (NEW) ---
  if (view === 'resume') {
      return renderResumeBuilder();
  }

  // --- VIEW: TEACHERS ---
  if (view === 'teachers') {
      return (
          <div className="space-y-6 animate-fade-in">
             <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Teachers & Coordinators</h2>
                  <p className="text-slate-500 dark:text-slate-400">Connect with your faculty and mentors.</p>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {teachersList.length > 0 ? teachersList.map(teacher => (
                     <Card key={teacher.id} onClick={() => setViewTeacher(teacher)} className="cursor-pointer hover:shadow-md hover:border-brand-500 transition-all">
                         <div className="flex items-center gap-4 mb-4">
                             <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-xl font-bold">
                                 {teacher.name.charAt(0)}
                             </div>
                             <div>
                                 <h3 className="font-bold text-slate-900 dark:text-white">{teacher.name}</h3>
                                 <p className="text-xs text-slate-500">{teacher.department} Department</p>
                             </div>
                         </div>
                         <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 mb-4">{teacher.about || "No additional details provided."}</p>
                         <Button variant="outline" size="sm" className="w-full">View Profile</Button>
                     </Card>
                 )) : (
                     <div className="col-span-full text-center py-12 text-slate-500">No teachers found.</div>
                 )}
             </div>
             {/* Teacher Detail Modal */}
             <Modal isOpen={!!viewTeacher} onClose={() => setViewTeacher(null)} title="Teacher Profile">
                {viewTeacher && (
                    <div className="space-y-6 text-center">
                        <div className="w-24 h-24 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-4xl font-bold mx-auto mb-4">{viewTeacher.name.charAt(0)}</div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{viewTeacher.name}</h2>
                            <p className="text-brand-600 font-medium">{viewTeacher.qualification}</p>
                            <p className="text-slate-500 text-sm">{viewTeacher.department}</p>
                        </div>
                        <div className="flex justify-center gap-4 py-4 border-y border-slate-100 dark:border-slate-700">
                             <div className="text-center">
                                 <Mail className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                                 <span className="text-xs text-slate-600 dark:text-slate-300">{viewTeacher.email}</span>
                             </div>
                             {viewTeacher.phone && (
                                <div className="text-center">
                                    <Phone className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                                    <span className="text-xs text-slate-600 dark:text-slate-300">{viewTeacher.phone}</span>
                                </div>
                             )}
                        </div>
                        <div className="text-left bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                            <h4 className="font-bold text-slate-900 dark:text-white mb-2 text-sm uppercase">About</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{viewTeacher.about || "No bio available."}</p>
                        </div>
                    </div>
                )}
             </Modal>
          </div>
      );
  }

  // --- VIEW: PROFILE ---
  if (view === 'profile') {
      return (
      <div className="animate-fade-in">
        <div className="relative mb-8">
           <div className="h-40 w-full bg-gradient-to-r from-brand-600 to-blue-600 rounded-t-2xl"></div>
           <div className="bg-white dark:bg-slate-800 rounded-b-2xl border-x border-b border-slate-200 dark:border-slate-700 p-6 pt-16 relative shadow-sm">
              <div className="absolute -top-12 left-8">
                 <div className="relative group cursor-pointer" onClick={() => !readOnly && fileInputRef.current?.click()}>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfilePhotoSelect} />
                    <div className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 bg-white overflow-hidden shadow-lg">
                       <img src={student.profilePic || "https://picsum.photos/200"} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                    {!readOnly && (
                       <div className="absolute bottom-0 right-0 p-1.5 bg-slate-900 text-white rounded-full border-2 border-white cursor-pointer hover:bg-black">
                          <Camera className="w-3 h-3" />
                       </div>
                    )}
                 </div>
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center pl-4 md:pl-32 gap-4">
                 <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{student.name}</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-2 mt-1">
                       {student.usn} <span className="w-1 h-1 bg-slate-300 rounded-full"></span> 
                       {student.branch} <span className="w-1 h-1 bg-slate-300 rounded-full"></span> 
                       Sem {student.semester}
                    </p>
                 </div>
                 {!readOnly && (
                   <Button onClick={handleSaveProfile} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
                      <Save className="w-4 h-4" /> Save Profile
                   </Button>
                 )}
              </div>
           </div>
        </div>
        
        {profileMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg animate-fade-in text-center font-medium">
                {profileMessage}
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="space-y-6">
              <Card title="Contact & Links">
                 <div className="space-y-4">
                     <Input 
                        label="Email" 
                        value={profileForm.email} 
                        onChange={e => setProfileForm({...profileForm, email: e.target.value})} 
                        className="bg-slate-50 dark:bg-slate-900/50"
                        readOnly={readOnly}
                     />
                     <Input 
                        label="Phone" 
                        value={profileForm.phone} 
                        onChange={e => setProfileForm({...profileForm, phone: e.target.value})} 
                        className="bg-slate-50 dark:bg-slate-900/50"
                        readOnly={readOnly}
                     />
                     <Input 
                        label="LinkedIn URL" 
                        placeholder="https://linkedin.com/in/..." 
                        value={profileForm.linkedin} 
                        onChange={e => setProfileForm({...profileForm, linkedin: e.target.value})}
                        className="bg-slate-50 dark:bg-slate-900/50"
                        readOnly={readOnly}
                     />
                     <Input 
                        label="GitHub URL" 
                        placeholder="https://github.com/..." 
                        value={profileForm.github} 
                        onChange={e => setProfileForm({...profileForm, github: e.target.value})}
                        className="bg-slate-50 dark:bg-slate-900/50"
                        readOnly={readOnly}
                     />
                 </div>
                 <div className="mt-4 flex gap-3 justify-center">
                    {profileForm.linkedin && (
                       <a href={profileForm.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-[#0077b5] text-white rounded text-xs font-medium hover:bg-[#006097] transition-colors">
                          <Linkedin className="w-3 h-3" /> LinkedIn Profile
                       </a>
                    )}
                 </div>
              </Card>

              <Card title="Academic Snapshot">
                 <div className="space-y-4">
                     <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                        <label className="block text-xs text-slate-500 uppercase mb-1">10th Grade (%)</label>
                        <input 
                            type="number" 
                            className="w-full bg-transparent font-bold text-slate-900 dark:text-white outline-none"
                            value={profileForm.tenthMarks}
                            onChange={e => setProfileForm({...profileForm, tenthMarks: e.target.value})}
                            placeholder="0.0"
                            readOnly={readOnly}
                        />
                     </div>
                     <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                        <label className="block text-xs text-slate-500 uppercase mb-1">12th Grade (%)</label>
                        <input 
                            type="number" 
                            className="w-full bg-transparent font-bold text-slate-900 dark:text-white outline-none"
                            value={profileForm.twelfthMarks}
                            onChange={e => setProfileForm({...profileForm, twelfthMarks: e.target.value})}
                            placeholder="0.0"
                            readOnly={readOnly}
                        />
                     </div>
                 </div>
              </Card>
           </div>

           <div className="lg:col-span-2 space-y-6">
              <Card title="About Me">
                 <textarea 
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-slate-700 dark:text-slate-300 text-sm min-h-[100px]"
                    value={profileForm.about}
                    onChange={e => setProfileForm({...profileForm, about: e.target.value})}
                    placeholder="Write a brief bio about yourself..."
                    readOnly={readOnly}
                 ></textarea>
              </Card>
              
              <Card title="Skills & Competencies" action={!readOnly ? <Button variant="ghost" size="sm" onClick={() => setShowAddSkillModal(true)}><Plus className="w-4 h-4"/></Button> : undefined}>
                 <div className="flex flex-wrap gap-2">
                    {student.skillTags.length > 0 ? student.skillTags.map(tag => (
                       <span key={tag} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-full text-xs font-medium flex items-center gap-2">
                          {tag}
                          {!readOnly && (
                            <button 
                                className="hover:text-rose-500"
                                onClick={() => onUpdateStudent({ skillTags: student.skillTags.filter(t => t !== tag) })}
                            >
                                &times;
                            </button>
                          )}
                       </span>
                    )) : (
                        <span className="text-slate-400 text-sm italic">No skills added. Click + to add.</span>
                    )}
                 </div>
              </Card>
           </div>
        </div>

        {/* Modals */}
        <Modal isOpen={showAddSkillModal} onClose={() => setShowAddSkillModal(false)} title="Add Skill">
           <div className="space-y-4">
              <p className="text-sm text-slate-500">Enter a skill (e.g., Python, Project Management).</p>
              <Input 
                label="Skill Name"
                placeholder="e.g. React Native"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                error={skillError}
              />
              <Button onClick={handleAddSkill} className="w-full">Add Skill</Button>
           </div>
        </Modal>

        <Modal isOpen={showPhotoModal} onClose={() => setShowPhotoModal(false)} title="Crop & Save">
           <div className="space-y-4">
              <div className="relative h-64 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                 {tempPhoto && <img src={tempPhoto} style={{ transform: `scale(${photoZoom})` }} className="max-h-full max-w-full object-contain" />}
              </div>
              <input type="range" min="1" max="3" step="0.1" value={photoZoom} onChange={e => setPhotoZoom(parseFloat(e.target.value))} className="w-full" />
              <Button onClick={handleSavePhoto} className="w-full">Save Photo</Button>
           </div>
        </Modal>
      </div>
    );
  }

  // --- VIEW: PROJECTS ---
  if (view === 'projects') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Project Portfolio</h2>
            <p className="text-slate-500 dark:text-slate-400">Showcase your practical experience.</p>
          </div>
          <Button onClick={() => setShowProjectModal(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add Project
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {student.projects.map((project) => (
            <Card 
                key={project.id} 
                className="flex flex-col h-full hover:shadow-lg transition-shadow cursor-pointer border border-slate-200 dark:border-slate-700"
                onClick={() => setViewProject(project)}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Code className="w-6 h-6" />
                </div>
                <div className="flex gap-2">
                   <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={(e) => { e.stopPropagation(); }}><Edit3 className="w-4 h-4" /></Button>
                </div>
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2 line-clamp-1">{project.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm mb-4 flex-1 line-clamp-3">{project.description}</p>
              
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {project.techStack.slice(0, 3).map((tech) => (
                    <span key={tech} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs rounded-md border border-slate-200 dark:border-slate-700">
                      {tech}
                    </span>
                  ))}
                  {project.techStack.length > 3 && (
                      <span className="px-2 py-1 bg-slate-50 text-slate-500 text-xs rounded-md border border-slate-200">+{project.techStack.length - 3}</span>
                  )}
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-2">
                   <Button size="sm" variant="outline" className="w-full text-xs">View Details</Button>
                </div>
              </div>
            </Card>
          ))}
          
          <button 
            onClick={() => setShowProjectModal(true)}
            className="flex flex-col items-center justify-center h-full min-h-[250px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
          >
            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full mb-3 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 text-slate-400" />
            </div>
            <span className="font-medium text-slate-600 dark:text-slate-400">Add New Project</span>
          </button>
        </div>
         <Modal isOpen={showProjectModal} onClose={() => setShowProjectModal(false)} title="Add New Project">
          <div className="space-y-4">
            <Input 
              label="Project Title" 
              placeholder="e.g. AI-based Attendance System"
              value={newProject.title}
              onChange={(e) => setNewProject({...newProject, title: e.target.value})}
            />
            <div>
               <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
               <textarea 
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white transition-all h-24 resize-none"
                  placeholder="Briefly describe what you built..."
                  value={newProject.description}
                  onChange={(e) => setNewProject({...newProject, description: e.target.value})}
               ></textarea>
            </div>
            <Input 
              label="Tech Stack (Comma separated)" 
              placeholder="React, Python, Firebase..."
              value={newProject.tech}
              onChange={(e) => setNewProject({...newProject, tech: e.target.value})}
            />
            <Button className="w-full mt-2" onClick={handleAddProject}>Save Project</Button>
          </div>
        </Modal>
      </div>
    );
  }

  // --- VIEW: ACADEMICS ---
  if (view === 'academics') {
    const activeSemData = student.academics.semesters.find(s => s.semNumber === activeSemTab);

    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
             <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Academic Performance</h2>
             <p className="text-slate-500 dark:text-slate-400">Manage semester-wise marks and view performance analytics.</p>
          </div>
          {!readOnly && <Button onClick={() => alert('Transcript Export feature coming soon!')} variant="outline" size="sm">Export Transcript</Button>}
        </div>

        {/* Previous Education - Keeps existing logic */}
        <Card title="Previous Education Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">10th Grade Marks / Percentage</label>
                    <div className="relative">
                        <input 
                            type="number" 
                            className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-slate-900 dark:text-white"
                            placeholder="0.0"
                            value={prevEducationForm.tenth}
                            onChange={(e) => setPrevEducationForm({...prevEducationForm, tenth: e.target.value})}
                            readOnly={readOnly}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">%</span>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">12th Grade Marks / Percentage</label>
                    <div className="relative">
                        <input 
                            type="number" 
                            className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-slate-900 dark:text-white"
                            placeholder="0.0"
                            value={prevEducationForm.twelfth}
                            onChange={(e) => setPrevEducationForm({...prevEducationForm, twelfth: e.target.value})}
                            readOnly={readOnly}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">%</span>
                    </div>
                </div>
                {!readOnly && (
                    <div className="md:col-span-2 flex justify-end">
                        <Button onClick={handleUpdatePrevEducation} size="sm">Save Previous Education</Button>
                    </div>
                )}
            </div>
        </Card>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content: Semester Data Entry */}
          <div className="lg:col-span-2 space-y-6">
             <Card className="min-h-[500px]">
                <div className="flex justify-between items-center mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                   <h3 className="font-bold text-lg text-slate-900 dark:text-white">Semester Breakdown</h3>
                   {activeSemData && <Badge variant="success" className="text-sm">SGPA: {activeSemData.sgpa}</Badge>}
                </div>

                {/* Semester Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-4 mb-4 custom-scrollbar">
                   {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                      <button
                        key={sem}
                        onClick={() => setActiveSemTab(sem)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all border ${
                           activeSemTab === sem 
                           ? 'bg-brand-600 text-white border-brand-600 shadow-md' 
                           : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                         Semester {sem}
                      </button>
                   ))}
                </div>

                {/* Subjects Form */}
                <div className="space-y-4">
                   <div className="grid grid-cols-12 gap-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">
                      <div className="col-span-5">Subject Name</div>
                      <div className="col-span-3">Marks Obt.</div>
                      <div className="col-span-3">Max Marks</div>
                      <div className="col-span-1"></div>
                   </div>
                   
                   {subjectMarks.map((subject, index) => (
                      <div key={index} className="grid grid-cols-12 gap-4 items-center">
                         <div className="col-span-5">
                            <input 
                               className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                               placeholder="Subject Name"
                               value={subject.name}
                               onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                               readOnly={readOnly}
                            />
                         </div>
                         <div className="col-span-3">
                            <input 
                               type="number"
                               className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                               placeholder="0"
                               value={subject.marks}
                               onChange={(e) => handleSubjectChange(index, 'marks', e.target.value)}
                               readOnly={readOnly}
                            />
                         </div>
                         <div className="col-span-3">
                            <input 
                               type="number"
                               className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                               placeholder="100"
                               value={subject.maxMarks}
                               onChange={(e) => handleSubjectChange(index, 'maxMarks', e.target.value)}
                               readOnly={readOnly}
                            />
                         </div>
                         <div className="col-span-1 flex justify-center">
                            {!readOnly && (
                                <button 
                                    onClick={() => handleRemoveSubjectRow(index)}
                                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                         </div>
                      </div>
                   ))}

                   {!readOnly && (
                       <div className="pt-4 flex justify-between border-t border-slate-100 dark:border-slate-700 mt-4">
                           <Button variant="ghost" size="sm" onClick={handleAddSubjectRow} className="text-brand-600 hover:bg-brand-50">
                               <Plus className="w-4 h-4 mr-2" /> Add Subject
                           </Button>
                           <Button onClick={handleSaveSemester} className="gap-2">
                               <Save className="w-4 h-4" /> Save Sem {activeSemTab}
                           </Button>
                       </div>
                   )}
                </div>
             </Card>
          </div>

          {/* Sidebar: Stats & Summary */}
          <div className="space-y-6">
              <Card title="Overall Performance" className="bg-slate-900 text-white border-slate-800">
                  <div className="flex items-center gap-4 mb-6">
                      <div className="p-4 bg-white/10 rounded-2xl">
                          <GraduationCap className="w-8 h-8 text-brand-400" />
                      </div>
                      <div>
                          <div className="text-sm text-slate-400">Cumulative GPA</div>
                          <div className="text-4xl font-bold text-white">{student.cgpa || '0.00'}</div>
                      </div>
                  </div>
                  <div className="space-y-3">
                      <div className="flex justify-between text-sm text-slate-400 border-b border-white/10 pb-2 mb-2">
                          <span>Semester</span>
                          <span>SGPA</span>
                      </div>
                      <div className="max-h-[200px] overflow-y-auto custom-scrollbar space-y-2">
                          {student.academics.semesters.length > 0 ? student.academics.semesters.map(s => (
                              <div key={s.semNumber} className="flex justify-between text-sm">
                                  <span className="text-slate-300">Semester {s.semNumber}</span>
                                  <span className="font-bold text-emerald-400">{s.sgpa}</span>
                              </div>
                          )) : (
                              <div className="text-slate-500 italic text-sm">No semesters saved yet.</div>
                          )}
                      </div>
                  </div>
              </Card>

              <Card title="SGPA Trend">
                <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                        {student.academics.semesters.length > 0 ? (
                            <BarChart data={student.academics.semesters}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="semNumber" tickFormatter={(val) => `S${val}`} stroke="#64748b" fontSize={12} />
                                <YAxis domain={[0, 10]} stroke="#64748b" fontSize={12} width={30} />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="sgpa" fill="#0d9488" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs">No data available</div>
                        )}
                    </ResponsiveContainer>
                </div>
              </Card>
          </div>
        </div>
      </div>
    );
  }

  return <div>View not found</div>;
};

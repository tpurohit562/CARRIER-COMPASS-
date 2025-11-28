
import React, { useState, useEffect, useRef } from 'react';
import { Landing } from './views/Landing';
import { StudentDashboard } from './views/Student';
import { CoordinatorDashboard } from './views/Coordinator';
import { SettingsView } from './views/Settings';
import { UserRole, ViewState, Student, Theme, AppFont, Notification, Coordinator, Subtask } from './types';
import { 
  LayoutDashboard, User, BookOpen, Bell, LogOut, 
  Settings, Users, PieChart, GraduationCap, Brain, Target, FileText,
  Trash2, Check, ExternalLink, Calendar, Clock, Paperclip, MessageSquare, CheckSquare, Play, Building2
} from 'lucide-react';
import { Modal, Button, Badge, Toast, Input } from './components/ui';

// --- Default Data ---
const DEFAULT_PROJECTS = [
  { 
    id: 'p1', 
    title: 'EcoTrack: Carbon Footprint Analyzer', 
    description: 'A comprehensive web application designed to help individuals and small businesses track their daily carbon emissions. The app aggregates data from travel, energy usage, and dietary habits to visualize impact.', 
    techStack: ['React', 'Node.js', 'MongoDB', 'Chart.js', 'AWS Lambda'], 
    fileUrl: '#' 
  },
  { 
    id: 'p2', 
    title: 'Smart Attendance System', 
    description: 'An IoT-based solution utilizing facial recognition to automate classroom attendance. It interfaces with a Python backend to log entry/exit times and generates weekly PDF reports for faculty.', 
    techStack: ['Python', 'OpenCV', 'Raspberry Pi', 'Firebase', 'Flutter'], 
    fileUrl: '#' 
  }
];

const INITIAL_NOTIFICATIONS: Notification[] = [
  { 
      id: '1', title: 'DSA Assessment', date: 'Tomorrow, 10:00 AM', type: 'Assessment', status: 'Upcoming', priority: 'High', hasSubmission: true, read: false, 
      description: "Mandatory Data Structures and Algorithms assessment covering Arrays, Linked Lists, and Trees. Duration: 60 Mins.",
      subtasks: [
          { id: 'st1', title: 'Review Linked Lists', completed: false },
          { id: 'st2', title: 'Practice 5 LeetCode problems', completed: true },
          { id: 'st3', title: 'Set up IDE environment', completed: false }
      ],
      attachments: ['syllabus.pdf', 'practice_set.zip']
  },
  { 
      id: '2', title: 'Resume Review Workshop', date: 'Oct 24, 2:00 PM', type: 'Workshop', status: 'Upcoming', priority: 'Medium', read: false, 
      description: "Join us for a session with industry experts on how to craft the perfect resume for product companies.",
      subtasks: [
          { id: 'st4', title: 'Draft initial resume', completed: false },
          { id: 'st5', title: 'Register on Zoom', completed: false }
      ]
  },
];

// Mock data kept for reference or Coordinator view
const MOCK_STUDENT: Student = {
  id: 's1',
  name: 'Arjun Mehta',
  usn: '1RV21CS045',
  email: 'arjun.mehta@example.com',
  phone: '+91 98765 43210',
  branch: 'Computer Science',
  semester: 5,
  cgpa: 8.8,
  readinessScore: 78,
  readinessLabel: 'Ready',
  about: 'Aspiring Full Stack Developer with a passion for building scalable web applications. Currently focused on mastering Cloud Computing and System Design.',
  github: 'https://github.com/arjunmehta',
  linkedIn: 'https://linkedin.com/in/arjunmehta',
  skills: [
    { category: 'Technical', score: 85 },
    { category: 'Soft Skills', score: 70 }
  ],
  skillTags: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git', 'Problem Solving'],
  projects: DEFAULT_PROJECTS,
  academics: {
    tenthMarks: 92.5,
    twelfthMarks: 89.2,
    extraCurricular: ['Debate Club', 'Hackathon Winner 2023'],
    semesters: [
      { semNumber: 1, sgpa: 8.5, subjects: [{ name: 'Math 1', marks: 85, maxMarks: 100 }, { name: 'Physics', marks: 82, maxMarks: 100 }, { name: 'C Prog', marks: 88, maxMarks: 100 }, { name: 'Lab', marks: 95, maxMarks: 100 }] },
      { semNumber: 2, sgpa: 8.9, subjects: [{ name: 'Math 2', marks: 90, maxMarks: 100 }, { name: 'Chemistry', marks: 88, maxMarks: 100 }, { name: 'Electronics', marks: 92, maxMarks: 100 }, { name: 'Lab', marks: 98, maxMarks: 100 }] }
    ]
  },
  certifications: [
    { id: 'c1', name: 'AWS Certified Cloud Practitioner', skill: 'Cloud Computing', date: '2023-08-15' },
    { id: 'c2', name: 'Meta Front-End Developer', skill: 'React', date: '2023-06-10' }
  ],
  aptitudeScore: 65,
  notifications: INITIAL_NOTIFICATIONS,
  roadmapProgress: {}
};

// --- Storage Helpers ---
const STORAGE_KEY_STUDENT = 'career_compass_db_v5';
const STORAGE_KEY_COORD = 'career_compass_coordinators_v1';

const getStoredData = (): Record<string, Student> => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_STUDENT);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error("Error reading from local storage", error);
    return {};
  }
};

const getStoredCoordinators = (): Record<string, Coordinator> => {
    try {
        const data = localStorage.getItem(STORAGE_KEY_COORD);
        return data ? JSON.parse(data) : {};
    } catch (error) {
        return {};
    }
}

const saveStoredData = (data: Record<string, Student>) => {
  try {
    localStorage.setItem(STORAGE_KEY_STUDENT, JSON.stringify(data));
    window.dispatchEvent(new Event('storage'));
  } catch (error) {
    console.error("Error saving to local storage", error);
  }
};

const saveCoordinatorData = (data: Record<string, Coordinator>) => {
    try {
        localStorage.setItem(STORAGE_KEY_COORD, JSON.stringify(data));
    } catch (e) {
        console.error(e);
    }
}

// --- Sidebar Component ---
const Sidebar = ({ 
  role, 
  currentView, 
  onChangeView, 
  onLogout 
}: { 
  role: UserRole, 
  currentView: ViewState, 
  onChangeView: (v: ViewState) => void,
  onLogout: () => void
}) => {
  const studentLinks = [
    { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'student-profile', label: 'My Profile', icon: User },
    { id: 'student-skills', label: 'Skill Roadmap', icon: Target },
    { id: 'student-academics', label: 'Academics', icon: GraduationCap },
    { id: 'student-trials', label: 'Mock Drives', icon: Building2 }, // Icon Changed
    { id: 'student-aptitude', label: 'Daily Aptitude', icon: Brain }, // Label Changed
    { id: 'student-projects', label: 'Projects', icon: BookOpen },
    { id: 'student-teachers', label: 'Teachers', icon: Users }, 
    { id: 'student-resume', label: 'Resume Builder', icon: FileText },
  ];

  const coordinatorLinks = [
    { id: 'coordinator-dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'coordinator-students', label: 'Student Directory', icon: Users },
    { id: 'coordinator-reports', label: 'Reports', icon: PieChart },
  ];

  const links = role === 'student' ? studentLinks : coordinatorLinks;

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 z-50">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white text-lg">C</span>
          CareerCompass
        </h1>
      </div>
      
      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = currentView === link.id || (currentView.startsWith(role) && currentView.includes(link.id));
          return (
            <button
              key={link.id}
              onClick={() => onChangeView(link.id as ViewState)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-brand-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <link.icon className="w-5 h-5" />
              <span className="font-medium text-sm">{link.label}</span>
            </button>
          )
        })}
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={() => onChangeView('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1 ${
            currentView === 'settings' ? 'bg-slate-800 text-white' : 'hover:bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="font-medium text-sm">Settings</span>
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-rose-900/30 text-rose-400 hover:text-rose-300 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

// --- Main App Logic ---
const App = () => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [student, setStudent] = useState<Student>(MOCK_STUDENT);
  const [coordinator, setCoordinator] = useState<Coordinator | null>(null);
  
  // Settings State
  const [theme, setTheme] = useState<Theme>('light');
  const [font, setFont] = useState<AppFont>('inter');

  // Notifications State
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [toast, setToast] = useState<{message: string, type: 'info' | 'success' | 'error'} | null>(null);
  const prevNotifCount = useRef(student.notifications.length);

  // Apply Theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Handle Notifications & Real-time Sync
  useEffect(() => {
    // 1. Check for new notifications locally (for toast when updated from other tab or same context)
    if (role === 'student') {
        if (student.notifications.length > prevNotifCount.current) {
            // New notification detected
            const newNotif = student.notifications[0];
            setToast({
                message: `New Message: ${newNotif.title}`,
                type: 'info'
            });
            playSuccessSound(); // Play sound on arrival too
        }
        prevNotifCount.current = student.notifications.length;
    }
  }, [student.notifications, role]);

  // Audio Feedback Logic
  const playSuccessSound = () => {
    try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.1); // C6
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
    } catch(e) {
        // Ignore audio errors
    }
  };

  // Storage Listener
  useEffect(() => {
    const handleStorageChange = () => {
       if (role === 'student' && student.usn) {
          const db = getStoredData();
          const updatedStudent = db[student.usn.toUpperCase()];
          if (updatedStudent) {
              setStudent(prev => ({
                  ...prev,
                  notifications: updatedStudent.notifications,
                  // Also sync other important fields if needed, but notifications are key for this task
                  readinessScore: updatedStudent.readinessScore
              }));
          }
       }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [role, student.usn]);

  // Handle Login with Persistence
  const handleLogin = (selectedRole: UserRole, details: any) => {
    setRole(selectedRole);
    
    if (selectedRole === 'student') {
      const usnKey = details.usn.trim().toUpperCase();
      const db = getStoredData();
      
      let activeStudent: Student;

      if (db[usnKey]) {
        activeStudent = db[usnKey];
        activeStudent = {
          ...activeStudent,
          semester: parseInt(details.semester) || activeStudent.semester,
          branch: details.branch || activeStudent.branch
        };
      } else {
        activeStudent = {
          id: usnKey,
          usn: usnKey,
          name: details.name,
          branch: details.branch,
          semester: parseInt(details.semester),
          email: `${details.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
          phone: '',
          cgpa: 0, 
          readinessScore: 0,
          readinessLabel: 'Needs Support',
          about: '',
          github: '',
          linkedIn: '',
          skills: [],
          skillTags: [],
          projects: [], 
          academics: {
            tenthMarks: 0,
            twelfthMarks: 0,
            extraCurricular: [],
            semesters: [] 
          },
          certifications: [],
          aptitudeScore: 0,
          notifications: [
            { 
              id: 'welcome', 
              title: 'Welcome to CareerCompass', 
              date: new Date().toLocaleDateString(), 
              type: 'Workshop', 
              status: 'Upcoming', 
              priority: 'Low', 
              read: false,
              description: 'Welcome! Please go to "My Profile" and "Academics" to set up your account.',
              subtasks: [{ id: 'w1', title: 'Complete Profile', completed: false }]
            }
          ],
          roadmapProgress: {}
        };
      }

      db[usnKey] = activeStudent;
      saveStoredData(db);

      setStudent(activeStudent);
      prevNotifCount.current = activeStudent.notifications.length; // Reset ref
      setCurrentView('student-dashboard');
    } else {
      // Coordinator Login
      const emailKey = details.email.trim().toLowerCase();
      const db = getStoredCoordinators();
      
      let activeCoord: Coordinator;

      if (db[emailKey]) {
          activeCoord = db[emailKey];
          activeCoord.name = details.name || activeCoord.name;
      } else {
          activeCoord = {
              id: emailKey,
              name: details.name,
              email: emailKey,
              department: details.department,
              phone: '',
              qualification: '',
              about: ''
          }
      }
      
      db[emailKey] = activeCoord;
      saveCoordinatorData(db);
      setCoordinator(activeCoord);
      setCurrentView('coordinator-dashboard');
    }
  };

  const handleLogout = () => {
    setRole(null);
    setCurrentView('landing');
    setCoordinator(null);
    setShowNotifications(false);
  };

  const handleStudentUpdate = (updates: Partial<Student>) => {
    setStudent(prev => {
      const updatedStudent = { ...prev, ...updates };
      
      if (updatedStudent.usn) {
        const db = getStoredData();
        db[updatedStudent.usn.toUpperCase()] = updatedStudent;
        saveStoredData(db);
      }
      
      return updatedStudent;
    });
  };

  // Notification Actions
  const handleMarkAsRead = (notifId: string) => {
     const updated = student.notifications.map(n => n.id === notifId ? { ...n, read: true } : n);
     handleStudentUpdate({ notifications: updated });
  };
  
  const handleMarkAllRead = () => {
      const updated = student.notifications.map(n => ({ ...n, read: true }));
      handleStudentUpdate({ notifications: updated });
      setToast({ message: "All notifications marked as read", type: 'success' });
      playSuccessSound();
  };

  const handleDeleteNotification = (notifId: string) => {
      const updated = student.notifications.filter(n => n.id !== notifId);
      handleStudentUpdate({ notifications: updated });
      if (selectedNotification?.id === notifId) setSelectedNotification(null);
      setToast({ message: "Notification deleted", type: 'success' });
  };

  const handleToggleSubtask = (notifId: string, subtaskId: string) => {
      const updated = student.notifications.map(n => {
          if (n.id === notifId && n.subtasks) {
              const newSubtasks = n.subtasks.map(st => 
                  st.id === subtaskId ? { ...st, completed: !st.completed } : st
              );
              return { ...n, subtasks: newSubtasks };
          }
          return n;
      });
      handleStudentUpdate({ notifications: updated });
      
      // Update selected notification in modal view as well
      if (selectedNotification && selectedNotification.id === notifId && selectedNotification.subtasks) {
           const subtask = selectedNotification.subtasks.find(s => s.id === subtaskId);
           if (subtask && !subtask.completed) {
               playSuccessSound(); // Play sound when checking OFF
           }
           setSelectedNotification(updated.find(n => n.id === notifId) || null);
      }
  };

  const handleAddComment = (notifId: string, text: string) => {
      const updated = student.notifications.map(n => {
          if (n.id === notifId) {
              const newComments = [
                  ...(n.comments || []), 
                  { id: Date.now().toString(), author: 'You', text, date: new Date().toLocaleTimeString() }
              ];
              return { ...n, comments: newComments };
          }
          return n;
      });
      handleStudentUpdate({ notifications: updated });
      if (selectedNotification) {
          setSelectedNotification(updated.find(n => n.id === notifId) || null);
      }
  };

  const fontClass = font === 'inter' ? 'font-sans' : font === 'roboto' ? 'font-roboto' : 'font-serif';

  if (!role || currentView === 'landing') {
    return (
      <div className={fontClass}>
        <Landing onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 ${fontClass}`}>
      {/* Global Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <Sidebar 
        role={role} 
        currentView={currentView} 
        onChangeView={setCurrentView}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col relative">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-8 flex justify-between items-center shadow-sm transition-colors">
          <div className="flex items-center gap-4">
             <h2 className="text-xl font-bold text-slate-800 dark:text-white capitalize">
               {currentView.replace('student-', '').replace('coordinator-', '').replace('-', ' ')}
             </h2>
          </div>
          
          <div className="flex items-center gap-6">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition-colors ${showNotifications ? 'bg-brand-50 text-brand-600' : 'text-slate-500 dark:text-slate-400 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                <Bell className="w-6 h-6" />
                {role === 'student' && student.notifications.some(n => !n.read) && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && role === 'student' && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                    <div className="absolute top-12 right-0 w-80 md:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in-up origin-top-right">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/50">
                        <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
                        {student.notifications.some(n => !n.read) && (
                            <button onClick={handleMarkAllRead} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Mark all read</button>
                        )}
                        </div>
                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {student.notifications.length === 0 ? (
                            <div className="p-10 text-center text-slate-500">
                                <Bell className="w-10 h-10 mx-auto mb-3 opacity-20" />
                                <p className="text-sm">No notifications yet</p>
                            </div>
                        ) : (
                            student.notifications.map(notif => (
                                <div 
                                    key={notif.id} 
                                    onClick={() => {
                                        setSelectedNotification(notif);
                                        setShowNotifications(false);
                                        if(!notif.read) handleMarkAsRead(notif.id);
                                    }}
                                    className={`p-4 border-b border-slate-50 dark:border-slate-800 cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${!notif.read ? 'bg-blue-50/40 dark:bg-blue-900/10' : ''}`}
                                >
                                    <div className="flex justify-between items-start mb-1.5">
                                        <Badge variant={notif.priority === 'High' ? 'danger' : notif.priority === 'Medium' ? 'warning' : 'neutral'} className="scale-90 origin-left">{notif.type}</Badge>
                                        <span className="text-[10px] text-slate-400 font-medium">{notif.date}</span>
                                    </div>
                                    <h4 className={`text-sm font-semibold mb-1 leading-tight ${!notif.read ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                                    {notif.title}
                                    {!notif.read && <span className="inline-block w-2 h-2 bg-rose-500 rounded-full ml-2 align-middle"></span>}
                                    </h4>
                                    <p className="text-xs text-slate-500 line-clamp-2">{notif.description || "No description provided."}</p>
                                </div>
                            ))
                        )}
                        </div>
                        <div className="p-2 border-t border-slate-100 dark:border-slate-800 text-center">
                             <button className="text-xs text-slate-500 hover:text-brand-600 transition-colors">View All Notifications</button>
                        </div>
                    </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 pl-6 border-l border-slate-200 dark:border-slate-800">
               <div className="text-right hidden md:block">
                 <div className="text-sm font-bold text-slate-900 dark:text-white">{role === 'student' ? student.name : coordinator?.name}</div>
                 <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{role}</div>
               </div>
               <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-blue-500 p-[2px]">
                 <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                    <img src={role === 'student' ? (student.profilePic || "https://picsum.photos/200") : "https://picsum.photos/201"} alt="Profile" className="w-full h-full object-cover" />
                 </div>
               </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {currentView === 'settings' && (
            <SettingsView 
              currentTheme={theme} 
              currentFont={font} 
              onThemeChange={setTheme} 
              onFontChange={setFont} 
            />
          )}

          {role === 'student' && currentView.startsWith('student') && (
             <StudentDashboard 
               view={currentView.replace('student-', '') as any} 
               student={student} 
               onUpdateStudent={handleStudentUpdate}
               onChangeView={setCurrentView} 
             />
          )}

          {role === 'coordinator' && currentView.startsWith('coordinator') && (
            <CoordinatorDashboard 
              view={currentView.replace('coordinator-', '') as any}
              onChangeView={setCurrentView}
              coordinator={coordinator || undefined}
            />
          )}
        </main>
      </div>

      {/* Notification Detail Modal with Expanded Task View */}
      <Modal 
        isOpen={!!selectedNotification} 
        onClose={() => setSelectedNotification(null)} 
        title="Task Details"
      >
        {selectedNotification && (
          <div className="space-y-6">
             <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{selectedNotification.title}</h3>
                    <div className="flex gap-2">
                        <Badge variant={selectedNotification.priority === 'High' ? 'danger' : selectedNotification.priority === 'Medium' ? 'warning' : 'neutral'}>
                            {selectedNotification.priority} Priority
                        </Badge>
                        <Badge variant="info">{selectedNotification.type}</Badge>
                        {selectedNotification.status === 'Completed' && <Badge variant="success">Completed</Badge>}
                    </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                    <div className="flex items-center gap-1 justify-end mb-1"><Calendar className="w-3 h-3"/> {selectedNotification.date}</div>
                    <div className="flex items-center gap-1 justify-end"><Clock className="w-3 h-3"/> {selectedNotification.status}</div>
                </div>
             </div>
             
             <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {selectedNotification.description || "No additional details provided."}
             </div>

             {/* Subtasks Section */}
             {selectedNotification.subtasks && selectedNotification.subtasks.length > 0 && (
                 <div>
                     <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                         <CheckSquare className="w-4 h-4 text-slate-500" /> Subtasks
                     </h4>
                     <div className="space-y-2">
                         {selectedNotification.subtasks.map(st => (
                             <div 
                                key={st.id} 
                                onClick={() => handleToggleSubtask(selectedNotification.id, st.id)}
                                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${st.completed ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10' : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700'}`}
                             >
                                 <div className={`w-5 h-5 rounded flex items-center justify-center border ${st.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>
                                     {st.completed && <Check className="w-3 h-3" />}
                                 </div>
                                 <span className={`text-sm ${st.completed ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>{st.title}</span>
                             </div>
                         ))}
                     </div>
                 </div>
             )}

             {/* Attachments Section */}
             {selectedNotification.attachments && selectedNotification.attachments.length > 0 && (
                 <div>
                     <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                         <Paperclip className="w-4 h-4 text-slate-500" /> Attachments
                     </h4>
                     <div className="flex flex-wrap gap-2">
                         {selectedNotification.attachments.map((file, idx) => (
                             <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700">
                                 <FileText className="w-3 h-3 text-brand-600" />
                                 {file}
                             </div>
                         ))}
                     </div>
                 </div>
             )}

             {/* Comments Section */}
             <div>
                 <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                     <MessageSquare className="w-4 h-4 text-slate-500" /> Comments
                 </h4>
                 <div className="bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 p-3 max-h-40 overflow-y-auto mb-3">
                     {selectedNotification.comments && selectedNotification.comments.length > 0 ? (
                         selectedNotification.comments.map(c => (
                             <div key={c.id} className="mb-2 last:mb-0">
                                 <div className="flex justify-between text-[10px] text-slate-500">
                                     <span className="font-bold">{c.author}</span>
                                     <span>{c.date}</span>
                                 </div>
                                 <p className="text-xs text-slate-700 dark:text-slate-300">{c.text}</p>
                             </div>
                         ))
                     ) : (
                         <p className="text-xs text-slate-400 italic">No comments yet.</p>
                     )}
                 </div>
                 <div className="flex gap-2">
                     <Input 
                        placeholder="Add a comment..." 
                        className="mb-0 text-sm" 
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleAddComment(selectedNotification.id, e.currentTarget.value);
                                e.currentTarget.value = '';
                            }
                        }}
                     />
                 </div>
             </div>

             <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-700">
                 <button 
                   onClick={() => handleDeleteNotification(selectedNotification.id)}
                   className="text-rose-500 hover:text-rose-600 text-sm flex items-center gap-2"
                 >
                    <Trash2 className="w-4 h-4" /> Delete
                 </button>
                 <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setSelectedNotification(null)}>Close</Button>
                    <Button onClick={() => {
                        playSuccessSound();
                        handleMarkAsRead(selectedNotification.id);
                        setToast({ message: "Task Marked as Complete!", type: 'success' });
                        setSelectedNotification(null);
                    }}>
                        Mark Complete
                    </Button>
                 </div>
             </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default App;

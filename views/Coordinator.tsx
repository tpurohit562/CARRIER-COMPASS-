import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, Input, Select } from '../components/ui';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Users, Briefcase, GraduationCap, AlertTriangle, Filter, 
  Search, UserPlus, Eye, FileText, CheckCircle2, Mail, Send, Save, UserCog
} from 'lucide-react';
import { StudentDashboard } from './Student'; 
import { Student, Notification, Coordinator } from '../types';

// Helper to get real data from the centralized DB
const getStoredStudents = (): Student[] => {
  try {
    const data = localStorage.getItem('career_compass_db_v5');
    if (data) {
       const parsed = JSON.parse(data);
       return Object.values(parsed);
    }
    return [];
  } catch (error) {
    console.error("Error loading student data for coordinator", error);
    return [];
  }
};

const getStoredCoordinator = (id?: string): Coordinator | null => {
    // In a real app, this would fetch by ID. Here we fetch by ID or get first if simulated.
    return null; // Handled in App.tsx logic
};

const saveStudentData = (student: Student) => {
    try {
        const data = localStorage.getItem('career_compass_db_v5');
        if (data) {
            const parsed = JSON.parse(data);
            parsed[student.usn.toUpperCase()] = student;
            localStorage.setItem('career_compass_db_v5', JSON.stringify(parsed));
            window.dispatchEvent(new Event('storage'));
        }
    } catch (error) {
        console.error("Error saving student", error);
    }
};

interface CoordinatorViewProps {
  view: 'dashboard' | 'reports' | 'students' | 'profile';
  onChangeView: (view: any) => void;
  coordinator?: Coordinator; // Passed from App
}

export const CoordinatorDashboard: React.FC<CoordinatorViewProps> = ({ view, onChangeView, coordinator }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  
  // Profile Form State
  const [profileForm, setProfileForm] = useState({
      name: coordinator?.name || '',
      phone: coordinator?.phone || '',
      qualification: coordinator?.qualification || '',
      about: coordinator?.about || ''
  });
  const [profileMessage, setProfileMessage] = useState('');

  // ... (Filters & Modals state same as before) ...
  const [searchTerm, setSearchTerm] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [branchFilter, setBranchFilter] = useState('All');
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null); 
  const [messageRecipient, setMessageRecipient] = useState<Student | null>(null); 
  const [enrollForm, setEnrollForm] = useState({ name: '', usn: '', email: '', branch: 'CSE' });
  const [messageForm, setMessageForm] = useState({ title: '', description: '', type: 'Assessment' });

  // Load Data
  useEffect(() => {
    const allStudents = getStoredStudents();
    setStudents(allStudents);
    setFilteredStudents(allStudents);
  }, [view]); 

  // Sync Profile Form if coordinator prop updates
  useEffect(() => {
      if (coordinator) {
          setProfileForm({
            name: coordinator.name,
            phone: coordinator.phone || '',
            qualification: coordinator.qualification || '',
            about: coordinator.about || ''
          });
      }
  }, [coordinator]);

  // Filter Logic
  useEffect(() => {
    let result = students;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(s => s.name.toLowerCase().includes(term) || s.usn.toLowerCase().includes(term));
    }
    if (semesterFilter !== 'All') {
      result = result.filter(s => s.semester.toString() === semesterFilter);
    }
    if (branchFilter !== 'All') {
        result = result.filter(s => s.branch === branchFilter);
    }
    setFilteredStudents(result);
  }, [searchTerm, semesterFilter, branchFilter, students]);

  // ... (Stats & Chart Data calc same as before) ...
  const totalStudents = students.length;
  const readyStudents = students.filter(s => s.readinessScore >= 75).length;
  const atRiskStudents = students.filter(s => s.readinessScore < 50).length;
  const avgCGPA = totalStudents > 0 ? (students.reduce((sum, s) => sum + s.cgpa, 0) / totalStudents).toFixed(2) : '0.00';
  const conversionRate = totalStudents > 0 ? Math.round((readyStudents / totalStudents) * 100) : 0;
  
  const readinessDistribution = [
    { name: 'Ready (>75%)', value: readyStudents, color: '#10b981' },
    { name: 'Improving (50-75%)', value: students.length - readyStudents - atRiskStudents, color: '#f59e0b' },
    { name: 'At Risk (<50%)', value: atRiskStudents, color: '#ef4444' }
  ];
  const branchData = students.reduce((acc: any, curr) => {
     const branch = curr.branch || 'Unknown';
     acc[branch] = (acc[branch] || 0) + 1;
     return acc;
  }, {});
  const branchChartData = Object.keys(branchData).map(key => ({ name: key, students: branchData[key] }));

  // --- Actions ---
  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newStudent: Student = {
        id: enrollForm.usn.toUpperCase(),
        name: enrollForm.name,
        usn: enrollForm.usn.toUpperCase(),
        branch: enrollForm.branch,
        email: enrollForm.email,
        semester: 1,
        cgpa: 0,
        readinessScore: 0,
        readinessLabel: 'Needs Support',
        skills: [],
        skillTags: [],
        projects: [],
        academics: { tenthMarks: 0, twelfthMarks: 0, extraCurricular: [], semesters: [] },
        certifications: [],
        notifications: [],
        roadmapProgress: {}
    };
    saveStudentData(newStudent);
    setStudents([...students, newStudent]); 
    alert(`Successfully enrolled student: ${enrollForm.name}`);
    setShowEnrollModal(false);
    setEnrollForm({ name: '', usn: '', email: '', branch: 'CSE' });
  };

  const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!messageRecipient) return;
      const newNotification: Notification = {
          id: Date.now().toString(),
          title: messageForm.title,
          description: messageForm.description,
          date: new Date().toLocaleDateString(),
          type: messageForm.type as any,
          status: 'Upcoming',
          priority: 'High',
          read: false
      };
      const updatedStudent = {
          ...messageRecipient,
          notifications: [newNotification, ...messageRecipient.notifications]
      };
      saveStudentData(updatedStudent);
      setStudents(students.map(s => s.usn === updatedStudent.usn ? updatedStudent : s));
      alert(`Message sent to ${messageRecipient.name}`);
      setShowMessageModal(false);
      setMessageRecipient(null);
      setMessageForm({ title: '', description: '', type: 'Assessment' });
  };

  const handleSaveCoordinatorProfile = () => {
      if (!coordinator) return;
      const updatedCoordinator = {
          ...coordinator,
          ...profileForm
      };
      
      // Save to local storage
      try {
          const data = localStorage.getItem('career_compass_coordinators_v1') || '{}';
          const parsed = JSON.parse(data);
          parsed[coordinator.email] = updatedCoordinator; // Use Email as key
          localStorage.setItem('career_compass_coordinators_v1', JSON.stringify(parsed));
          
          setProfileMessage("Profile saved successfully!");
          setTimeout(() => setProfileMessage(''), 3000);
      } catch(e) {
          console.error("Failed to save coordinator", e);
      }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white capitalize">
          {view === 'dashboard' ? 'Placement Overview' : view === 'students' ? 'Student Directory' : view === 'profile' ? 'My Profile' : 'Detailed Reports'}
        </h2>
        <div className="flex gap-2 w-full md:w-auto">
           <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-1 mr-2">
              <button 
                onClick={() => onChangeView('coordinator-dashboard')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${view === 'dashboard' ? 'bg-white dark:bg-slate-600 shadow text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}
              >
                Overview
              </button>
              <button 
                onClick={() => onChangeView('coordinator-students')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${view === 'students' ? 'bg-white dark:bg-slate-600 shadow text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}
              >
                Students
              </button>
              <button 
                onClick={() => onChangeView('coordinator-reports')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${view === 'reports' ? 'bg-white dark:bg-slate-600 shadow text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}
              >
                Reports
              </button>
               <button 
                onClick={() => onChangeView('coordinator-profile')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${view === 'profile' ? 'bg-white dark:bg-slate-600 shadow text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}
              >
                My Profile
              </button>
           </div>

          <Button onClick={() => setShowEnrollModal(true)} size="sm" className="gap-2 bg-brand-600 hover:bg-brand-700 text-white">
            <UserPlus className="w-4 h-4" /> Enroll
          </Button>
        </div>
      </div>
      
      {/* Coordinator Profile View */}
      {view === 'profile' && (
          <div className="max-w-3xl mx-auto">
               <Card title="Edit My Profile">
                  <div className="space-y-6">
                      {profileMessage && <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-center">{profileMessage}</div>}
                      
                      <div className="flex items-center gap-6 mb-6">
                          <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center text-2xl font-bold text-slate-500">
                              {profileForm.name.charAt(0)}
                          </div>
                          <div>
                              <h3 className="text-xl font-bold text-slate-900">{profileForm.name}</h3>
                              <p className="text-slate-500">{coordinator?.department} Coordinator</p>
                          </div>
                      </div>

                      <Input label="Full Name" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} />
                      <Input label="Phone Number" value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})} placeholder="+91 ..." />
                      <Input label="Qualification" value={profileForm.qualification} onChange={e => setProfileForm({...profileForm, qualification: e.target.value})} placeholder="e.g. M.Tech, Ph.D" />
                      
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Professional Summary / About</label>
                          <textarea 
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 text-sm"
                              rows={4}
                              value={profileForm.about}
                              onChange={e => setProfileForm({...profileForm, about: e.target.value})}
                          ></textarea>
                      </div>

                      <div className="flex justify-end">
                          <Button onClick={handleSaveCoordinatorProfile} className="gap-2">
                              <Save className="w-4 h-4" /> Save Changes
                          </Button>
                      </div>
                  </div>
               </Card>
          </div>
      )}

      {view === 'dashboard' && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><Users className="w-6 h-6" /></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">Total Students</p>
                  <h3 className="text-2xl font-bold dark:text-white">{totalStudents}</h3>
                </div>
              </div>
            </Card>
            {/* ... other KPI cards ... */}
            <Card>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg"><CheckCircle2 className="w-6 h-6" /></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">Placement Ready</p>
                  <h3 className="text-2xl font-bold dark:text-white">{readyStudents}</h3>
                </div>
              </div>
              <div className="mt-2 text-xs text-emerald-600 font-medium text-right">{conversionRate}% conversion</div>
            </Card>
             <Card>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 text-purple-600 rounded-lg"><GraduationCap className="w-6 h-6" /></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">Avg CGPA</p>
                  <h3 className="text-2xl font-bold dark:text-white">{avgCGPA}</h3>
                </div>
              </div>
            </Card>
             <Card>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-rose-100 text-rose-600 rounded-lg"><AlertTriangle className="w-6 h-6" /></div>
                <div>
                  <p className="text-slate-500 text-sm font-medium">At Risk</p>
                  <h3 className="text-2xl font-bold dark:text-white">{atRiskStudents}</h3>
                </div>
              </div>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Readiness Distribution">
               <div className="h-[300px] flex justify-center">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie 
                       data={readinessDistribution} 
                       cx="50%" cy="50%" 
                       innerRadius={60} outerRadius={100} 
                       paddingAngle={5}
                       dataKey="value"
                     >
                       {readinessDistribution.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip />
                     <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="font-bold text-slate-700 dark:text-white text-xl">
                       {totalStudents}
                     </text>
                   </PieChart>
                 </ResponsiveContainer>
               </div>
               <div className="flex justify-center gap-4 mt-2 text-xs text-slate-500">
                  {readinessDistribution.map(d => (
                      <div key={d.name} className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full" style={{background: d.color}}></div> {d.name}
                      </div>
                  ))}
               </div>
            </Card>

            <Card title="Branch-wise Enrolment">
              <div className="h-[300px]">
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={branchChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                     <XAxis dataKey="name" stroke="#64748b" />
                     <YAxis stroke="#64748b" />
                     <Tooltip 
                       contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                       itemStyle={{ color: '#f8fafc' }}
                     />
                     <Bar dataKey="students" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50} />
                   </BarChart>
                 </ResponsiveContainer>
               </div>
            </Card>
          </div>
        </>
      )}

      {(view === 'students' || view === 'reports') && (
          <Card title={view === 'students' ? "Student Directory" : "Detailed Student Reports"}>
             {/* List Filters */}
             <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                    type="text" 
                    placeholder="Search by Name or USN..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500" 
                    />
                </div>
                <select 
                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                    value={semesterFilter}
                    onChange={(e) => setSemesterFilter(e.target.value)}
                >
                    <option value="All">All Semesters</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                </select>
                <select 
                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                >
                    <option value="All">All Branches</option>
                    <option value="CSE">Computer Science</option>
                    <option value="ISE">Information Science</option>
                    <option value="ECE">Electronics</option>
                    <option value="ME">Mechanical</option>
                </select>
                <Button variant="outline" className="gap-2" onClick={() => {setSearchTerm(''); setSemesterFilter('All'); setBranchFilter('All');}}>
                    Clear
                </Button>
             </div>

             {/* Student Table */}
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 uppercase font-medium text-xs">
                   <tr>
                     <th className="px-4 py-3">Student</th>
                     <th className="px-4 py-3">Branch & Sem</th>
                     <th className="px-4 py-3">CGPA</th>
                     <th className="px-4 py-3">Readiness</th>
                     <th className="px-4 py-3">Skills</th>
                     <th className="px-4 py-3 text-right">Actions</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                   {filteredStudents.length > 0 ? filteredStudents.map(student => (
                     <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                       <td className="px-4 py-3">
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                 <img src={student.profilePic || `https://ui-avatars.com/api/?name=${student.name}`} alt="Avatar" className="w-full h-full object-cover" />
                             </div>
                             <div>
                                <div className="font-medium text-slate-900 dark:text-white">{student.name}</div>
                                <div className="text-slate-500 text-xs">{student.usn}</div>
                             </div>
                         </div>
                       </td>
                       <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                           {student.branch} <span className="text-slate-400">•</span> Sem {student.semester}
                       </td>
                       <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                           {student.cgpa || '0.0'}
                       </td>
                       <td className="px-4 py-3">
                         <div className="flex items-center gap-2">
                           <span className={`font-bold ${student.readinessScore > 75 ? 'text-emerald-600' : student.readinessScore < 50 ? 'text-rose-600' : 'text-amber-600'}`}>{student.readinessScore}%</span>
                           <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full">
                             <div className={`h-full rounded-full ${student.readinessScore > 75 ? 'bg-emerald-500' : student.readinessScore < 50 ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${student.readinessScore}%` }}></div>
                           </div>
                         </div>
                       </td>
                       <td className="px-4 py-3">
                           <div className="flex flex-wrap gap-1 max-w-[200px]">
                               {student.skillTags.slice(0, 3).map(tag => (
                                   <span key={tag} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] text-slate-600 dark:text-slate-400">{tag}</span>
                               ))}
                               {student.skillTags.length > 3 && <span className="text-[10px] text-slate-400">+{student.skillTags.length - 3}</span>}
                           </div>
                       </td>
                       <td className="px-4 py-3 text-right">
                         <div className="flex justify-end gap-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="gap-2 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20"
                              onClick={() => setSelectedStudent(student)}
                            >
                              <Eye className="w-4 h-4" /> View
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="gap-2"
                              onClick={() => { setMessageRecipient(student); setShowMessageModal(true); }}
                            >
                              <Mail className="w-4 h-4" /> Msg
                            </Button>
                         </div>
                       </td>
                     </tr>
                   )) : (
                       <tr>
                           <td colSpan={6} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                               No students found matching your criteria.
                           </td>
                       </tr>
                   )}
                 </tbody>
               </table>
             </div>
          </Card>
      )}

      {/* Enroll Student Modal */}
      <Modal 
        isOpen={showEnrollModal} 
        onClose={() => setShowEnrollModal(false)}
        title="Enroll New Student"
      >
        <form onSubmit={handleEnrollSubmit} className="space-y-4">
          <Input 
            label="Full Name" 
            placeholder="e.g. Aditi Rao"
            value={enrollForm.name}
            onChange={e => setEnrollForm({...enrollForm, name: e.target.value})}
            required
          />
          <div className="grid grid-cols-2 gap-4">
             <Input 
                label="USN / Roll Number" 
                placeholder="e.g. 1RV22CS099"
                value={enrollForm.usn}
                onChange={e => setEnrollForm({...enrollForm, usn: e.target.value})}
                required
             />
             <Select 
                label="Branch"
                options={[
                   { value: 'CSE', label: 'Computer Science' },
                   { value: 'ISE', label: 'Information Science' },
                   { value: 'ECE', label: 'Electronics' },
                   { value: 'ME', label: 'Mechanical' }
                ]}
                value={enrollForm.branch}
                onChange={e => setEnrollForm({...enrollForm, branch: e.target.value})}
             />
          </div>
          <Input 
            label="Email Address" 
            type="email"
            placeholder="student@college.edu"
            value={enrollForm.email}
            onChange={e => setEnrollForm({...enrollForm, email: e.target.value})}
            required
          />
          <div className="pt-2 flex justify-end gap-3">
             <Button type="button" variant="ghost" onClick={() => setShowEnrollModal(false)}>Cancel</Button>
             <Button type="submit">Confirm Enrollment</Button>
          </div>
        </form>
      </Modal>

      {/* Send Message Modal */}
      <Modal 
        isOpen={showMessageModal} 
        onClose={() => setShowMessageModal(false)}
        title={`Send Message to ${messageRecipient?.name}`}
      >
         {/* ... same message form ... */}
         <form onSubmit={handleSendMessage} className="space-y-4">
          <Input 
            label="Subject / Title" 
            placeholder="e.g. Upcoming Placement Drive"
            value={messageForm.title}
            onChange={e => setMessageForm({...messageForm, title: e.target.value})}
            required
          />
           <Select 
                label="Message Type"
                options={[
                   { value: 'Assessment', label: 'Assessment Alert' },
                   { value: 'Drive', label: 'Placement Drive' },
                   { value: 'Workshop', label: 'Workshop / Seminar' },
                   { value: 'Interview', label: 'Interview Schedule' }
                ]}
                value={messageForm.type}
                onChange={e => setMessageForm({...messageForm, type: e.target.value})}
           />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Message Content</label>
            <textarea 
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-white transition-all"
                rows={4}
                placeholder="Enter details here..."
                value={messageForm.description}
                onChange={e => setMessageForm({...messageForm, description: e.target.value})}
                required
            ></textarea>
          </div>
          <div className="pt-2 flex justify-end gap-3">
             <Button type="button" variant="ghost" onClick={() => setShowMessageModal(false)}>Cancel</Button>
             <Button type="submit" className="gap-2">
                 <Send className="w-4 h-4" /> Send Notification
             </Button>
          </div>
        </form>
      </Modal>

      {/* Student Detail View Modal - Reuses StudentDashboard in ReadOnly Mode */}
      {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div 
            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-6xl h-[95vh] flex flex-col animate-scale-in overflow-hidden"
          >
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10">
               <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                     <span className="bg-brand-100 text-brand-700 px-2 py-0.5 rounded text-xs border border-brand-200">Coordinator View</span>
                     Viewing: {selectedStudent.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">USN: {selectedStudent.usn} • {selectedStudent.branch}</p>
               </div>
               <div className="flex gap-3">
                   <Button variant="outline" size="sm" className="gap-2">
                       <FileText className="w-4 h-4" /> Download Report
                   </Button>
                   <button 
                    onClick={() => setSelectedStudent(null)}
                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                   >
                    <div className="sr-only">Close</div>
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
               </div>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8 custom-scrollbar">
                <div className="space-y-8">
                    <section>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b pb-2 border-slate-200 dark:border-slate-800">Profile & Academics</h3>
                        <StudentDashboard 
                            view="profile"
                            student={selectedStudent} 
                            onChangeView={() => {}}
                            onUpdateStudent={() => {}}
                            readOnly={true}
                        />
                    </section>
                    
                    <section>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b pb-2 border-slate-200 dark:border-slate-800">Performance Dashboard</h3>
                        <StudentDashboard 
                            view="dashboard" 
                            student={selectedStudent} 
                            onChangeView={() => {}} 
                            onUpdateStudent={() => {}} 
                            readOnly={true}
                        />
                    </section>

                    <section>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b pb-2 border-slate-200 dark:border-slate-800">Placement Trials & Aptitude</h3>
                         <StudentDashboard 
                            view="academics" 
                            student={selectedStudent} 
                            onChangeView={() => {}} 
                            onUpdateStudent={() => {}} 
                            readOnly={true}
                        />
                    </section>
                </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Button, Modal, Input, Select } from '../components/ui';
import { 
  Rocket, TrendingUp, BarChart3, User, UserCog, ArrowRight, CheckCircle2, 
  Layout, Briefcase, GraduationCap, ChevronRight, Star, ShieldCheck, 
  Zap, Globe, Target, Building2, Users, Search, PlayCircle
} from 'lucide-react';
import { UserRole } from '../types';

interface LandingProps {
  onLogin: (role: UserRole, details: any) => void;
}

export const Landing: React.FC<LandingProps> = ({ onLogin }) => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scrolled, setScrolled] = useState(false);

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    usn: '',
    branch: 'CSE',
    semester: '1',
    department: 'CSE'
  });

  // Handle scroll for navbar styling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setErrors({}); 
    setShowLoginModal(true);
  };

  const validateField = (name: string, value: string) => {
    let error = '';
    if (name === 'name') {
      if (!value.trim()) error = 'Name is required';
      else if (value.trim().length < 2) error = 'Name must be at least 2 characters';
    }
    
    if (name === 'usn' && selectedRole === 'student') {
      const usnRegex = /^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/i;
      if (!value.trim()) error = 'USN is required';
      else if (!usnRegex.test(value)) error = 'Invalid format (e.g., 1RV21CS001)';
    }
    
    if (name === 'email' && selectedRole === 'coordinator') {
        if (!value.trim()) error = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Invalid email format';
    }

    return error;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    const nameError = validateField('name', formData.name);
    if (nameError) newErrors.name = nameError;

    if (selectedRole === 'student') {
      const usnError = validateField('usn', formData.usn);
      if (usnError) newErrors.usn = usnError;
    }
    
    if (selectedRole === 'coordinator') {
        const emailError = validateField('email', formData.email);
        if (emailError) newErrors.email = emailError;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (selectedRole) {
      onLogin(selectedRole, formData);
      setShowLoginModal(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    const error = validateField(name, value);
    setErrors(prev => {
      const newErrors = { ...prev };
      if (error) newErrors[name] = error;
      else delete newErrors[name];
      return newErrors;
    });
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-brand-500 selection:text-white overflow-x-hidden">
      
      {/* Dynamic Background Pattern */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#f0f9ff_1px,transparent_1px),linear-gradient(to_bottom,#f0f9ff_1px,transparent_1px)] bg-[size:6rem_4rem]">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_100%_200px,#dcfce7,transparent)] opacity-40"></div>
        <div className="absolute bottom-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_0%_200px,#e0f2fe,transparent)] opacity-40"></div>
      </div>

      {/* Navbar */}
      <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl shadow-lg shadow-slate-200/20 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative">
              <div className="absolute inset-0 bg-brand-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative bg-gradient-to-tr from-brand-600 to-teal-500 p-2.5 rounded-xl text-white shadow-xl shadow-brand-500/20">
                <Rocket className="w-5 h-5" />
              </div>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">Career<span className="text-brand-600">Compass</span></span>
          </div>
          
          <div className="hidden md:flex items-center gap-10 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-brand-600 transition-colors">Platform Features</a>
            <a href="#process" className="hover:text-brand-600 transition-colors">Placement Process</a>
            <a href="#testimonials" className="hover:text-brand-600 transition-colors">Success Stories</a>
          </div>

          <div className="flex items-center gap-4">
             <Button onClick={() => handleRoleSelect('student')} variant="ghost" className="hidden sm:block text-slate-600 hover:text-brand-600 hover:bg-brand-50">Log In</Button>
             <Button onClick={() => handleRoleSelect('student')} className="rounded-full px-6 shadow-xl shadow-brand-500/30 hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all">Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            
            {/* Hero Text */}
            <div className="lg:w-1/2 space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/5 border border-slate-900/10 backdrop-blur-sm text-slate-600 text-xs font-bold uppercase tracking-wide">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500"></span>
                </span>
                AI-Powered Placement Suite v2.0
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] tracking-tight text-slate-900">
                Your Career, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-blue-600">
                  Engineered to Perfection.
                </span>
              </h1>

              <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                The all-in-one ecosystem connecting ambitious students with top-tier opportunities through smart tracking, skill analytics, and mock drives.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Button onClick={() => handleRoleSelect('student')} size="lg" className="h-14 px-8 text-lg rounded-full shadow-2xl shadow-brand-500/25 bg-gradient-to-r from-brand-600 to-brand-500 hover:to-brand-600 border-0">
                  Student Portal <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button onClick={() => handleRoleSelect('coordinator')} variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-2 bg-white/50 backdrop-blur-sm hover:bg-white hover:border-brand-200">
                  Coordinator Access
                </Button>
              </div>

              <div className="pt-8 flex items-center gap-8 border-t border-slate-200/60">
                 <div className="flex -space-x-3">
                    {[1,2,3,4].map(i => (
                       <img key={i} className="w-10 h-10 rounded-full border-2 border-white" src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                    ))}
                    <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">+2k</div>
                 </div>
                 <div className="text-sm">
                    <div className="flex text-amber-400 mb-1">
                       {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                    <p className="font-medium text-slate-600">Trusted by students & staff</p>
                 </div>
              </div>
            </div>

            {/* Hero Visuals - Interactive Cards */}
            <div className="lg:w-1/2 relative perspective-1000">
               {/* Decorative Blobs */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-brand-200/40 to-blue-200/40 rounded-full blur-3xl -z-10 animate-pulse"></div>

               <div className="relative grid gap-6 max-w-md mx-auto">
                  {/* Student Card */}
                  <div 
                    onClick={() => handleRoleSelect('student')}
                    className="group relative bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(13,148,136,0.15)] transition-all duration-300 cursor-pointer hover:-translate-y-2"
                  >
                    <div className="absolute top-0 right-0 p-6 opacity-50 group-hover:opacity-100 transition-opacity">
                       <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                          <ArrowRight className="w-5 h-5 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                       </div>
                    </div>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-teal-600 text-white flex items-center justify-center mb-6 shadow-lg shadow-brand-500/20 group-hover:scale-110 transition-transform">
                       <User className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">Student Login</h3>
                    <p className="text-slate-500 mb-4">Access your dashboard, update profile, and track placement progress.</p>
                    <div className="flex gap-2">
                       <span className="px-2 py-1 bg-brand-50 text-brand-700 rounded-md text-xs font-bold">Resume Builder</span>
                       <span className="px-2 py-1 bg-brand-50 text-brand-700 rounded-md text-xs font-bold">Mock Tests</span>
                    </div>
                  </div>

                  {/* Coordinator Card */}
                  <div 
                    onClick={() => handleRoleSelect('coordinator')}
                    className="group relative bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(59,130,246,0.15)] transition-all duration-300 cursor-pointer hover:-translate-y-2 ml-8 md:ml-12"
                  >
                     <div className="absolute top-0 right-0 p-6 opacity-50 group-hover:opacity-100 transition-opacity">
                       <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                          <ArrowRight className="w-5 h-5 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                       </div>
                    </div>
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                       <UserCog className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">Coordinator Login</h3>
                    <p className="text-slate-500">Manage student data, schedule drives, and generate reports.</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Ticker */}
      <section className="py-10 border-y border-slate-100 bg-slate-50/50 overflow-hidden">
         <div className="max-w-7xl mx-auto px-6 mb-6 text-center">
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Top Recruiters Hiring from our Platform</p>
         </div>
         <div className="relative flex overflow-x-hidden group">
            <div className="animate-marquee whitespace-nowrap flex items-center gap-16 px-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
               {/* Placeholder Logos */}
               {['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Accenture', 'Deloitte', 'Adobe', 'Intel'].map((company, i) => (
                  <span key={i} className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                     <Building2 className="w-6 h-6" /> {company}
                  </span>
               ))}
               {['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro', 'Accenture', 'Deloitte', 'Adobe', 'Intel'].map((company, i) => (
                  <span key={`dup-${i}`} className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                     <Building2 className="w-6 h-6" /> {company}
                  </span>
               ))}
            </div>
         </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-sm font-bold text-brand-600 uppercase tracking-widest mb-3">Power Packed Features</h2>
            <h3 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">Everything you need to <span className="text-brand-600">succeed</span></h3>
            <p className="text-xl text-slate-500">Transform your placement journey with a suite of tools designed for excellence.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             {/* Feature 1 */}
             <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:border-brand-200 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center mb-6">
                   <Target className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">Skill Roadmaps</h4>
                <p className="text-slate-500 leading-relaxed">Personalized learning paths that adapt to your current skill level and target roles.</p>
             </div>
             
             {/* Feature 2 - Large */}
             <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 rounded-full blur-[100px] opacity-20 group-hover:opacity-30 transition-opacity"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                   <div className="flex-1">
                      <div className="w-14 h-14 rounded-2xl bg-white/10 text-white flex items-center justify-center mb-6 backdrop-blur-md">
                        <BarChart3 className="w-7 h-7" />
                      </div>
                      <h4 className="text-2xl font-bold mb-3">Real-time Analytics</h4>
                      <p className="text-slate-300 leading-relaxed mb-6">Visualize your growth with detailed charts. Track SGPA, CGPA, and skill acquisition over time to stay ahead of the curve.</p>
                      <Button variant="outline" className="text-white border-white/20 hover:bg-white/10">View Sample Report</Button>
                   </div>
                   <div className="w-full md:w-1/2 bg-white/5 rounded-xl border border-white/10 p-4 backdrop-blur-sm">
                      {/* Abstract Chart UI */}
                      <div className="flex items-end gap-2 h-32">
                         {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                            <div key={i} className="flex-1 bg-brand-500/80 rounded-t-sm hover:bg-brand-400 transition-colors" style={{height: `${h}%`}}></div>
                         ))}
                      </div>
                      <div className="flex justify-between mt-2 text-[10px] text-slate-400 uppercase font-bold">
                         <span>Mon</span><span>Sun</span>
                      </div>
                   </div>
                </div>
             </div>

             {/* Feature 3 */}
             <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:border-blue-200 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
                   <Briefcase className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">Mock Drives</h4>
                <p className="text-slate-500 leading-relaxed">Practice with company-specific aptitude tests and coding rounds in a simulated exam environment.</p>
             </div>

             {/* Feature 4 */}
             <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:border-purple-200 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6">
                   <Layout className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">Resume Builder</h4>
                <p className="text-slate-500 leading-relaxed">Auto-generate ATS-friendly resumes pulling data directly from your academic profile and projects.</p>
             </div>

             {/* Feature 5 */}
             <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:border-emerald-200 transition-colors">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6">
                   <Zap className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">Instant Alerts</h4>
                <p className="text-slate-500 leading-relaxed">Never miss a deadline with real-time notifications for drives, tasks, and coordinator messages.</p>
             </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
         {/* Background pattern */}
         <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px'}}></div>
         <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-500 to-transparent opacity-20"></div>

         <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to launch your career?</h2>
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">Join thousands of students who are securing their dream jobs with CareerCompass.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
               <Button onClick={() => handleRoleSelect('student')} size="lg" className="h-14 px-10 text-lg rounded-full bg-brand-600 hover:bg-brand-500 text-white shadow-xl shadow-brand-900/50">
                  Get Started Now
               </Button>
               <Button onClick={() => window.open('https://github.com', '_blank')} variant="outline" size="lg" className="h-14 px-10 text-lg rounded-full border-slate-700 text-white hover:bg-slate-800 hover:border-slate-600 bg-transparent">
                  View Documentation
               </Button>
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="col-span-1 md:col-span-1">
                 <div className="flex items-center gap-2 mb-6">
                    <div className="bg-brand-600 p-2 rounded-lg">
                      <Rocket className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold text-slate-900">CareerCompass</span>
                 </div>
                 <p className="text-slate-500 text-sm leading-relaxed mb-6">
                    Empowering the next generation of engineers with data-driven placement tools and resources.
                 </p>
                 <div className="flex gap-4">
                    <a href="#" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-brand-50 hover:text-brand-600 transition-colors"><Globe className="w-4 h-4" /></a>
                    <a href="#" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-colors"><Globe className="w-4 h-4" /></a> {/* Placeholder for LinkedIn/Twitter */}
                 </div>
              </div>
              
              <div>
                 <h4 className="font-bold text-slate-900 mb-6">Platform</h4>
                 <ul className="space-y-3 text-sm text-slate-500">
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Student Portal</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Coordinator Portal</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Analytics Dashboard</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Mock Tests</a></li>
                 </ul>
              </div>

              <div>
                 <h4 className="font-bold text-slate-900 mb-6">Resources</h4>
                 <ul className="space-y-3 text-sm text-slate-500">
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Documentation</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">API Status</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Support Center</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Release Notes</a></li>
                 </ul>
              </div>

              <div>
                 <h4 className="font-bold text-slate-900 mb-6">Company</h4>
                 <ul className="space-y-3 text-sm text-slate-500">
                    <li><a href="#" className="hover:text-brand-600 transition-colors">About Us</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Privacy Policy</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Terms of Service</a></li>
                    <li><a href="#" className="hover:text-brand-600 transition-colors">Contact</a></li>
                 </ul>
              </div>
           </div>
           
           <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
              <p>&copy; 2024 CareerCompass Inc. All rights reserved.</p>
              <div className="flex gap-6">
                 <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Systems Operational</span>
              </div>
           </div>
        </div>
      </footer>

      {/* Login Modal */}
      <Modal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)}
        title={selectedRole === 'student' ? 'Student Login' : 'Coordinator Login'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="p-4 bg-brand-50 rounded-xl border border-brand-100 mb-6 flex gap-3 items-start">
             <div className="bg-brand-100 p-1.5 rounded-full text-brand-600 mt-0.5 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
             </div>
             <p className="text-sm text-brand-900">
               {selectedRole === 'student' 
                 ? "Enter your details to sync your academic progress and access placement tools."
                 : "Log in to manage student data, view reports, and schedule placement drives."}
             </p>
          </div>

          <Input 
            label="Full Name" 
            name="name" 
            placeholder="e.g. Rahul Sharma" 
            value={formData.name}
            onChange={handleInputChange}
            error={errors.name}
            required 
            autoFocus
          />
          
          {selectedRole === 'student' && (
            <>
              <Input 
                label="USN / Roll Number" 
                name="usn" 
                placeholder="e.g. 1RV21CS001" 
                value={formData.usn}
                onChange={handleInputChange}
                error={errors.usn}
                required 
              />
              <div className="grid grid-cols-2 gap-4">
                <Select 
                  label="Semester"
                  name="semester"
                  value={formData.semester}
                  onChange={handleInputChange}
                  options={[
                    { value: '1', label: '1st Semester' },
                    { value: '2', label: '2nd Semester' },
                    { value: '3', label: '3rd Semester' },
                    { value: '4', label: '4th Semester' },
                    { value: '5', label: '5th Semester' },
                    { value: '6', label: '6th Semester' },
                    { value: '7', label: '7th Semester' },
                    { value: '8', label: '8th Semester' },
                  ]}
                />
                 <Select 
                  label="Department"
                  name="branch"
                  value={formData.branch}
                  onChange={handleInputChange}
                  options={[
                    { value: 'CSE', label: 'Computer Science' },
                    { value: 'ISE', label: 'Information Science' },
                    { value: 'ECE', label: 'Electronics' },
                    { value: 'ME', label: 'Mechanical' },
                  ]}
                />
              </div>
            </>
          )}

          {selectedRole === 'coordinator' && (
             <>
               <Input 
                  label="Email" 
                  name="email"
                  type="email"
                  placeholder="staff@college.edu"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={errors.email}
                  required
               />
               <Select 
                label="Department"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                options={[
                  { value: 'CSE', label: 'Computer Science' },
                  { value: 'ISE', label: 'Information Science' },
                  { value: 'ECE', label: 'Electronics' },
                  { value: 'ME', label: 'Mechanical' },
                  { value: 'ALL', label: 'Central Placement Office' },
                ]}
              />
            </>
          )}

          <div className="pt-4">
            <Button type="submit" className="w-full text-base py-3 shadow-xl shadow-brand-500/20 bg-brand-600 hover:bg-brand-700 transition-all">
              {selectedRole === 'student' ? 'Access Dashboard' : 'Access Coordinator Portal'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

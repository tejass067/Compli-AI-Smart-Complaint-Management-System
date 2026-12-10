import React, { useState, useEffect } from 'react';
import { 
  Home, FileText, LayoutDashboard, Lightbulb, User, Settings, 
  MapPin, Activity, Cpu, Layers, ShieldCheck, CheckCircle2, 
  AlertTriangle, Clock, ArrowRight, Upload, Mic, Search, 
  Filter, MoreVertical, ThumbsUp, Users, Building, Bot, Sparkles,
  Lock, Mail, LogOut, Key
} from 'lucide-react';

const MOCK_USER = "Tejas Ashtankar";
const MOCK_UNIVERSITY = "G. H. Raisoni College of Engineering";

const initialComplaints = [
  {
    id: "CMP-1024",
    title: "Garbage has not been collected in our area for 3 days",
    desc: "The bins are overflowing near the central park, causing a foul smell and attracting strays. This is a severe health hazard for residents.",
    location: "Central Park, Block B",
    category: "Waste Management",
    priority: "High",
    status: "In Progress",
    department: "Municipal Waste Management",
    date: "2026-09-05T08:30:00",
    aiConfidence: 94,
    sla: "24h",
    slaBreached: false,
    similarCount: 12,
    groupId: "ISS-204"
  },
  {
    id: "CMP-1025",
    title: "Large pothole on Main Road causing accidents",
    desc: "A massive crater has formed near the school intersection. Two two-wheelers have skidded here recently.",
    location: "Main Road Intersection",
    category: "Infrastructure",
    priority: "Critical",
    status: "Assigned",
    department: "Public Works Department (PWD)",
    date: "2026-09-06T14:15:00",
    aiConfidence: 98,
    sla: "12h",
    slaBreached: true,
    similarCount: 5,
    groupId: null
  },
  {
    id: "CMP-1026",
    title: "Streetlights not working for a week",
    desc: "The entire stretch of layout 4 is dark at night, making it unsafe for pedestrians.",
    location: "Layout 4, East Ward",
    category: "Electricity",
    priority: "Medium",
    status: "Resolved",
    department: "Electrical Department",
    date: "2026-09-01T10:00:00",
    aiConfidence: 89,
    sla: "48h",
    slaBreached: false,
    similarCount: 2,
    groupId: null
  }
];

const initialChallenges = [
  {
    id: "CHL-501",
    title: "Reduce traffic congestion at major city intersections",
    desc: "Seeking AI-driven predictive traffic light control mechanisms to optimize flow during peak hours.",
    location: "Citywide",
    status: "Adopted",
    university: MOCK_UNIVERSITY,
    impact: "Reduce wait times by 30%, lower carbon emissions.",
    datePosted: "2026-08-15"
  },
  {
    id: "CHL-502",
    title: "Smart Water Leakage Detection in Aging Pipelines",
    desc: "Develop acoustic or IoT-based sensors to detect underground water pipe leaks before major bursts occur.",
    location: "Old City Zones",
    status: "Open",
    university: null,
    impact: "Save 1M liters of potable water monthly.",
    datePosted: "2026-09-02"
  }
];

export default function App() {
  // Core State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState('citizen'); // 'citizen', 'admin', 'university'
  const [view, setView] = useState('landing'); 
  const [complaints, setComplaints] = useState(initialComplaints);
  const [challenges, setChallenges] = useState(initialChallenges);

  // Form & AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [newComplaintData, setNewComplaintData] = useState({ title: '', desc: '', location: '' });

  // Gemini API State
  const [blueprints, setBlueprints] = useState({});
  const [generatingFor, setGeneratingFor] = useState(null);

  const simulateAIAnalysis = (data) => {
    setIsAnalyzing(true);
    setAiResult(null);

    // Mock AI categorization based on keywords
    setTimeout(() => {
      let category = "General Public Services";
      let priority = "Medium";
      let department = "General Administration";
      let confidence = Math.floor(Math.random() * (99 - 85) + 85);
      let similar = Math.floor(Math.random() * 5);
      const text = (data.title + " " + data.desc).toLowerCase();

      if (text.includes('garbage') || text.includes('waste') || text.includes('smell')) {
        category = "Waste Management";
        priority = "High";
        department = "Municipal Waste Management";
        similar = 12; // Force to match prompt example
      } else if (text.includes('pothole') || text.includes('road') || text.includes('accident')) {
        category = "Infrastructure";
        priority = "Critical";
        department = "Public Works Department (PWD)";
        similar = 8;
      } else if (text.includes('water') || text.includes('leak')) {
        category = "Water Supply";
        priority = "High";
        department = "Water Resources Department";
      } else if (text.includes('light') || text.includes('electricity')) {
        category = "Electricity";
        priority = "Medium";
        department = "Electrical Department";
      }

      setAiResult({
        category, priority, department, confidence, similar
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  const analyzeWithGemini = async (data, retryCount = 0) => {
    setIsAnalyzing(true);
    setAiResult(null);
    try {
      const payload = {
        contents: [{ parts: [{ text: `Analyze this citizen complaint for a municipal corporation. Title: "${data.title}". Description: "${data.desc}".` }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              category: { type: "STRING" },
              priority: { type: "STRING", enum: ["Low", "Medium", "High", "Critical"] },
              department: { type: "STRING" },
              confidence: { type: "INTEGER" },
              similar: { type: "INTEGER" },
              sla: { type: "STRING" }
            },
            required: ["category", "priority", "department", "confidence", "similar", "sla"]
          }
        }
      };
      
      const apiKey = ""; // API Key intentionally omitted for safety/sharing
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      
      // If API key is empty, fall back to simulation immediately to prevent errors
      if (!apiKey) {
        simulateAIAnalysis(data);
        return;
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      // Exponential backoff for rate limits
      if (response.status === 429 && retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise(res => setTimeout(res, delay));
        return analyzeWithGemini(data, retryCount + 1);
      }
      
      const result = await response.json();
      if (result.candidates && result.candidates.length > 0) {
        const text = result.candidates[0].content.parts[0].text;
        const parsed = JSON.parse(text);
        setAiResult(parsed);
      } else {
        simulateAIAnalysis(data); // Fallback to mock on unexpected response
      }
    } catch (e) {
      console.error("Gemini API Error:", e);
      simulateAIAnalysis(data); // Fallback on network/parse error
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleComplaintSubmit = (e) => {
    e.preventDefault();
    analyzeWithGemini(newComplaintData);
  };

  const confirmAndSaveComplaint = () => {
    const newComplaint = {
      id: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newComplaintData.title,
      desc: newComplaintData.desc,
      location: newComplaintData.location,
      category: aiResult.category,
      priority: aiResult.priority,
      status: "Assigned",
      department: aiResult.department,
      date: new Date().toISOString(),
      aiConfidence: aiResult.confidence,
      sla: aiResult.sla || (aiResult.priority === 'Critical' ? '12h' : aiResult.priority === 'High' ? '24h' : '48h'),
      slaBreached: false,
      similarCount: aiResult.similar,
      groupId: aiResult.similar > 5 ? `ISS-${Math.floor(100 + Math.random() * 900)}` : null
    };

    setComplaints([newComplaint, ...complaints]);
    setNewComplaintData({ title: '', desc: '', location: '' });
    setAiResult(null);
    setView('tracking');
  };

  const generateBlueprint = async (challenge, retryCount = 0) => {
    setGeneratingFor(challenge.id);
    try {
      const payload = {
        contents: [{ parts: [{ text: `Create a highly innovative, two-paragraph technical solution blueprint for this municipal challenge: "${challenge.title}". Details: "${challenge.desc}". Focus on how AI, IoT, or modern tech can solve this. Keep it concise, inspiring, and professional.` }] }]
      };
      const apiKey = ""; // Intentionally blank
      
      if(!apiKey) {
        // Mock blueprint generation if no key
        setTimeout(() => {
          setBlueprints(prev => ({...prev, [challenge.id]: `Proposed Architecture:\nImplement a distributed network of IoT acoustic sensors along critical pipeline routes. These sensors will continuously monitor sound frequencies, utilizing edge-computing algorithms to differentiate between normal flow and the distinct acoustic signature of high-pressure leaks.\n\nData Pipeline & AI Analysis:\nThe sensor data will be aggregated via LoRaWAN to a central cloud repository. A pre-trained machine learning model (e.g., Random Forest or Neural Network) will analyze historical and real-time acoustic patterns, identifying anomalies with high precision. This system will automatically generate pinpointed alerts to maintenance crews via a dedicated mobile app, drastically reducing response times and water loss.`}));
          setGeneratingFor(null);
        }, 1500);
        return;
      }

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      
      const response = await fetch(apiUrl, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      if (response.status === 429 && retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise(res => setTimeout(res, delay));
        return generateBlueprint(challenge, retryCount + 1);
      }

      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        setBlueprints(prev => ({...prev, [challenge.id]: text}));
      }
    } catch(e) {
      console.error("Gemini API Error:", e);
    } finally {
      setGeneratingFor(null);
    }
  };

  const getRoleColor = () => {
    if (role === 'admin') return 'text-purple-600 bg-purple-50 border-purple-200';
    if (role === 'university') return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    return 'text-blue-600 bg-blue-50 border-blue-200';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-700 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'In Progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Assigned': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'Submitted': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const Navbar = () => (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={() => setView('landing')}>
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-md">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <span className="ml-3 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-purple-700">
              Compli AI
            </span>
            <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full border border-slate-200">
              SIH 2026 Prototype
            </span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Navigation Links based on view/role */}
            <div className="hidden md:flex space-x-2 mr-4">
              <button onClick={() => setView('landing')} className={`px-3 py-2 rounded-lg text-sm font-medium ${view === 'landing' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>Home</button>
              
              {isAuthenticated && role === 'citizen' && (
                <>
                  <button onClick={() => setView('new_complaint')} className={`px-3 py-2 rounded-lg text-sm font-medium ${view === 'new_complaint' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-900'}`}>Raise Issue</button>
                  <button onClick={() => setView('tracking')} className={`px-3 py-2 rounded-lg text-sm font-medium ${view === 'tracking' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-900'}`}>My Complaints</button>
                </>
              )}
              
              {isAuthenticated && role === 'admin' && (
                <button onClick={() => setView('admin_dashboard')} className={`px-3 py-2 rounded-lg text-sm font-medium ${view === 'admin_dashboard' ? 'bg-purple-50 text-purple-700' : 'text-slate-500 hover:text-slate-900'}`}>Dashboard</button>
              )}

              {isAuthenticated && (role === 'citizen' || role === 'university') && (
                <button onClick={() => setView('challenges')} className={`px-3 py-2 rounded-lg text-sm font-medium ${view === 'challenges' ? 'bg-emerald-50 text-emerald-700' : 'text-slate-500 hover:text-slate-900'}`}>Challenges</button>
              )}
            </div>

            {/* Auth / Role Switcher */}
            {isAuthenticated ? (
              <div className="relative group">
                <button className={`flex items-center px-2 sm:px-3 py-1.5 border rounded-full text-xs sm:text-sm font-medium transition-colors ${getRoleColor()}`}>
                  <User className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">{role === 'citizen' ? MOCK_USER : role === 'admin' ? 'Govt Admin' : MOCK_UNIVERSITY}</span>
                  <span className="sm:hidden">{role === 'citizen' ? 'Citizen' : role === 'admin' ? 'Admin' : 'Univ'}</span>
                </button>
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-200 hidden group-hover:block overflow-hidden z-50">
                  <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">Switch Role (Demo)</div>
                  <button onClick={() => { setRole('citizen'); setView('landing'); }} className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center">
                    <User className="h-4 w-4 mr-2" /> Citizen Profile
                  </button>
                  <button onClick={() => { setRole('admin'); setView('admin_dashboard'); }} className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-purple-50 hover:text-purple-700 flex items-center">
                    <ShieldCheck className="h-4 w-4 mr-2" /> Admin / Govt
                  </button>
                  <button onClick={() => { setRole('university'); setView('challenges'); }} className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center">
                    <Building className="h-4 w-4 mr-2" /> University / Industry
                  </button>
                  <div className="border-t border-slate-100"></div>
                  <button onClick={() => { setIsAuthenticated(false); setView('landing'); }} className="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 font-medium">
                    <LogOut className="h-4 w-4 mr-2" /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setView('login')} className="px-4 sm:px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors">
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );

  const LandingView = () => (
    <div className="animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-16 sm:py-24 text-center">
        <div className="inline-flex items-center justify-center p-2 bg-blue-100 rounded-full mb-6">
          <Sparkles className="h-5 w-5 text-blue-600 mr-2" />
          <span className="text-sm font-bold text-blue-700 mr-2">Powered by AI</span>
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
          Turn Complaints into <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Action.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto px-4">
          Compli AI intelligently understands, prioritizes and connects societal challenges with the right departments, universities, and industry partners.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4 px-4">
          <button 
            onClick={() => { 
              if (!isAuthenticated) setView('login');
              else { setRole('citizen'); setView('new_complaint'); }
            }}
            className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-semibold shadow-lg shadow-blue-200 transition-all flex items-center justify-center"
          >
            Raise a Complaint <ArrowRight className="ml-2 h-5 w-5" />
          </button>
          <button 
            onClick={() => { 
              if (!isAuthenticated) setView('login');
              else { setRole('university'); setView('challenges'); }
            }}
            className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-full font-semibold shadow-sm transition-all flex items-center justify-center"
          >
            Explore Challenges <Lightbulb className="ml-2 h-5 w-5 text-emerald-500" />
          </button>
        </div>
      </div>

      {/* Process Section */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:py-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-slate-900 mb-12">How Compli AI Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">1. Submit</h3>
            <p className="text-slate-500 text-sm">Citizens report issues easily via text or voice.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">2. AI Understands</h3>
            <p className="text-slate-500 text-sm">Natural language processing categorizes and prioritizes.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">3. Smart Routing</h3>
            <p className="text-slate-500 text-sm">Issues are sent to the correct department automatically.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow text-center">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">4. Resolution</h3>
            <p className="text-slate-500 text-sm">Track SLAs and connect complex problems to universities.</p>
          </div>
        </div>
      </div>
    </div>
  );

  const LoginView = () => {
    const [loginRole, setLoginRole] = useState('citizen');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = (e) => {
      e.preventDefault();
      setRole(loginRole);
      setIsAuthenticated(true);
      setView(loginRole === 'admin' ? 'admin_dashboard' : loginRole === 'university' ? 'challenges' : 'landing');
    };

    return (
      <div className="min-h-[calc(100vh-4rem)] flex animate-in fade-in duration-500">
        {/* Left Side - Brand/Showcase (Hidden on Mobile) */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-12 text-white flex-col justify-between relative overflow-hidden">
          {/* Background Decorations */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-blue-500 rounded-full opacity-10 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-purple-500 rounded-full opacity-10 blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20 mb-8">
              <Bot className="h-8 w-8 text-blue-300" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 leading-tight">
              Transforming Civic <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                Governance with AI
              </span>
            </h1>
            <p className="text-lg text-blue-100 max-w-md">
              Join the smart ecosystem connecting citizens, municipal bodies, and innovators to solve societal challenges faster.
            </p>
          </div>

          <div className="relative z-10 space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-400/30">
                <CheckCircle2 className="h-5 w-5 text-blue-300" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Smart Routing</h3>
                <p className="text-sm text-blue-200">AI automatically detects priority and department.</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-400/30">
                <ShieldCheck className="h-5 w-5 text-purple-300" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Transparent Tracking</h3>
                <p className="text-sm text-purple-200">Real-time SLA monitoring for accountability.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-white">
          <div className="w-full max-w-md">
            <div className="text-center lg:text-left mb-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
              <p className="text-slate-500">Sign in to your Compli AI portal.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Demo Role Selector */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Select Demo Persona
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'citizen', label: 'Citizen', icon: User },
                    { id: 'admin', label: 'Govt Admin', icon: ShieldCheck },
                    { id: 'university', label: 'Partner', icon: Building },
                  ].map(roleOption => (
                    <button
                      key={roleOption.id}
                      type="button"
                      onClick={() => setLoginRole(roleOption.id)}
                      className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg border transition-all ${
                        loginRole === roleOption.id 
                          ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <roleOption.icon className={`h-5 w-5 mb-1 ${loginRole === roleOption.id ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-xs font-semibold">{roleOption.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                  <input 
                    type="email" 
                    placeholder="demo@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-semibold text-slate-700">Password</label>
                  <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700">Forgot password?</a>
                </div>
                <div className="relative">
                  <Key className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all mt-6 flex items-center justify-center">
                Sign In to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </form>

            <div className="mt-8 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" className="w-full inline-flex justify-center py-2.5 px-4 border border-slate-300 rounded-xl bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <span className="sr-only">Sign in with Google</span>
                <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" fill="currentColor" />
                </svg>
                <span className="ml-2">Google</span>
              </button>
              <button type="button" className="w-full inline-flex justify-center py-2.5 px-4 border border-slate-300 rounded-xl bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <span className="sr-only">Sign in with Single Sign-On</span>
                <Users className="h-5 w-5 text-slate-600" />
                <span className="ml-2">Gov SSO</span>
              </button>
            </div>
            
            <p className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{' '}
              <button className="font-semibold text-blue-600 hover:text-blue-500">
                Register as a Citizen
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  };

  const NewComplaintView = () => (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Raise a Complaint</h2>
        <p className="text-slate-500">Describe the issue, and our AI will route it to the correct department.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Side */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <form onSubmit={handleComplaintSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Issue Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g., Garbage has not been collected..."
                value={newComplaintData.title}
                onChange={(e) => setNewComplaintData({...newComplaintData, title: e.target.value})}
                disabled={isAnalyzing || aiResult}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Detailed Description</label>
              <textarea 
                required
                rows={4}
                placeholder="Describe the issue in detail..."
                value={newComplaintData.desc}
                onChange={(e) => setNewComplaintData({...newComplaintData, desc: e.target.value})}
                disabled={isAnalyzing || aiResult}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <input 
                  type="text" 
                  required
                  placeholder="Enter location or landmark"
                  value={newComplaintData.location}
                  onChange={(e) => setNewComplaintData({...newComplaintData, location: e.target.value})}
                  disabled={isAnalyzing || aiResult}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>
            </div>
            
            <div className="flex gap-4 pt-2">
              <button type="button" disabled={isAnalyzing || aiResult} className="flex-1 flex items-center justify-center py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors bg-slate-50">
                <Upload className="h-5 w-5 mr-2" /> <span className="text-sm font-medium">Add Photo</span>
              </button>
              <button type="button" disabled={isAnalyzing || aiResult} className="flex-1 flex items-center justify-center py-2.5 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-blue-400 hover:text-blue-600 transition-colors bg-slate-50">
                <Mic className="h-5 w-5 mr-2" /> <span className="text-sm font-medium">Voice Memo</span>
              </button>
            </div>

            {!aiResult && (
              <button 
                type="submit" 
                disabled={isAnalyzing}
                className={`w-full py-3 mt-4 rounded-xl font-bold shadow-md transition-all flex items-center justify-center ${
                  isAnalyzing ? 'bg-blue-400 cursor-not-allowed text-white' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200'
                }`}
              >
                {isAnalyzing ? (
                  <><Cpu className="animate-spin h-5 w-5 mr-2" /> AI is Analyzing...</>
                ) : 'Submit for AI Analysis'}
              </button>
            )}
          </form>
        </div>

        {/* AI Analysis Side */}
        <div className="h-full">
          {!aiResult && !isAnalyzing ? (
            <div className="h-full border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8 text-center bg-slate-50/50">
              <Bot className="h-12 w-12 mb-4 text-slate-300" />
              <p className="font-medium">Submit your complaint to see real-time AI categorization and routing.</p>
            </div>
          ) : isAnalyzing ? (
            <div className="h-full border border-blue-100 bg-blue-50 rounded-2xl flex flex-col items-center justify-center text-blue-600 p-8 text-center animate-pulse">
              <Cpu className="h-12 w-12 mb-4 animate-spin" />
              <h3 className="font-bold text-lg mb-2">Processing Natural Language</h3>
              <p className="text-sm text-blue-500/80">Identifying key entities, assessing sentiment, and determining department jurisdiction...</p>
            </div>
          ) : (
            <div className="h-full border border-emerald-200 bg-white rounded-2xl shadow-lg overflow-hidden animate-in slide-in-from-right-8 duration-500">
              <div className="bg-emerald-50 px-6 py-4 border-b border-emerald-100 flex items-center justify-between">
                <div className="flex items-center">
                  <Sparkles className="h-5 w-5 text-emerald-600 mr-2" />
                  <h3 className="font-bold text-emerald-900">AI Analysis Complete</h3>
                </div>
                <span className="bg-emerald-200 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">
                  {aiResult.confidence}% Confidence
                </span>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Assigned Department</p>
                  <div className="flex items-center text-slate-800 font-medium">
                    <Building className="h-5 w-5 text-blue-500 mr-2" />
                    {aiResult.department}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Category</p>
                    <p className="font-medium text-slate-800">{aiResult.category}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Priority</p>
                    <span className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-bold border ${getPriorityColor(aiResult.priority)}`}>
                      {aiResult.priority}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">SLA Deadline</p>
                    <div className="flex items-center font-medium text-slate-800">
                      <Clock className="h-4 w-4 text-slate-400 mr-1" />
                      {aiResult.sla || (aiResult.priority === 'Critical' ? '12h' : '24h')}
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Duplicate Check</p>
                    {aiResult.similar > 0 ? (
                      <div className="flex items-center text-orange-600 font-medium text-sm">
                        <AlertTriangle className="h-4 w-4 mr-1" /> {aiResult.similar} Similar
                      </div>
                    ) : (
                      <div className="flex items-center text-emerald-600 font-medium text-sm">
                        <CheckCircle2 className="h-4 w-4 mr-1" /> Unique Issue
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-500 mb-4 text-center italic">
                    AI-generated classification is a prototype recommendation and may require human verification.
                  </p>
                  <div className="flex gap-3">
                    <button onClick={() => setAiResult(null)} className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors">
                      Edit Details
                    </button>
                    <button onClick={confirmAndSaveComplaint} className="flex-[2] py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-200 transition-colors">
                      Confirm & Submit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const TrackingView = () => (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-in fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Complaints</h2>
          <p className="text-slate-500">Track the real-time status and SLAs of your reported issues.</p>
        </div>
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input type="text" placeholder="Search ID..." className="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-48" />
        </div>
      </div>

      <div className="space-y-4">
        {complaints.map(complaint => (
          <div key={complaint.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">{complaint.id}</span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getStatusColor(complaint.status)}`}>
                    {complaint.status}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getPriorityColor(complaint.priority)}`}>
                    {complaint.priority}
                  </span>
                  {complaint.groupId && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-md flex items-center">
                      <Layers className="h-3 w-3 mr-1" /> Grouped ({complaint.similarCount})
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 leading-tight mb-1">{complaint.title}</h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                  <span className="flex items-center"><Building className="h-4 w-4 mr-1 text-slate-400" /> {complaint.department}</span>
                  <span className="flex items-center"><MapPin className="h-4 w-4 mr-1 text-slate-400" /> {complaint.location}</span>
                  <span className="flex items-center"><Clock className="h-4 w-4 mr-1 text-slate-400" /> 
                    SLA: {complaint.sla} 
                    {complaint.slaBreached && <span className="text-red-500 ml-1 font-semibold">(Breached)</span>}
                  </span>
                </div>
              </div>

              {/* Progress Bar (Visual only for prototype) */}
              <div className="w-full md:w-48 xl:w-64">
                <div className="flex justify-between text-xs font-medium text-slate-400 mb-1.5 px-1">
                  <span>Submitted</span>
                  <span>Resolved</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${
                    complaint.status === 'Resolved' ? 'w-full bg-emerald-500' : 
                    complaint.status === 'In Progress' ? 'w-2/3 bg-blue-500' : 
                    complaint.status === 'Assigned' ? 'w-1/3 bg-indigo-500' : 'w-1/12 bg-slate-300'
                  }`}></div>
                </div>
              </div>
              
              <div>
                <button className="w-full md:w-auto px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                  View Details
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const AdminDashboardView = () => {
    const stats = {
      total: complaints.length,
      pending: complaints.filter(c => c.status === 'Submitted' || c.status === 'Assigned').length,
      critical: complaints.filter(c => c.priority === 'Critical').length,
      breached: complaints.filter(c => c.slaBreached).length
    };

    return (
      <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Command Center</h2>
          <p className="text-slate-500">Overview of municipal issues and AI routing performance.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {[
            { label: 'Total Issues', value: stats.total, icon: Layers, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Pending Action', value: stats.pending, icon: Activity, color: 'text-orange-600', bg: 'bg-orange-50' },
            { label: 'Critical Priority', value: stats.critical, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
            { label: 'SLA Breaches', value: stats.breached, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Table Area */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">Recent AI-Assigned Issues</h3>
              <button className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center">
                <Filter className="h-4 w-4 mr-1" /> Filter
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                    <th className="px-6 py-4 font-semibold">ID & Issue</th>
                    <th className="px-6 py-4 font-semibold">Department</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div>
                            <div className="font-semibold text-slate-900 text-sm mb-0.5">{c.id}</div>
                            <div className="text-xs text-slate-500 max-w-[200px] truncate">{c.title}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-slate-700">{c.department}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block text-xs font-bold px-2 py-1 rounded-md border ${getStatusColor(c.status)}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-medium ${c.slaBreached ? 'text-red-600' : 'text-slate-600'}`}>
                          {c.sla} {c.slaBreached && '(!)'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* AI Insights Panel */}
            <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl shadow-md p-6 text-white">
              <div className="flex items-center mb-4">
                <Sparkles className="h-5 w-5 text-indigo-300 mr-2" />
                <h3 className="font-bold text-lg">AI Insights</h3>
              </div>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="h-6 w-6 rounded-full bg-indigo-800 flex items-center justify-center mr-3 mt-0.5 shrink-0">
                    <span className="text-xs font-bold text-indigo-200">1</span>
                  </div>
                  <p className="text-sm text-indigo-100">Detected <strong className="text-white">12 similar complaints</strong> regarding waste in Block B. Grouped under ISS-204.</p>
                </li>
                <li className="flex items-start">
                  <div className="h-6 w-6 rounded-full bg-indigo-800 flex items-center justify-center mr-3 mt-0.5 shrink-0">
                    <span className="text-xs font-bold text-indigo-200">2</span>
                  </div>
                  <p className="text-sm text-indigo-100">PWD SLA breach risk is <strong className="text-red-300">High (85%)</strong> for the next 24 hours.</p>
                </li>
              </ul>
              <button className="w-full mt-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-lg transition-colors">
                View Full Report
              </button>
            </div>

            {/* Smart Resolution Assistant Prototype */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                <Bot className="h-5 w-5 text-blue-500 mr-2" /> Auto-Resolution
              </h3>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4">
                <p className="text-sm text-slate-700 font-medium mb-1">User Query:</p>
                <p className="text-sm text-slate-500 italic">"How can I pay my property tax online?"</p>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-sm text-blue-800 font-medium mb-1">AI Response:</p>
                <p className="text-xs text-blue-700">"You can pay your property tax on the municipal portal at civicnet.gov.in/tax. Would you like the direct link sent via SMS?"</p>
              </div>
              <p className="text-xs text-slate-400 mt-3 text-center">342 minor queries resolved automatically today.</p>
            </div>
          </div>

        </div>
      </div>
    );
  };

  const ChallengesView = () => (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Societal Challenges Marketplace</h2>
          <p className="text-slate-500">Universities and Industries collaborating on complex civic issues.</p>
        </div>
        {role === 'admin' && (
          <button className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg shadow-sm">
            + Post New Challenge
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {challenges.map(chl => (
          <div key={chl.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-md border uppercase tracking-wider ${
                  chl.status === 'Open' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {chl.status}
                </span>
                <span className="text-sm font-medium text-slate-400">{chl.datePosted}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{chl.title}</h3>
              <p className="text-slate-600 text-sm mb-4 line-clamp-2">{chl.desc}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center text-sm text-slate-500">
                  <MapPin className="h-4 w-4 mr-2 text-slate-400" /> <strong>Location:</strong> <span className="ml-1">{chl.location}</span>
                </div>
                <div className="flex items-center text-sm text-slate-500">
                  <Activity className="h-4 w-4 mr-2 text-slate-400" /> <strong>Impact:</strong> <span className="ml-1">{chl.impact}</span>
                </div>
              </div>

              {/* AI Blueprint Section */}
              {blueprints[chl.id] ? (
                <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center mb-2">
                    <Sparkles className="h-4 w-4 text-indigo-600 mr-2" />
                    <h4 className="font-bold text-indigo-900 text-sm">AI Solution Blueprint</h4>
                  </div>
                  <p className="text-xs text-indigo-800 whitespace-pre-wrap leading-relaxed">{blueprints[chl.id]}</p>
                </div>
              ) : null}
            </div>
            
            {/* Footer correctly formed below */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              {chl.university ? (
                <div className="flex items-center text-sm w-full sm:w-auto">
                  <div className="h-8 w-8 rounded-full bg-emerald-200 text-emerald-700 flex items-center justify-center font-bold mr-2 shrink-0">
                    <Users className="h-4 w-4" />
                  </div>
                  <span className="text-slate-700 truncate"><span className="text-slate-500">Adopted by:</span> <strong>{chl.university}</strong></span>
                </div>
              ) : (
                <span className="text-sm font-medium text-slate-500 w-full sm:w-auto">No university assigned yet.</span>
              )}
              
              <div className="flex gap-2 w-full sm:w-auto">
                 {role === 'university' && !chl.university && !blueprints[chl.id] && (
                   <button 
                     onClick={() => generateBlueprint(chl)}
                     disabled={generatingFor === chl.id}
                     className="flex-1 sm:flex-none px-4 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                   >
                     {generatingFor === chl.id ? <Cpu className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                     AI Blueprint
                   </button>
                 )}
                <button className={`flex-1 sm:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  chl.status === 'Open' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}>
                  {chl.status === 'Open' ? 'Submit Proposal' : 'View Details'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      
      <main className="pb-12">
        {view === 'landing' && <LandingView />}
        {view === 'login' && <LoginView />}
        {view === 'new_complaint' && <NewComplaintView />}
        {view === 'tracking' && <TrackingView />}
        {view === 'admin_dashboard' && <AdminDashboardView />}
        {view === 'challenges' && <ChallengesView />}
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
        <div className="flex items-center justify-center mb-4">
          <Bot className="h-5 w-5 text-slate-400 mr-2" /> <span className="font-semibold text-slate-600">Compli AI</span>
        </div>
        <p>Smart India Hackathon 2026 Prototype Concept.</p>
        <p className="mt-1">For demonstration purposes only.</p>
      </footer>
    </div>
  );
}
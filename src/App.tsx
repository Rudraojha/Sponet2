import { useState, useEffect } from 'react';
import { 
  Home, 
  Search, 
  User as UserIcon, 
  LayoutDashboard, 
  Video, 
  Briefcase, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Bell, 
  Settings, 
  LogOut,
  ChevronRight,
  Star,
  MapPin,
  Trophy,
  Activity,
  Upload,
  Play,
  CheckCircle2,
  MessageSquare,
  LogIn,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { 
  loginWithGoogle, 
  logout, 
  subscribeToAuth, 
  subscribeToAllAthletes, 
  subscribeToOpportunities, 
  subscribeToVideos,
  subscribeToAthlete,
  saveAthleteProfile,
  saveVideo,
  saveOpportunity,
  saveApplication,
  sendMessage,
  subscribeToChat
} from './services/firebaseService';

// --- Types ---
type Page = 'landing' | 'dashboard' | 'profile' | 'videos' | 'opportunities' | 'athletes';

// --- Components ---

const ChatModal = ({ 
  isOpen, 
  onClose, 
  user, 
  otherUser 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  user: User | null, 
  otherUser: { uid: string, name: string } | null 
}) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (isOpen && user && otherUser) {
      const unsub = subscribeToChat(user.uid, otherUser.uid, setMessages);
      return () => unsub();
    }
  }, [isOpen, user, otherUser]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || !otherUser) return;
    try {
      await sendMessage(user.uid, otherUser.uid, newMessage);
      setNewMessage('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && otherUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col h-[600px]"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                  {otherUser.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white leading-tight">{otherUser.name}</h3>
                  <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Online</span>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/50">
              {messages.map((msg, i) => {
                const isMe = msg.senderId === user?.uid;
                return (
                  <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${
                      isMe 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-tl-none'
                    }`}>
                      {msg.text}
                      <div className={`text-[10px] mt-1 opacity-60 ${isMe ? 'text-right' : 'text-left'}`}>
                        {msg.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-8 h-8 text-blue-600" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Start a conversation</h4>
                  <p className="text-xs text-slate-500">Send a message to connect with {otherUser.name}.</p>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Type a message..." 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
                <button 
                  onClick={handleSend}
                  className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const Navbar = ({ 
  currentPage, 
  setPage, 
  isDark, 
  toggleTheme,
  user,
  handleLogin,
  isLoggingIn
}: { 
  currentPage: Page, 
  setPage: (p: Page) => void, 
  isDark: boolean, 
  toggleTheme: () => void,
  user: User | null,
  handleLogin: () => void,
  isLoggingIn: boolean
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Home', id: 'landing' as Page },
    { name: 'Opportunities', id: 'opportunities' as Page },
    { name: 'Athletes', id: 'athletes' as Page },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage('landing')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Trophy className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white">Sponet</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                  currentPage === item.id ? 'text-blue-600' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.name}
              </button>
            ))}
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-2" />
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
            {user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
                <div className="text-right hidden lg:block">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[100px]">{user.displayName}</p>
                  <button onClick={logout} className="text-[10px] text-slate-500 hover:text-red-500">Logout</button>
                </div>
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                  alt="Avatar" 
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 cursor-pointer"
                  onClick={() => setPage('dashboard')}
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <>
                <button 
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className={`text-sm font-medium flex items-center gap-2 transition-colors ${
                    isLoggingIn ? 'text-slate-400 cursor-not-allowed' : 'text-slate-600 dark:text-slate-400 hover:text-blue-600'
                  }`}
                >
                  <LogIn className={`w-4 h-4 ${isLoggingIn ? 'animate-pulse' : ''}`} /> {isLoggingIn ? 'Connecting...' : 'Login'}
                </button>
                <button 
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all shadow-lg ${
                    isLoggingIn 
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20'
                  }`}
                >
                  {isLoggingIn ? 'Please wait' : 'Sign Up'}
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2">
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="p-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden glass border-b border-slate-200 dark:border-slate-800"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setPage(item.id); setIsOpen(false); }}
                  className="block w-full text-left px-3 py-3 text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
                >
                  {item.name}
                </button>
              ))}
              <div className="pt-4 flex flex-col gap-2">
                <button 
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="w-full py-3 text-center font-medium border border-slate-200 dark:border-slate-800 rounded-lg disabled:opacity-50"
                >
                  {isLoggingIn ? 'Connecting...' : 'Login'}
                </button>
                <button 
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="w-full py-3 text-center font-medium bg-blue-600 text-white rounded-lg disabled:opacity-50"
                >
                  {isLoggingIn ? 'Please wait' : 'Sign Up'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Sidebar = ({ currentPage, setPage, user }: { currentPage: Page, setPage: (p: Page) => void, user: User | null }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' as Page },
    { icon: UserIcon, label: 'My Profile', id: 'profile' as Page },
    { icon: Briefcase, label: 'Opportunities', id: 'opportunities' as Page },
    { icon: Video, label: 'Video Showcase', id: 'videos' as Page },
    { icon: Bell, label: 'Notifications', id: 'notifications' },
    { icon: Settings, label: 'Settings', id: 'settings' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 fixed left-0 top-16 bottom-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
      <div className="space-y-1 flex-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => typeof item.id === 'string' && (item.id.includes('dashboard') || item.id === 'profile' || item.id === 'opportunities' || item.id === 'videos') ? setPage(item.id as Page) : null}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              currentPage === item.id 
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' 
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </div>
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
        <button 
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

// --- Page Components ---

const LandingPage = ({ 
  setPage, 
  athletes, 
  opportunities,
  user,
  handleLogin,
  isLoggingIn
}: { 
  setPage: (p: Page) => void, 
  athletes: any[], 
  opportunities: any[],
  user: User | null,
  handleLogin: () => void,
  isLoggingIn: boolean
}) => {
  const displayAthletes = athletes.length > 0 ? athletes : [
    { name: 'Marcus Chen', sport: 'Basketball', img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=400&h=500', stats: '24 PPG' },
    { name: 'Sarah Jenkins', sport: 'Tennis', img: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=400&h=500', stats: 'Rank #12' },
    { name: 'David Alaba', sport: 'Football', img: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=400&h=500', stats: '15 Goals' },
    { name: 'Elena Rodriguez', sport: 'Swimming', img: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&q=80&w=400&h=500', stats: '3 Gold' },
    { name: 'Virat Kohli', sport: 'Cricket', img: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=400&h=500', stats: '12k Runs' },
  ];

  const displayOpps = opportunities.length > 0 ? opportunities : [
    { title: 'U19 Football Trials', academy: 'Elite Youth Academy', location: 'London, UK', sport: 'Football', date: 'Oct 15, 2026' },
    { title: 'Basketball Scholarship', academy: 'State University', location: 'California, USA', sport: 'Basketball', date: 'Nov 02, 2026' },
    { title: 'Pro Tennis Camp', academy: 'Nadal Academy', location: 'Mallorca, Spain', sport: 'Tennis', date: 'Dec 10, 2026' },
    { title: 'Swimming Nationals', academy: 'Aqua Sports Club', location: 'Sydney, Australia', sport: 'Swimming', date: 'Jan 05, 2027' },
  ];

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 -z-10">
          <img 
            src="https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&q=80&w=1920&h=1080" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-20 dark:opacity-10"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white dark:from-slate-950 dark:via-transparent dark:to-slate-950" />
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/20 blur-[120px] rounded-full" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-block px-4 py-1.5 mb-8 text-sm font-bold tracking-[0.2em] text-blue-600 uppercase bg-blue-50 dark:bg-blue-900/30 rounded-full border border-blue-100 dark:border-blue-800">
              The Professional Sports Network
            </span>
            <h1 className="text-6xl lg:text-8xl font-display font-black text-slate-900 dark:text-white mb-8 leading-[0.9] tracking-tighter">
              ELEVATE YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">ATHLETIC CAREER</span>
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-slate-600 dark:text-slate-400 mb-12 leading-relaxed">
              Sponet is the premier platform connecting elite athletes with world-class 
              coaches, scouts, and career-defining opportunities.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={() => user ? setPage('dashboard') : handleLogin()}
                disabled={isLoggingIn}
                className="w-full sm:w-auto px-10 py-5 bg-blue-600 text-white rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/40 flex items-center justify-center gap-3 group disabled:opacity-70"
              >
                {isLoggingIn ? 'Connecting...' : user ? 'Go to Dashboard' : 'Get Started Now'} 
                {!isLoggingIn && <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />}
              </button>
              <button 
                onClick={() => setPage('opportunities')}
                className="w-full sm:w-auto px-10 py-5 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-2xl font-black text-lg hover:border-blue-600 transition-all"
              >
                Explore Trials
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Athletes */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-4">Featured Athletes</h2>
              <p className="text-slate-600 dark:text-slate-400">Rising stars making waves in their respective sports.</p>
            </div>
            <button 
              onClick={() => setPage('athletes')}
              className="hidden sm:flex items-center gap-2 text-blue-600 font-semibold hover:underline"
            >
              View all <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayAthletes.map((athlete, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 card-hover"
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <img 
                    src={athlete.img || `https://picsum.photos/seed/athlete${i}/400/500`} 
                    alt={athlete.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <button className="w-full py-2 bg-white text-slate-900 rounded-lg font-bold text-sm">View Profile</button>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-slate-900 dark:text-white">{athlete.name}</h3>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-slate-500">{athlete.sport}</span>
                    <span className="text-sm font-semibold text-blue-600">{athlete.stats}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Opportunities */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-slate-900 dark:text-white mb-4">Latest Opportunities</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Find your next big break. Browse trials, scholarships, and professional contracts.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayOpps.map((opp, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-6 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-all bg-white dark:bg-slate-900 group">
                <div className="w-16 h-16 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                  <Briefcase className="w-8 h-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{opp.title}</h3>
                    <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 text-xs font-bold rounded-full uppercase tracking-wider">{opp.sport}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">{opp.academy} • {opp.location}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-sm text-slate-500">Deadline: {opp.date || 'Open'}</span>
                    <button onClick={() => setPage('opportunities')} className="text-blue-600 font-bold text-sm hover:underline">Apply Now</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Trophy className="text-white w-5 h-5" />
                </div>
                <span className="text-2xl font-display font-bold">Sponet</span>
              </div>
              <p className="text-slate-400 max-w-sm mb-8">
                The world's leading sports networking platform. Empowering athletes to reach their full potential through meaningful connections.
              </p>
              <div className="flex gap-4">
                {['Twitter', 'Instagram', 'LinkedIn', 'Facebook'].map(s => (
                  <div key={s} className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-blue-600 transition-colors cursor-pointer">
                    <span className="sr-only">{s}</span>
                    <div className="w-5 h-5 border border-slate-700 rounded-sm" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-6">Platform</h4>
              <ul className="space-y-4 text-slate-400">
                <li><button className="hover:text-white transition-colors">Opportunities</button></li>
                <li><button className="hover:text-white transition-colors">Athletes</button></li>
                <li><button className="hover:text-white transition-colors">Coaches</button></li>
                <li><button className="hover:text-white transition-colors">Scouts</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-slate-400">
                <li><button className="hover:text-white transition-colors">About Us</button></li>
                <li><button className="hover:text-white transition-colors">Careers</button></li>
                <li><button className="hover:text-white transition-colors">Privacy Policy</button></li>
                <li><button className="hover:text-white transition-colors">Contact</button></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-900 text-center text-slate-500 text-sm">
            © 2026 Sponet Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

const Dashboard = ({ 
  user, 
  profile,
  onChat,
  opportunities,
  setPage
}: { 
  user: User | null, 
  profile: any,
  onChat: (other: { uid: string, name: string }) => void,
  opportunities: any[],
  setPage: (p: Page) => void
}) => {
  if (!user) return null;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-display font-black text-slate-900 dark:text-white tracking-tight mb-2 uppercase">Command Center</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium italic">Welcome, {user.displayName}. Your athletic journey is accelerating.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => onChat({ uid: 'coach_placeholder', name: 'Coach Sarah' })}
            className="px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            <MessageSquare className="w-4 h-4 text-blue-600" /> Chat with Coach
          </button>
          <button className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-600/20">Share Profile</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Profile Strength', value: profile ? '100%' : '35%', icon: Trophy, color: 'blue', trend: '+5%' },
          { label: 'Network Reach', value: '2.4k', icon: Activity, color: 'emerald', trend: '+18%' },
          { label: 'Scout Views', value: '142', icon: Search, color: 'purple', trend: '+12%' },
          { label: 'Active Apps', value: '8', icon: Briefcase, color: 'amber', trend: '0%' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-500/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-150`} />
            <div className="flex justify-between items-start mb-6">
              <div className={`p-3 rounded-2xl bg-${stat.color}-50 dark:bg-${stat.color}-900/20`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${stat.trend.startsWith('+') ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'text-slate-400 bg-slate-50 dark:bg-slate-800'}`}>
                {stat.trend}
              </span>
            </div>
            <h3 className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</h3>
            <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* Performance Chart Placeholder */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-8">
              <h2 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Performance Analytics</h2>
              <div className="flex gap-2">
                {['7D', '1M', '1Y'].map(t => (
                  <button key={t} className={`px-3 py-1 text-[10px] font-bold rounded-lg ${t === '1M' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>{t}</button>
                ))}
              </div>
            </div>
            <div className="h-64 flex items-end justify-between gap-2">
              {[40, 70, 45, 90, 65, 80, 55, 100, 75, 85, 60, 95].map((h, i) => (
                <div key={i} className="flex-1 bg-blue-600/10 dark:bg-blue-900/20 rounded-t-lg relative group">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    className="absolute bottom-0 left-0 right-0 bg-blue-600 rounded-t-lg transition-all group-hover:bg-emerald-500"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Jan</span>
              <span>Jun</span>
              <span>Dec</span>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h2 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Intelligence Feed</h2>
              <button className="text-xs text-blue-600 font-black uppercase tracking-widest hover:underline">Refresh</button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                { title: 'Scout Engagement', desc: 'A scout from Manchester United viewed your profile.', time: '2 hours ago', icon: Search, color: 'blue' },
                { title: 'Opportunity Match', desc: 'U19 trials at London Elite Academy match your profile.', time: '5 hours ago', icon: Briefcase, color: 'emerald' },
                { title: 'Viral Moment', desc: 'Your "Dunk Highlights" video reached 500 views.', time: '1 day ago', icon: Video, color: 'purple' },
              ].map((item, i) => (
                <div key={i} className="p-8 flex gap-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                  <div className={`w-12 h-12 rounded-2xl bg-${item.color}-50 dark:bg-${item.color}-900/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                    <item.icon className={`w-6 h-6 text-${item.color}-600`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-black text-slate-900 dark:text-white uppercase text-sm tracking-tight">{item.title}</h4>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{item.time}</span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {/* Profile Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-r from-blue-600 to-emerald-500 opacity-10" />
            <div className="relative w-32 h-32 mx-auto mb-6 mt-4">
              <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                alt={user.displayName || "User"} 
                className="w-full h-full rounded-3xl object-cover border-4 border-white dark:border-slate-900 shadow-xl"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 border-4 border-white dark:border-slate-900 rounded-2xl flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
            </div>
            <h3 className="font-black text-2xl text-slate-900 dark:text-white tracking-tight uppercase">{user.displayName}</h3>
            <p className="text-blue-600 font-bold text-sm mb-8 italic">{profile?.sport || 'Elite Athlete'} • {profile?.position || 'Prospect'}</p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Followers</p>
                <p className="font-black text-xl text-slate-900 dark:text-white">1.2k</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Reach</p>
                <p className="font-black text-xl text-slate-900 dark:text-white">482</p>
              </div>
            </div>
            
            <button className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-600 dark:hover:bg-blue-600 dark:hover:text-white transition-all shadow-xl">
              Edit Profile
            </button>
          </div>

          {/* Tips/Insights */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl p-8 text-white shadow-2xl shadow-blue-600/30 relative overflow-hidden">
            <Trophy className="absolute -bottom-6 -right-6 w-32 h-32 text-white/10 rotate-12" />
            <h4 className="font-black text-lg uppercase tracking-tight mb-4">Pro Insight</h4>
            <p className="text-blue-100 text-sm leading-relaxed mb-6">"Scouts are looking for consistency. Update your stats weekly to stay at the top of their discovery feed."</p>
            <button className="px-6 py-2 bg-white/20 backdrop-blur-md rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/30 transition-all">Learn More</button>
          </div>

          {/* Recommended Opportunities */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Recommended</h2>
              <button onClick={() => setPage('opportunities')} className="text-xs text-blue-600 font-black uppercase tracking-widest hover:underline">View All</button>
            </div>
            <div className="space-y-4">
              {opportunities.slice(0, 3).map((opp, i) => (
                <div key={opp.id || i} className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-blue-500/50 transition-all group flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                      <Briefcase className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-blue-600 transition-colors">{opp.title}</h4>
                      <p className="text-xs text-slate-500">{opp.academy}</p>
                    </div>
                  </div>
                  <button onClick={() => setPage('opportunities')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AthletesPage = ({ athletes, onChat }: { athletes: any[], onChat: (other: { uid: string, name: string }) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('All Sports');

  const filteredAthletes = athletes.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSport = selectedSport === 'All Sports' || a.sport === selectedSport;
    return matchesSearch && matchesSport;
  });

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-display font-black text-slate-900 dark:text-white tracking-tight mb-2 uppercase">Elite Athletes</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium italic">Discover and connect with rising stars across all disciplines.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search athletes..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select 
            value={selectedSport}
            onChange={(e) => setSelectedSport(e.target.value)}
            className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>All Sports</option>
            <option>Football</option>
            <option>Basketball</option>
            <option>Tennis</option>
            <option>Swimming</option>
            <option>Cricket</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredAthletes.map((athlete, i) => (
          <motion.div 
            key={athlete.id || i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden group card-hover flex flex-col"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <img 
                src={athlete.img || `https://picsum.photos/seed/ath${i}/400/500`} 
                alt={athlete.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                <button 
                  onClick={() => onChat({ uid: athlete.uid || athlete.id || 'athlete_placeholder', name: athlete.name })}
                  className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold text-sm shadow-xl flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-blue-600" /> Message Athlete
                </button>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">{athlete.name}</h3>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">{athlete.sport}</span>
                <span className="text-sm font-bold text-blue-600">{athlete.stats || 'Pro Prospect'}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredAthletes.length === 0 && (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserIcon className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No athletes found</h3>
          <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
};

const ProfilePage = ({ 
  user, 
  profile,
  onChat
}: { 
  user: User | null, 
  profile: any,
  onChat: (other: { uid: string, name: string }) => void
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sport: 'Basketball',
    position: 'Point Guard',
    location: 'Los Angeles, CA',
    age: 19,
    bio: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || user?.displayName || '',
        sport: profile.sport || 'Basketball',
        position: profile.position || 'Point Guard',
        location: profile.location || 'Los Angeles, CA',
        age: profile.age || 19,
        bio: profile.bio || ''
      });
    } else if (user) {
      setFormData(prev => ({ ...prev, name: user.displayName || '' }));
    }
  }, [profile, user]);

  const handleSave = async () => {
    if (!user) return;
    try {
      await saveAthleteProfile(user.uid, formData);
      setIsEditing(false);
    } catch (error) {
      console.error(error);
    }
  };

  if (!user) return null;

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      {/* Header / Cover */}
      <div className="relative h-64 sm:h-80 rounded-[2.5rem] overflow-hidden mb-24 shadow-2xl group">
        <img 
          src={profile?.coverUrl || "https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&q=80&w=1200&h=400"} 
          alt="Cover" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        
        <div className="absolute -bottom-16 left-10 flex flex-col sm:flex-row items-end gap-8">
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-[2rem] border-8 border-white dark:border-slate-950 overflow-hidden shadow-2xl bg-white relative group/avatar">
            <img 
              src={user.photoURL || "https://ui-avatars.com/api/?name=User"} 
              alt={user.displayName || "User"} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover/avatar:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
              <Upload className="text-white w-8 h-8" />
            </div>
          </div>
          <div className="mb-6">
            <h1 className="text-4xl sm:text-5xl font-display font-black text-slate-900 dark:text-white flex items-center gap-3 tracking-tighter uppercase">
              {formData.name} <CheckCircle2 className="w-8 h-8 text-blue-500 fill-blue-500/10" />
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-slate-500 dark:text-slate-400 mt-2 font-bold uppercase tracking-widest text-xs">
              <span className="flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg"><Trophy className="w-4 h-4" /> {formData.sport} • {formData.position}</span>
              <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {formData.location}</span>
              <span className="text-emerald-500">Age: {formData.age}</span>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-10 hidden sm:flex gap-4">
          {isEditing ? (
            <button onClick={handleSave} className="px-8 py-3 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/30">Save Profile</button>
          ) : (
            <div className="flex gap-4">
              <button 
                onClick={() => onChat({ uid: 'coach_placeholder', name: 'Coach Sarah' })}
                className="px-8 py-3 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/20 transition-all flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> Chat
              </button>
              <button onClick={() => setIsEditing(true)} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30">Edit Profile</button>
            </div>
          )}
          <button className="px-6 py-3 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/20 transition-all">Share</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-10 space-y-8 shadow-xl"
            >
              <h2 className="text-2xl font-display font-black text-slate-900 dark:text-white uppercase tracking-tight">Profile Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Full Name</label>
                  <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Sport</label>
                  <input value={formData.sport} onChange={e => setFormData({...formData, sport: e.target.value})} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Position</label>
                  <input value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Location</label>
                  <input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Athlete Bio</label>
                <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl h-32 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none" />
              </div>
            </motion.div>
          )}

          {/* Stats */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-6">Career Statistics</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                { label: 'Matches', value: '142' },
                { label: 'Avg PPG', value: '24.5' },
                { label: 'Assists', value: '8.2' },
                { label: 'Rebounds', value: '5.1' },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="text-3xl font-bold text-blue-600 mb-1">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Highlights */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Video Highlights</h2>
              <button className="text-blue-600 font-semibold text-sm">View all</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2].map(i => (
                <div key={i} className="group relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer">
                  <img src={`https://picsum.photos/seed/video${i}/600/400`} alt="Highlight" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-xl">
                      <Play className="w-6 h-6 text-blue-600 fill-blue-600" />
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white font-bold text-sm truncate">Season 2025 Highlights - Best Dunks</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-4">About Me</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Highly motivated point guard with a strong basketball IQ and exceptional court vision. 
              Currently playing for LA Elite Academy. Looking for D1 scholarship opportunities and professional trials. 
              I pride myself on my work ethic and leadership both on and off the court.
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {/* Skills */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-6">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {['Ball Handling', '3-Point Shooting', 'Defense', 'Leadership', 'Speed', 'Agility', 'Teamwork'].map(skill => (
                <span key={skill} className="px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm font-medium border border-slate-100 dark:border-slate-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-6">Achievements</h2>
            <div className="space-y-6">
              {[
                { title: 'MVP 2025', org: 'State Championship' },
                { title: 'All-Star First Team', org: 'Regional League' },
                { title: 'Top Scorer', org: 'Summer Invitational' },
              ].map((ach, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center shrink-0">
                    <Star className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ach.title}</h4>
                    <p className="text-xs text-slate-500">{ach.org}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const VideoShowcase = ({ user, videos }: { user: User | null, videos: any[] }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [newVideo, setNewVideo] = useState({ title: '', url: '', thumbnailUrl: '' });

  const handleUpload = async () => {
    if (!user || !newVideo.title || !newVideo.url) return;
    try {
      await saveVideo(user.uid, {
        title: newVideo.title,
        videoUrl: newVideo.url,
        thumbnailUrl: newVideo.thumbnailUrl || `https://picsum.photos/seed/${Math.random()}/800/450`
      });
      setIsUploading(false);
      setNewVideo({ title: '', url: '', thumbnailUrl: '' });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Video Showcase</h1>
          <p className="text-slate-600 dark:text-slate-400">Manage and showcase your best sports moments.</p>
        </div>
        <button 
          onClick={() => setIsUploading(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
        >
          <Upload className="w-5 h-5" /> Upload Video
        </button>
      </div>

      <AnimatePresence>
        {isUploading && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setIsUploading(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">Upload New Highlight</h3>
                <button onClick={() => setIsUploading(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Video Title</label>
                  <input 
                    placeholder="e.g. Season 2025 Dunk Highlights" 
                    value={newVideo.title} 
                    onChange={e => setNewVideo({...newVideo, title: e.target.value})}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Video URL</label>
                  <input 
                    placeholder="YouTube, Vimeo, or direct link" 
                    value={newVideo.url} 
                    onChange={e => setNewVideo({...newVideo, url: e.target.value})}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Thumbnail URL (Optional)</label>
                  <input 
                    placeholder="Image URL for the video cover" 
                    value={newVideo.thumbnailUrl} 
                    onChange={e => setNewVideo({...newVideo, thumbnailUrl: e.target.value})}
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  />
                </div>
                {newVideo.thumbnailUrl && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Preview</label>
                    <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                      <img 
                        src={newVideo.thumbnailUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                        onError={(e) => (e.currentTarget.src = 'https://picsum.photos/seed/error/800/450')}
                      />
                    </div>
                  </div>
                )}
                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={handleUpload} 
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                  >
                    Upload Highlight
                  </button>
                  <button 
                    onClick={() => setIsUploading(false)} 
                    className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video, i) => (
            <div key={video.id || i} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden group card-hover">
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={video.thumbnailUrl || `https://picsum.photos/seed/vid${i}/800/450`} 
                  alt="Video" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xl scale-90 group-hover:scale-100 transition-transform">
                    <Play className="w-6 h-6 text-blue-600 fill-blue-600" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-slate-900 dark:text-white mb-1 truncate">{video.title}</h3>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{video.views || 0} views</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No videos yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Start showcasing your talent by uploading your first highlight video.</p>
          <button 
            onClick={() => setIsUploading(true)}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
          >
            Upload Now
          </button>
        </div>
      )}
    </div>
  );
};

const OpportunitiesPage = ({ 
  opportunities, 
  user,
  onChat
}: { 
  opportunities: any[], 
  user: User | null,
  onChat: (other: { uid: string, name: string }) => void
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newOpp, setNewOpp] = useState({ 
    title: '', 
    academy: '', 
    location: '', 
    sport: 'Basketball', 
    type: 'Trial',
    description: '',
    deadline: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSport, setSelectedSport] = useState('All Sports');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [viewFilter, setViewFilter] = useState<'all' | 'applied' | 'saved'>('all');

  const isAdmin = user?.email === 'jaganojha1206@gmail.com';

  const handleAddOpp = async () => {
    if (!newOpp.title || !newOpp.academy) return;
    try {
      await saveOpportunity(newOpp);
      setIsAdding(false);
      setNewOpp({ 
        title: '', 
        academy: '', 
        location: '', 
        sport: 'Basketball', 
        type: 'Trial',
        description: '',
        deadline: ''
      });
    } catch (error) {
      console.error(error);
    }
  };

  const toggleType = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleApply = async (id: string) => {
    if (!user) return;
    try {
      if (!appliedIds.includes(id)) {
        await saveApplication(user.uid, id);
        setAppliedIds([...appliedIds, id]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = (id: string) => {
    setSavedIds(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch = opp.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         opp.academy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSport = selectedSport === 'All Sports' || opp.sport === selectedSport;
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(opp.type + 's') || selectedTypes.includes(opp.type);
    
    let matchesView = true;
    if (viewFilter === 'applied') matchesView = appliedIds.includes(opp.id);
    if (viewFilter === 'saved') matchesView = savedIds.includes(opp.id);
    
    return matchesSearch && matchesSport && matchesType && matchesView;
  });

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Sports Opportunities</h1>
          <p className="text-slate-600 dark:text-slate-400">Discover trials, scholarships, and professional contracts worldwide.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search opportunities..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          {isAdmin && (
            <button 
              onClick={() => setIsAdding(true)}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 whitespace-nowrap"
            >
              Add New
            </button>
          )}
        </div>
      </div>

      {isAdding && (
        <div className="mb-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-xl">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" /> Post New Opportunity
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Title</label>
              <input placeholder="e.g. U19 Football Trials" value={newOpp.title} onChange={e => setNewOpp({...newOpp, title: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Academy/Organization</label>
              <input placeholder="e.g. Elite Youth Academy" value={newOpp.academy} onChange={e => setNewOpp({...newOpp, academy: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Location</label>
              <input placeholder="e.g. London, UK" value={newOpp.location} onChange={e => setNewOpp({...newOpp, location: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Sport</label>
              <select value={newOpp.sport} onChange={e => setNewOpp({...newOpp, sport: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500">
                <option>Basketball</option>
                <option>Football</option>
                <option>Tennis</option>
                <option>Swimming</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Type</label>
              <select value={newOpp.type} onChange={e => setNewOpp({...newOpp, type: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500">
                <option>Trial</option>
                <option>Scholarship</option>
                <option>Pro Contract</option>
                <option>Camp</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Deadline</label>
              <input type="date" value={newOpp.deadline} onChange={e => setNewOpp({...newOpp, deadline: e.target.value})} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Description</label>
            <textarea 
              placeholder="Provide details about the opportunity, requirements, etc." 
              value={newOpp.description} 
              onChange={e => setNewOpp({...newOpp, description: e.target.value})} 
              rows={3}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleAddOpp} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">Post Opportunity</button>
            <button onClick={() => setIsAdding(false)} className="px-8 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">Cancel</button>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters */}
        <div className="lg:w-64 shrink-0 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 sticky top-24">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white">Filters</h3>
              {(selectedSport !== 'All Sports' || selectedTypes.length > 0 || viewFilter !== 'all') && (
                <button 
                  onClick={() => { setSelectedSport('All Sports'); setSelectedTypes([]); setViewFilter('all'); }}
                  className="text-xs text-blue-600 font-bold hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">View</label>
                <div className="flex flex-col gap-1">
                  {[
                    { id: 'all', name: 'All Opportunities' },
                    { id: 'applied', name: 'My Applications' },
                    { id: 'saved', name: 'Saved' }
                  ].map(v => (
                    <button
                      key={v.id}
                      onClick={() => setViewFilter(v.id as any)}
                      className={`text-left px-3 py-2 rounded-lg text-sm transition-all ${
                        viewFilter === v.id 
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 font-bold' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Sport</label>
                <select 
                  value={selectedSport}
                  onChange={(e) => setSelectedSport(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>All Sports</option>
                  <option>Basketball</option>
                  <option>Football</option>
                  <option>Tennis</option>
                  <option>Swimming</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Type</label>
                <div className="space-y-2">
                  {['Trials', 'Scholarships', 'Pro Contracts', 'Camps'].map(t => (
                    <label key={t} className="flex items-center gap-2 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={selectedTypes.includes(t)}
                        onChange={() => toggleType(t)}
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" 
                      />
                      <span className={`text-sm transition-colors ${selectedTypes.includes(t) ? 'text-blue-600 font-bold' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                        {t}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-4">
          {filteredOpportunities.map((opp, i) => {
            const isApplied = appliedIds.includes(opp.id);
            const isSaved = savedIds.includes(opp.id);
            
            return (
              <div key={opp.id || i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 hover:border-blue-500/50 transition-all group relative overflow-hidden">
                {isApplied && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                )}
                <div className="flex gap-4">
                  <div className="w-14 h-14 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                    <Briefcase className="w-7 h-7 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{opp.title}</h3>
                      <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 text-[10px] font-bold rounded uppercase tracking-wider">{opp.type}</span>
                      {isApplied && (
                        <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 text-[10px] font-bold rounded uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Applied
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{opp.academy} • {opp.location}</p>
                    {opp.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-500 mb-3 line-clamp-2 max-w-2xl">{opp.description}</p>
                    )}
                    <div className="flex items-center gap-4 flex-wrap">
                      <span className="text-xs text-slate-500 flex items-center gap-1"><Trophy className="w-3 h-3" /> {opp.sport}</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {opp.location}</span>
                      {opp.deadline && (
                        <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                          <Bell className="w-3 h-3" /> Deadline: {new Date(opp.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button 
                    onClick={() => onChat({ uid: opp.academyId || 'academy_placeholder', name: opp.academy })}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleSave(opp.id)}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isSaved 
                        ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800' 
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-blue-600 hover:border-blue-200'
                    }`}
                  >
                    <Star className={`w-5 h-5 ${isSaved ? 'fill-blue-600' : ''}`} />
                  </button>
                  <button 
                    onClick={() => handleApply(opp.id)}
                    disabled={isApplied}
                    className={`flex-1 sm:flex-none px-8 py-2.5 rounded-xl font-bold transition-all ${
                      isApplied 
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 cursor-default' 
                        : 'bg-slate-900 dark:bg-white dark:text-slate-900 text-white hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white shadow-lg hover:shadow-blue-500/20'
                    }`}
                  >
                    {isApplied ? 'Application Sent' : 'Apply Now'}
                  </button>
                </div>
              </div>
            );
          })}
          {filteredOpportunities.length === 0 && (
            <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No matches found</h3>
              <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or filters to find what you're looking for.</p>
              <button 
                onClick={() => { setSearchTerm(''); setSelectedSport('All Sports'); setSelectedTypes([]); }}
                className="mt-6 text-blue-600 font-bold hover:underline"
              >
                Reset all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [page, setPage] = useState<Page>('landing');
  const [isDark, setIsDark] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [athletes, setAthletes] = useState<any[]>([]);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [athleteProfile, setAthleteProfile] = useState<any>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [chatTarget, setChatTarget] = useState<{ uid: string, name: string } | null>(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const unsubAuth = subscribeToAuth((u) => {
      setUser(u);
      if (!u && page !== 'landing') {
        setPage('landing');
      }
    });

    const unsubAthletes = subscribeToAllAthletes(setAthletes);
    const unsubOpps = subscribeToOpportunities(setOpportunities);
    const unsubVideos = subscribeToVideos(setVideos);

    return () => {
      unsubAuth();
      unsubAthletes();
      unsubOpps();
      unsubVideos();
    };
  }, []);

  useEffect(() => {
    if (user) {
      const unsubProfile = subscribeToAthlete(user.uid, setAthleteProfile);
      return () => unsubProfile();
    } else {
      setAthleteProfile(null);
    }
  }, [user]);

  const handleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
      setPage('dashboard');
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request') {
        console.warn("Login popup request was cancelled by a newer request.");
      } else if (error.code === 'auth/popup-closed-by-user') {
        console.warn("Login popup was closed by the user.");
      } else {
        console.error("Login Error:", error);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'landing': return (
        <LandingPage 
          setPage={setPage} 
          athletes={athletes} 
          opportunities={opportunities} 
          user={user}
          handleLogin={handleLogin}
          isLoggingIn={isLoggingIn}
        />
      );
      case 'dashboard': return <Dashboard user={user} profile={athleteProfile} onChat={setChatTarget} opportunities={opportunities} setPage={setPage} />;
      case 'athletes': return <AthletesPage athletes={athletes} onChat={setChatTarget} />;
      case 'profile': return <ProfilePage user={user} profile={athleteProfile} onChat={setChatTarget} />;
      case 'videos': return <VideoShowcase user={user} videos={videos} />;
      case 'opportunities': return <OpportunitiesPage opportunities={opportunities} user={user} onChat={setChatTarget} />;
      default: return (
        <LandingPage 
          setPage={setPage} 
          athletes={athletes} 
          opportunities={opportunities} 
          user={user}
          handleLogin={handleLogin}
          isLoggingIn={isLoggingIn}
        />
      );
    }
  };

  const isDashboardView = page !== 'landing';

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar 
        currentPage={page} 
        setPage={setPage} 
        isDark={isDark} 
        toggleTheme={() => setIsDark(!isDark)} 
        user={user} 
        handleLogin={handleLogin}
        isLoggingIn={isLoggingIn}
      />
      
      <main className={`${isDashboardView ? 'lg:pl-64 pt-16' : ''} transition-all duration-300`}>
        {isDashboardView && <Sidebar currentPage={page} setPage={setPage} user={user} />}
        
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <ChatModal 
        isOpen={!!chatTarget} 
        onClose={() => setChatTarget(null)} 
        user={user} 
        otherUser={chatTarget} 
      />
    </div>
  );
}

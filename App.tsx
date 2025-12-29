
import React, { useState, useMemo, useEffect } from 'react';
import { XRApp, Platform, AppType, XRMode, AppStatus, User, UserRole, ViewState, Language } from './types';
import { XR_APPS } from './data';
import { getAppInsight } from './geminiService';

const UI_STRINGS = {
  en: {
    navHome: 'Home',
    navSubmit: 'Submit App',
    navAdmin: 'Dashboard',
    navLogin: 'Sign In',
    navLogout: 'Logout',
    heroTitle: 'XR Nexus',
    heroSub: 'The Ultimate Immersive App Directory',
    search: 'Search apps...',
    filterPlatform: 'All Platforms',
    statusPending: 'Pending Review',
    statusApproved: 'Live',
    actions: 'Actions',
    approve: 'Approve',
    delete: 'Delete',
    loginTitle: 'Admin & User Access',
    username: 'Username',
    password: 'Password',
    loginBtn: 'Enter Nexus',
    submitTitle: 'Submit New Experience',
    appNameEn: 'App Name (EN)',
    appNameZh: 'App Name (CN)',
    devName: 'Developer',
    descEn: 'Description (EN)',
    descZh: 'Description (CN)',
    submitBtn: 'Send for Review',
    statsApps: 'Total Apps',
    statsPending: 'Awaiting Review',
    statsUsers: 'Active Users'
  },
  zh: {
    navHome: '首页',
    navSubmit: '提交应用',
    navAdmin: '管理后台',
    navLogin: '登录',
    navLogout: '退出',
    heroTitle: 'XR Nexus',
    heroSub: '终极沉浸式应用目录',
    search: '搜索应用...',
    filterPlatform: '所有平台',
    statusPending: '待审核',
    statusApproved: '已发布',
    actions: '操作',
    approve: '通过',
    delete: '删除',
    loginTitle: '成员登录',
    username: '用户名',
    password: '密码',
    loginBtn: '进入 Nexus',
    submitTitle: '提交新 XR 体验',
    appNameEn: '应用名称 (英文)',
    appNameZh: '应用名称 (中文)',
    devName: '开发者/工作室',
    descEn: '简介 (英文)',
    descZh: '简介 (中文)',
    submitBtn: '提交审核',
    statsApps: '总应用数',
    statsPending: '待处理提交',
    statsUsers: '活跃用户'
  }
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  const [view, setView] = useState<ViewState>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Initialize with static data
  const [apps, setApps] = useState<XRApp[]>(() => 
    XR_APPS.map(app => ({ ...app, status: AppStatus.Approved }))
  );
  
  const [users] = useState<User[]>([
    { id: '1', username: 'admin', role: UserRole.Admin, email: 'admin@xrnexus.com' },
    { id: '2', username: 'user', role: UserRole.User, email: 'creator@xrnexus.com' }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<XRApp | null>(null);
  const t = UI_STRINGS[lang];

  // Logic: Filter apps based on status and search
  const displayApps = useMemo(() => {
    return apps.filter(app => {
      const isApproved = app.status === AppStatus.Approved;
      const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           app.nameZh.toLowerCase().includes(searchQuery.toLowerCase());
      return isApproved && matchesSearch;
    });
  }, [apps, searchQuery]);

  const pendingApps = useMemo(() => apps.filter(a => a.status === AppStatus.Pending), [apps]);

  // Auth Handlers
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const user = users.find(u => u.username === formData.get('username'));
    if (user) {
      setCurrentUser(user);
      setView('home');
    } else {
      alert('Invalid credentials. Try admin/admin');
    }
  };

  const handleAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newApp: XRApp = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.get('nameEn') as string,
      nameZh: formData.get('nameZh') as string,
      developer: formData.get('dev') as string,
      platforms: [Platform.Quest], // Simplified for demo
      modes: [XRMode.VR],
      type: AppType.Game,
      description: formData.get('descEn') as string,
      descriptionZh: formData.get('descZh') as string,
      rating: 0,
      image: `https://picsum.photos/seed/${Math.random()}/800/450`,
      releaseDate: new Date().toISOString().split('T')[0],
      status: AppStatus.Pending
    };
    setApps([...apps, newApp]);
    setView('home');
    alert(lang === 'zh' ? '提交成功，请等待审核' : 'Submission successful, awaiting review');
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200">
      {/* Navigation */}
      <nav className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg neon-glow">
            <span className="font-bold text-white text-xl">X</span>
          </div>
          <h1 className="text-xl font-bold font-heading hidden md:block">XR <span className="text-purple-500">NEXUS</span></h1>
        </div>

        <div className="flex items-center gap-6">
          <button onClick={() => setView('home')} className={`text-sm font-medium hover:text-purple-400 ${view === 'home' ? 'text-purple-400' : ''}`}>{t.navHome}</button>
          
          <button onClick={() => currentUser ? setView('submit') : setView('login')} className={`text-sm font-medium hover:text-purple-400 ${view === 'submit' ? 'text-purple-400' : ''}`}>{t.navSubmit}</button>

          {currentUser?.role === UserRole.Admin && (
            <button onClick={() => setView('admin')} className={`text-sm font-medium hover:text-purple-400 ${view === 'admin' ? 'text-purple-400' : ''}`}>{t.navAdmin}</button>
          )}

          <div className="h-4 w-px bg-white/20 mx-2"></div>

          <button onClick={() => setLang(lang === 'en' ? 'zh' : 'en')} className="text-xs font-bold text-slate-500 hover:text-white uppercase tracking-tighter">
            {lang === 'en' ? '中文' : 'EN'}
          </button>

          {currentUser ? (
            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500 hidden sm:block italic">@{currentUser.username}</span>
              <button onClick={() => setCurrentUser(null)} className="text-sm text-red-400 hover:underline">{t.navLogout}</button>
            </div>
          ) : (
            <button onClick={() => setView('login')} className="bg-white text-black px-5 py-2 rounded-full text-xs font-bold hover:bg-slate-200 transition-all">{t.navLogin}</button>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        
        {/* HOME VIEW */}
        {view === 'home' && (
          <div className="space-y-12">
            <section className="text-center py-10">
              <h2 className="text-6xl font-bold font-heading mb-4 tracking-tighter">{t.heroTitle}</h2>
              <p className="text-slate-400 text-lg">{t.heroSub}</p>
              <div className="mt-10 max-w-xl mx-auto relative group">
                <input 
                  type="text" 
                  placeholder={t.search} 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-purple-500/50 transition-all pl-14"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <svg className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {displayApps.map(app => (
                <div key={app.id} className="glass rounded-[2rem] overflow-hidden hover:-translate-y-2 transition-all cursor-pointer group border border-white/5 hover:border-purple-500/30" onClick={() => setSelectedApp(app)}>
                  <div className="h-48 relative overflow-hidden">
                    <img src={app.image} alt={app.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold border border-white/10">★ {app.rating}</div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-lg mb-1">{lang === 'zh' ? app.nameZh : app.name}</h3>
                    <p className="text-xs text-slate-500 mb-4">{app.developer}</p>
                    <div className="flex flex-wrap gap-2">
                      {app.platforms.slice(0, 2).map(p => <span key={p} className="text-[9px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded uppercase font-bold">{p}</span>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LOGIN VIEW */}
        {view === 'login' && (
          <div className="max-w-md mx-auto mt-20 p-10 glass rounded-[2.5rem] border border-white/10 shadow-2xl">
            <h2 className="text-3xl font-bold font-heading mb-8 text-center">{t.loginTitle}</h2>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.username}</label>
                <input name="username" type="text" defaultValue="admin" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500/50" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t.password}</label>
                <input name="password" type="password" defaultValue="admin" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500/50" />
              </div>
              <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 py-4 rounded-xl font-bold transition-all shadow-lg shadow-purple-600/20">{t.loginBtn}</button>
            </form>
            <p className="mt-8 text-[10px] text-center text-slate-600 uppercase tracking-widest leading-loose">
              Demo Access: admin/admin or user/user
            </p>
          </div>
        )}

        {/* SUBMIT VIEW */}
        {view === 'submit' && (
          <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom duration-500">
            <h2 className="text-4xl font-bold font-heading mb-10">{t.submitTitle}</h2>
            <form onSubmit={handleAppSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{t.appNameEn}</label>
                <input name="nameEn" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{t.appNameZh}</label>
                <input name="nameZh" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500" />
              </div>
              <div className="col-span-full space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{t.devName}</label>
                <input name="dev" required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500" />
              </div>
              <div className="col-span-full space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{t.descEn}</label>
                <textarea name="descEn" rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500" />
              </div>
              <div className="col-span-full space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">{t.descZh}</label>
                <textarea name="descZh" rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-purple-500" />
              </div>
              <div className="col-span-full pt-4">
                <button type="submit" className="w-full bg-indigo-600 py-4 rounded-xl font-bold hover:bg-indigo-500 transition-all">{t.submitBtn}</button>
              </div>
            </form>
          </div>
        )}

        {/* ADMIN VIEW */}
        {view === 'admin' && currentUser?.role === UserRole.Admin && (
          <div className="space-y-12">
            <h2 className="text-5xl font-bold font-heading mb-10">{t.navAdmin}</h2>
            
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: t.statsApps, val: apps.length, color: 'text-purple-400' },
                { label: t.statsPending, val: pendingApps.length, color: 'text-yellow-400' },
                { label: t.statsUsers, val: users.length, color: 'text-blue-400' }
              ].map(s => (
                <div key={s.label} className="glass p-8 rounded-3xl border border-white/5">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{s.label}</div>
                  <div className={`text-4xl font-bold ${s.color}`}>{s.val}</div>
                </div>
              ))}
            </div>

            {/* Submissions Table */}
            <div className="glass rounded-[2rem] overflow-hidden border border-white/10">
              <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-center">
                <h3 className="font-bold text-xl">{lang === 'zh' ? '待处理提交' : 'Submissions Queue'}</h3>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{pendingApps.length} ITEMS</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-[10px] text-slate-500 uppercase tracking-widest border-b border-white/10">
                    <tr>
                      <th className="px-8 py-5">Application</th>
                      <th className="px-8 py-5">Platform</th>
                      <th className="px-8 py-5">Status</th>
                      <th className="px-8 py-5 text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {apps.map(app => (
                      <tr key={app.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <img src={app.image} className="w-12 h-12 rounded-lg object-cover" />
                            <div>
                              <div className="font-bold">{lang === 'zh' ? app.nameZh : app.name}</div>
                              <div className="text-[10px] text-slate-500 italic">{app.developer}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs font-medium text-slate-400">{app.platforms.join(', ')}</span>
                        </td>
                        <td className="px-8 py-6">
                           <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${app.status === AppStatus.Approved ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                             {app.status}
                           </span>
                        </td>
                        <td className="px-8 py-6 text-right space-x-4 opacity-0 group-hover:opacity-100 transition-all">
                          {app.status === AppStatus.Pending && (
                            <button onClick={() => setApps(apps.map(a => a.id === app.id ? { ...a, status: AppStatus.Approved } : a))} className="text-green-500 hover:underline font-bold text-xs">{t.approve}</button>
                          )}
                          <button onClick={() => setApps(apps.filter(a => a.id !== app.id))} className="text-red-500 hover:underline font-bold text-xs">{t.delete}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* App Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl" onClick={() => setSelectedApp(null)}>
           <div className="glass max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-[2.5rem] border border-white/20 shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="relative h-72">
                 <img src={selectedApp.image} className="w-full h-full object-cover" />
                 <button onClick={() => setSelectedApp(null)} className="absolute top-6 right-6 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              <div className="p-10 space-y-8">
                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-8">
                    <div>
                      <h2 className="text-5xl font-bold font-heading mb-2 tracking-tighter">{lang === 'zh' ? selectedApp.nameZh : selectedApp.name}</h2>
                      <p className="text-purple-400 font-bold tracking-widest text-xs uppercase">{selectedApp.developer}</p>
                    </div>
                    <div className="flex gap-4">
                       <div className="px-6 py-3 bg-white/5 rounded-2xl border border-white/10 text-center min-w-[100px]">
                          <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Rating</div>
                          <div className="text-2xl font-bold tracking-tighter">★ {selectedApp.rating}</div>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    <div className="md:col-span-2 space-y-6">
                       <div className="space-y-4">
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Overview</h4>
                          <p className="text-slate-300 leading-relaxed text-lg">
                            {lang === 'zh' ? selectedApp.descriptionZh : selectedApp.description}
                          </p>
                       </div>
                       
                       {/* AI Insights placeholder */}
                       <AIInsight appName={selectedApp.name} lang={lang} />
                    </div>

                    <div className="space-y-8">
                       <div className="space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Available Platforms</h4>
                          <div className="flex flex-wrap gap-2">
                             {selectedApp.platforms.map(p => <span key={p} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-medium">{p}</span>)}
                          </div>
                       </div>
                       <div className="space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Experience Mode</h4>
                          <div className="flex gap-2">
                             {selectedApp.modes.map(m => <span key={m} className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-xl text-xs font-bold uppercase">{m}</span>)}
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// Sub-component for AI Insights
const AIInsight: React.FC<{ appName: string, lang: Language }> = ({ appName, lang }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getAppInsight(appName, lang).then(res => {
      setInsight(res);
      setLoading(false);
    });
  }, [appName, lang]);

  return (
    <div className="p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/20 relative overflow-hidden group">
       <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24"><path d="M21 16.5C21 16.88 20.79 17.21 20.47 17.38L12.57 21.82C12.41 21.94 12.21 22 12 22C11.79 22 11.59 21.94 11.43 21.82L3.53 17.38C3.21 17.21 3 16.88 3 16.5V7.5C3 7.12 3.21 6.79 3.53 6.62L11.43 2.18C11.59 2.06 11.79 2 12 2C12.21 2 12.41 2.06 12.57 2.18L20.47 6.62C20.79 6.79 21 7.12 21 7.5V16.5Z"/></svg>
       </div>
       <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
         <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
         Gemini AI Insight
       </h4>
       {loading ? (
         <div className="h-4 w-3/4 bg-white/5 animate-pulse rounded"></div>
       ) : (
         <p className="text-slate-400 text-sm leading-relaxed italic">"{insight}"</p>
       )}
    </div>
  );
};

export default App;

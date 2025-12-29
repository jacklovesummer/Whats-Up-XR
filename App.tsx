
import React, { useState, useMemo } from 'react';
import { XRApp, Platform, AppType, XRMode, FilterState, Language, User, UserRole, ViewState, AppStatus } from './types';
import { XR_APPS } from './data';

// --- Translation Dictionary ---
const UI_STRINGS = {
  en: {
    tagline: 'Ultimate Realities Directory',
    submit: 'Submit App',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    dashboard: 'Admin',
    searchPlaceholder: 'Search applications...',
    heroTitle: 'Curated',
    heroAccent: 'XR Worlds',
    heroDesc: 'Discover the best immersive experiences across all platforms.',
    adminTitle: 'Admin Dashboard',
    pendingSubmissions: 'Pending',
    approvedApps: 'Approved',
    usersList: 'Users',
    actions: 'Actions',
    approve: 'Approve',
    reject: 'Reject',
    delete: 'Delete',
    loginTitle: 'Member Login',
    username: 'Username',
    password: 'Password',
    loginBtn: 'Enter Nexus',
    submitTitle: 'Submit New XR App',
    backToHome: 'Back to Home',
    needLogin: 'Please sign in to submit an app.'
  },
  zh: {
    tagline: '终极现实应用目录',
    submit: '提交应用',
    signIn: '登录',
    signOut: '退出',
    dashboard: '管理后台',
    searchPlaceholder: '搜索应用...',
    heroTitle: '精选',
    heroAccent: 'XR 世界',
    heroDesc: '探索各个平台上最顶尖的沉浸式体验。',
    adminTitle: '管理控制中心',
    pendingSubmissions: '待审核',
    approvedApps: '已发布',
    usersList: '用户列表',
    actions: '操作',
    approve: '批准',
    reject: '拒绝',
    delete: '删除',
    loginTitle: '成员登录',
    username: '用户名',
    password: '密码',
    loginBtn: '进入 Nexus',
    submitTitle: '提交新 XR 应用',
    backToHome: '返回首页',
    needLogin: '请先登录以提交应用。'
  }
};

const Badge: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => (
  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase ${color}`}>
    {children}
  </span>
);

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  const [view, setView] = useState<ViewState>('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [apps, setApps] = useState<XRApp[]>(XR_APPS.map(a => ({ ...a, status: AppStatus.Approved })));
  const [users] = useState<User[]>([
    { id: '1', username: 'admin', role: UserRole.Admin, email: 'admin@xrnexus.com' },
    { id: '2', username: 'user', role: UserRole.User, email: 'user@xrnexus.com' }
  ]);
  
  const [filters, setFilters] = useState<FilterState>({ search: '', platform: 'All', type: 'All', mode: 'All' });
  const [selectedApp, setSelectedApp] = useState<XRApp | null>(null);
  const texts = UI_STRINGS[lang];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const user = users.find(u => u.username === formData.get('username'));
    if (user) {
      setCurrentUser(user);
      setView('home');
    } else {
      alert(lang === 'zh' ? '用户不存在 (尝试 admin/admin)' : 'User not found (try admin/admin)');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('home');
  };

  const handleOpenSubmit = () => {
    if (!currentUser) {
      alert(texts.needLogin);
      setView('login');
    } else {
      setView('submit');
    }
  };

  const updateAppStatus = (id: string, status: AppStatus) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const deleteApp = (id: string) => {
    setApps(prev => prev.filter(a => a.id !== id));
  };

  const handleSubmitApp = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newApp: XRApp = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      nameZh: (formData.get('nameZh') as string) || (formData.get('name') as string),
      developer: formData.get('developer') as string,
      platforms: [Platform.Quest],
      modes: [XRMode.VR],
      type: AppType.Game,
      description: formData.get('desc') as string,
      descriptionZh: formData.get('descZh') as string,
      rating: 0,
      mediaScore: 'User Submitted',
      image: 'https://picsum.photos/seed/' + Math.random() + '/800/450',
      releaseDate: new Date().toISOString().split('T')[0],
      status: AppStatus.Pending
    };
    setApps(prev => [...prev, newApp]);
    setView('home');
    alert(lang === 'zh' ? '提交成功，请等待管理员审核！' : 'Submitted! Awaiting admin review.');
  };

  const filteredApps = useMemo(() => {
    return apps.filter(app => {
      if (view === 'home' && app.status !== AppStatus.Approved) return false;
      const matchSearch = app.name.toLowerCase().includes(filters.search.toLowerCase()) || 
                          app.nameZh.toLowerCase().includes(filters.search.toLowerCase());
      return matchSearch;
    });
  }, [apps, filters, view]);

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 flex flex-col selection:bg-purple-500/30">
      
      {/* 增强型导航栏 */}
      <header className="sticky top-0 z-40 glass border-b border-white/10 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('home')}>
          <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform neon-glow">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
            </svg>
          </div>
          <h1 className="text-xl font-bold font-heading hidden sm:block tracking-tight">XR <span className="text-purple-500">NEXUS</span></h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* 语言切换按钮 */}
          <button 
            onClick={() => setLang(l => l === 'en' ? 'zh' : 'en')} 
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-xs font-bold text-purple-400"
          >
            {lang === 'en' ? '中' : 'EN'}
          </button>
          
          {/* 提交应用按钮 - 始终可见 */}
          <button 
            onClick={handleOpenSubmit}
            className="flex items-center gap-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 px-3 md:px-5 py-2 rounded-full text-xs font-bold text-indigo-400 transition-all shadow-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            <span className="hidden xs:inline">{texts.submit}</span>
          </button>

          {/* 认证/管理按钮 */}
          <div className="h-6 w-px bg-white/10 mx-1"></div>

          {currentUser ? (
            <div className="flex items-center gap-2">
              {currentUser.role === UserRole.Admin && (
                <button 
                  onClick={() => setView('admin')} 
                  className="bg-purple-600/20 hover:bg-purple-600/30 border border-purple-600/40 px-3 py-2 rounded-lg text-xs font-bold text-purple-300"
                >
                  {texts.dashboard}
                </button>
              )}
              <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setView('login')} 
              className="bg-white text-black px-5 py-2 rounded-full text-xs font-bold hover:bg-gray-200 transition-colors shadow-xl"
            >
              {texts.signIn}
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        
        {view === 'home' && (
          <>
            <section className="mb-16 text-center md:text-left relative">
              <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/10 blur-[120px] rounded-full"></div>
              <h2 className="text-5xl md:text-7xl font-bold font-heading mb-6 leading-tight">
                {texts.heroTitle} <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
                  {texts.heroAccent}
                </span>
              </h2>
              <p className="text-gray-400 max-w-xl text-lg mb-8">{texts.heroDesc}</p>
              
              <div className="flex flex-col md:flex-row gap-4 max-w-2xl">
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-500 group-focus-within:text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
                  <input 
                    type="text" 
                    placeholder={texts.searchPlaceholder}
                    className="bg-white/5 border border-white/10 focus:border-purple-500/50 outline-none rounded-2xl pl-12 pr-4 py-4 w-full transition-all"
                    onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                  />
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredApps.map(app => (
                <div 
                  key={app.id} 
                  className="glass rounded-3xl overflow-hidden hover:-translate-y-2 transition-all cursor-pointer group border border-white/5 hover:border-purple-500/30" 
                  onClick={() => setSelectedApp(app)}
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img src={app.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                       <span className="text-xs font-bold text-white uppercase tracking-widest">View Details →</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg leading-tight">{lang === 'zh' ? app.nameZh : app.name}</h3>
                      <span className="text-purple-400 font-bold text-sm">★ {app.rating > 0 ? app.rating : 'New'}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">{app.developer}</p>
                    <div className="flex flex-wrap gap-2">
                      {app.platforms.slice(0, 2).map(p => (
                        <span key={p} className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-lg text-gray-400">{p}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {view === 'login' && (
          <div className="max-w-md mx-auto mt-10 animate-fade-in-up">
            <div className="glass p-10 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/20 blur-3xl -mr-10 -mt-10"></div>
              <h2 className="text-4xl font-bold mb-8 text-center font-heading">{texts.loginTitle}</h2>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest ml-1">{texts.username}</label>
                  <input name="username" type="text" placeholder="admin" className="w-full bg-white/5 border border-white/10 focus:border-purple-500/50 outline-none rounded-2xl p-4 transition-all" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest ml-1">{texts.password}</label>
                  <input name="password" type="password" placeholder="admin" className="w-full bg-white/5 border border-white/10 focus:border-purple-500/50 outline-none rounded-2xl p-4 transition-all" required />
                </div>
                <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 py-4 rounded-2xl font-bold shadow-xl shadow-purple-600/20 hover:scale-[1.02] transition-all">
                  {texts.loginBtn}
                </button>
                <div className="text-center pt-4">
                   <button type="button" onClick={() => setView('home')} className="text-xs text-gray-500 hover:text-white transition-colors">← {texts.backToHome}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {view === 'submit' && (
          <div className="max-w-3xl mx-auto animate-fade-in-up">
             <div className="glass p-10 rounded-[2.5rem] border border-white/10">
                <h2 className="text-4xl font-bold mb-8 font-heading">{texts.submitTitle}</h2>
                <form onSubmit={handleSubmitApp} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">App Name (English)</label>
                    <input name="name" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-purple-500/50" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">应用名称 (中文)</label>
                    <input name="nameZh" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-purple-500/50" />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Developer / Studio</label>
                    <input name="developer" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-purple-500/50" required />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Brief Description (English)</label>
                    <textarea name="desc" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 h-32 outline-none focus:border-purple-500/50" required />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">应用简评 (中文)</label>
                    <textarea name="descZh" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 h-32 outline-none focus:border-purple-500/50" required />
                  </div>
                  <div className="col-span-2 flex flex-col md:flex-row gap-4 pt-4">
                    <button type="submit" className="flex-1 bg-purple-600 py-4 rounded-2xl font-bold shadow-lg shadow-purple-600/20 hover:bg-purple-500 transition-colors">{texts.submit}</button>
                    <button type="button" onClick={() => setView('home')} className="px-8 py-4 border border-white/10 rounded-2xl font-bold hover:bg-white/5 transition-colors">{texts.backToHome}</button>
                  </div>
                </form>
             </div>
          </div>
        )}

        {view === 'admin' && currentUser?.role === UserRole.Admin && (
          <div className="space-y-12 animate-fade-in">
            <div className="flex justify-between items-end">
               <h2 className="text-5xl font-bold font-heading">{texts.adminTitle}</h2>
               <div className="text-gray-500 text-sm font-medium">System Status: <span className="text-green-500">Online</span></div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="glass p-8 rounded-3xl border-l-4 border-purple-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 blur-2xl"></div>
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">{texts.approvedApps}</p>
                <p className="text-5xl font-bold font-heading">{apps.filter(a => a.status === AppStatus.Approved).length}</p>
              </div>
              <div className="glass p-8 rounded-3xl border-l-4 border-yellow-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/5 blur-2xl"></div>
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">{texts.pendingSubmissions}</p>
                <p className="text-5xl font-bold font-heading text-yellow-500">{apps.filter(a => a.status === AppStatus.Pending).length}</p>
              </div>
              <div className="glass p-8 rounded-3xl border-l-4 border-blue-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 blur-2xl"></div>
                <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-2">{texts.usersList}</p>
                <p className="text-5xl font-bold font-heading text-blue-500">{users.length}</p>
              </div>
            </div>

            <div className="glass rounded-[2rem] overflow-hidden border border-white/10">
              <div className="p-6 border-b border-white/10 flex justify-between items-center">
                 <h3 className="font-bold text-lg">{texts.pendingSubmissions}</h3>
                 <span className="text-[10px] text-gray-500 uppercase tracking-widest">Recent Activity</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/5 text-[10px] tracking-widest uppercase text-gray-500 font-bold">
                    <tr>
                      <th className="px-8 py-4">Application</th>
                      <th className="px-8 py-4">Status</th>
                      <th className="px-8 py-4">Developer</th>
                      <th className="px-8 py-4 text-right">{texts.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {apps.map(app => (
                      <tr key={app.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                             <img src={app.image} className="w-12 h-12 rounded-lg object-cover" />
                             <div>
                                <div className="font-bold text-gray-200">{app.name}</div>
                                <div className="text-[10px] text-gray-500">{app.nameZh}</div>
                             </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            app.status === AppStatus.Approved ? 'text-green-400 bg-green-400/10' : 
                            app.status === AppStatus.Pending ? 'text-yellow-400 bg-yellow-400/10' : 'text-red-400 bg-red-400/10'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-gray-400 font-medium">{app.developer}</td>
                        <td className="px-8 py-6 text-right space-x-4">
                          {app.status === AppStatus.Pending && (
                            <button 
                              onClick={() => updateAppStatus(app.id, AppStatus.Approved)} 
                              className="text-green-500 hover:text-green-400 font-bold text-xs underline underline-offset-4"
                            >
                              {texts.approve}
                            </button>
                          )}
                          <button 
                            onClick={() => deleteApp(app.id)} 
                            className="text-red-500 hover:text-red-400 font-bold text-xs underline underline-offset-4"
                          >
                            {texts.delete}
                          </button>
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

      {/* Footer */}
      <footer className="mt-20 border-t border-white/5 py-16 px-6 text-center bg-black/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="text-left">
              <h4 className="text-xl font-bold font-heading mb-2">XR <span className="text-purple-500">NEXUS</span></h4>
              <p className="text-gray-500 text-sm max-w-xs">{texts.heroDesc}</p>
           </div>
           <div className="flex gap-8 text-[10px] uppercase font-bold tracking-[0.2em] text-gray-600">
              <a href="#" className="hover:text-purple-500 transition-colors">Twitter</a>
              <a href="#" className="hover:text-purple-500 transition-colors">Discord</a>
              <a href="#" className="hover:text-purple-500 transition-colors">Terms</a>
           </div>
           <p className="text-[10px] uppercase font-bold tracking-widest text-gray-700">© 2024 Nexus Directory Team</p>
        </div>
      </footer>

      {/* Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-fade-in" onClick={() => setSelectedApp(null)}>
           <div className="glass max-w-3xl w-full rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10" onClick={e => e.stopPropagation()}>
              <div className="relative h-64">
                <img src={selectedApp.image} className="w-full h-full object-cover" />
                <button onClick={() => setSelectedApp(null)} className="absolute top-6 right-6 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="p-10">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                   <div>
                     <h2 className="text-4xl font-bold mb-2 font-heading">{lang === 'zh' ? selectedApp.nameZh : selectedApp.name}</h2>
                     <p className="text-purple-400 font-bold uppercase tracking-widest text-xs">{selectedApp.developer}</p>
                   </div>
                   <div className="flex items-center gap-3">
                      <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-2xl text-center">
                         <div className="text-[10px] text-gray-500 uppercase font-bold mb-0.5">Rating</div>
                         <div className="text-xl font-bold">★ {selectedApp.rating}</div>
                      </div>
                   </div>
                 </div>
                 <div className="space-y-6">
                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-3">Overview</h4>
                      <p className="text-gray-300 leading-relaxed text-lg">{lang === 'zh' ? selectedApp.descriptionZh : selectedApp.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                       {selectedApp.platforms.map(p => <Badge key={p} color="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">{p}</Badge>)}
                       <Badge color="bg-white/5 text-gray-400">{selectedApp.type}</Badge>
                    </div>
                 </div>
                 <button onClick={() => setSelectedApp(null)} className="mt-10 w-full bg-white/5 hover:bg-white/10 py-4 rounded-2xl font-bold border border-white/10 transition-all">Close Nexus Entry</button>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default App;

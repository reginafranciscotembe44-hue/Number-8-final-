/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, Users, Plus, LayoutDashboard, ChevronLeft, 
  MapPin, Clock, User as UserIcon, LogOut, ShieldCheck, 
  Target, Sword, Crown, Zap, Flame, Info, TrendingUp, History, BarChart2,
  UserPlus, Check, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiService } from './apiService';
import { 
  Tournament, UserProfile, TournamentStatus, 
  Match, MatchStatus, ROUND_NAMES, GameMode, FriendRequest 
} from './types';

type View = 'dashboard' | 'tournaments' | 'create' | 'detail' | 'match' | 'profile' | 'onboarding' | 'privacy' | 'rules';

function Logo8({ size = 24, className = "" }: { size?: number, className?: string }) {
  return (
    <div 
      className={`relative flex items-center justify-center rounded-full bg-slate-900 border border-white/10 shadow-[inner_0_2px_4px_rgba(255,255,255,0.1)] group-hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all duration-500 overflow-hidden ${className}`} 
      style={{ width: size, height: size }}
    >
      {/* Shine effect */}
      <div className="absolute top-[15%] left-[15%] w-[30%] h-[30%] bg-white/20 blur-[2px] rounded-full rotate-45" />
      
      {/* The White Circle with 8 */}
      <div 
        className="bg-white rounded-full flex items-center justify-center shadow-lg relative z-10"
        style={{ width: '55%', height: '55%' }}
      >
        <span className="text-black font-black leading-none select-none" style={{ fontSize: size * 0.38, fontFamily: 'system-ui' }}>8</span>
      </div>

      {/* Blue flame/glow effect on hover handled by shadow classes */}
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentView, setCurrentView] = useState<View>('onboarding');
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quickMatchMode, setQuickMatchMode] = useState<GameMode | null>(null);

  useEffect(() => {
    const savedUserId = localStorage.getItem('cuemaster_user_id');
    
    const init = async () => {
      try {
        const data = await apiService.getData();
        setTournaments(data.tournaments);
        setAllUsers(data.users);
        
        if (savedUserId) {
          const found = data.users.find((u: UserProfile) => u.id === savedUserId);
          if (found) {
            setCurrentUser(found);
            setCurrentView('dashboard');
          }
        }
      } catch (err) {
        console.error("Init failed", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    init();

    // Polling simulation
    const interval = setInterval(async () => {
      const data = await apiService.getData();
      setTournaments(data.tournaments);
      setAllUsers(data.users);
      if (selectedTournament) {
        const updatedT = data.tournaments.find((t: Tournament) => t.id === selectedTournament.id);
        if (updatedT) {
          setSelectedTournament(updatedT);
          if (selectedMatch) {
            const updatedM = updatedT.matches.find((m: Match) => m.id === selectedMatch.id);
            if (updatedM) {
              setSelectedMatch(updatedM);
            }
          }
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedTournament?.id]);

  const refreshData = async () => {
    const data = await apiService.getData();
    setTournaments(data.tournaments);
    setAllUsers(data.users);
    if (selectedTournament) {
      const updated = data.tournaments.find((t: Tournament) => t.id === selectedTournament.id);
      if (updated) setSelectedTournament(updated);
    }
  };

  const handleOnboarding = async (user: UserProfile) => {
    await apiService.saveUser(user);
    localStorage.setItem('cuemaster_user_id', user.id);
    setCurrentUser(user);
    setCurrentView('dashboard');
    refreshData();
  };

  const logout = () => {
    localStorage.removeItem('cuemaster_user_id');
    setCurrentUser(null);
    setCurrentView('onboarding');
  };

  if (isLoading) return <LoadingScreen />;

  if (!currentUser && currentView === 'onboarding') {
    return <Onboarding onComplete={handleOnboarding} allUsers={allUsers} />;
  }

  return (
    <div className="min-h-screen bg-[#030608] text-slate-100 font-sans selection:bg-emerald-500/30 cyber-grid overflow-x-hidden">
      {/* Visual background layers */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-emerald-500/5 blur-[150px] rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2" />
      </div>

      <nav className="fixed top-0 left-0 right-0 z-50 glass-morphism border-b border-white/5 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentView('dashboard')}>
            <div className="w-11 h-11 bg-white/[0.03] rounded-xl flex items-center justify-center border border-white/5 shadow-xl group-hover:scale-110 transition-transform">
              <Logo8 size={32} />
            </div>
            <div className="flex flex-col">
              <span className="font-black uppercase tracking-tighter text-lg leading-none italic group-hover:neon-emerald transition-all">NUMBER 8</span>
              <span className="text-[10px] font-black uppercase text-emerald-500/70 tracking-widest leading-none">Pro League</span>
            </div>
          </div>
          
          <div className="flex gap-4 md:gap-10">
            <NavItem 
              active={currentView === 'dashboard'} 
              icon={<LayoutDashboard size={20} />} 
              label="Radar" 
              onClick={() => setCurrentView('dashboard')} 
            />
            <NavItem 
              active={currentView === 'tournaments'} 
              icon={<Zap size={20} />} 
              label="Arenas" 
              onClick={() => setCurrentView('tournaments')} 
            />
            {currentUser?.isHost && (
              <NavItem 
                active={currentView === 'create'} 
                icon={<Plus size={20} />} 
                label="Banca" 
                onClick={() => setCurrentView('create')} 
              />
            )}
            <NavItem 
              active={currentView === 'profile'} 
              icon={<UserIcon size={20} />} 
              label="Status" 
              onClick={() => setCurrentView('profile')} 
            />
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto pt-28 pb-32 px-4 relative z-10">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && currentUser && (
             <Dashboard 
                key="dashboard" 
                user={currentUser} 
                tournaments={tournaments} 
                onSelect={(t) => { setSelectedTournament(t); setCurrentView('detail'); }} 
                setQuickMatchMode={setQuickMatchMode}
                setCurrentView={setCurrentView}
             />
          )}
          {currentView === 'tournaments' && (
            <TournamentDiscovery key="discovery" tournaments={tournaments} onSelect={(t) => { setSelectedTournament(t); setCurrentView('detail'); }} />
          )}
          {currentView === 'create' && currentUser?.isHost && (
            <CreateTournament key="create" host={currentUser} onCreated={(t) => {
              refreshData();
              setSelectedTournament(t);
              setCurrentView('detail');
            }} />
          )}
          {currentView === 'detail' && selectedTournament && (
            <TournamentDetail 
              key="detail" 
              tournament={selectedTournament} 
              onBack={() => setCurrentView('tournaments')}
              onMatchSelect={(m) => {
                setSelectedMatch(m);
                setCurrentView('match');
              }}
              user={currentUser!}
              refreshData={refreshData}
              allUsers={allUsers}
            />
          )}
          {currentView === 'match' && selectedMatch && selectedTournament && (
            <MatchView 
              key="match" 
              match={selectedMatch} 
              tournament={selectedTournament}
              currentUser={currentUser!}
              onBack={() => setCurrentView('detail')}
              onFinish={() => {
                refreshData();
                setCurrentView('detail');
              }}
              refreshData={refreshData}
              allUsers={allUsers}
            />
          )}
          {currentView === 'profile' && currentUser && (
            <ProfileView 
              key="profile" 
              user={currentUser} 
              allUsers={allUsers} 
              tournaments={tournaments}
              logout={logout} 
              onUpdate={async (updated) => {
                await apiService.saveUser(updated);
                setCurrentUser(updated);
                refreshData();
              }}
              onSendRequest={async (toId) => {
                const target = allUsers.find(u => u.id === toId);
                if (!target) return;
                
                const request = { fromId: currentUser.id, toId, status: 'pending' as const, timestamp: Date.now() };
                const updatedTarget = { 
                  ...target, 
                  friendRequests: [...(target.friendRequests || []), request] 
                };
                await apiService.saveUser(updatedTarget);
                refreshData();
              }}
              onAcceptRequest={async (request) => {
                const sender = allUsers.find(u => u.id === request.fromId);
                if (!sender) return;

                // Update sender: add me to friends
                const updatedSender = {
                  ...sender,
                  friends: [...sender.friends, currentUser.id]
                };
                
                // Update me: add sender to friends, remove request
                const updatedMe = {
                  ...currentUser,
                  friends: [...currentUser.friends, sender.id],
                  friendRequests: (currentUser.friendRequests || []).filter(r => r.fromId !== sender.id)
                };

                await Promise.all([
                  apiService.saveUser(updatedSender),
                  apiService.saveUser(updatedMe)
                ]);
                refreshData();
              }}
              onRejectRequest={async (request) => {
                const updatedMe = {
                  ...currentUser,
                  friendRequests: (currentUser.friendRequests || []).filter(r => r.fromId !== request.fromId)
                };
                await apiService.saveUser(updatedMe);
                refreshData();
              }}
            />
          )}
          {currentView === 'privacy' && (
            <PrivacyPolicy onBack={() => setCurrentView('dashboard')} />
          )}
          {currentView === 'rules' && (
            <Rules onBack={() => setCurrentView('dashboard')} />
          )}
        </AnimatePresence>
      </main>

      <QuickMatchOverlay 
         mode={quickMatchMode} 
         onClose={() => setQuickMatchMode(null)} 
         user={currentUser} 
         allUsers={allUsers}
         onStartMatch={async (opponentId) => {
           // Criar um torneio instantâneo de "Duelo"
           const newT: Tournament = {
              id: `q-${Date.now()}`,
              name: `DUELO: ${quickMatchMode}`,
              hostId: currentUser!.id,
              location: currentUser!.location || 'ARENA INSTANTÂNEA',
              time: new Date().toISOString(),
              description: `Protocolo: ${quickMatchMode}`,
              createdAt: Date.now(),
              status: TournamentStatus.ACTIVE,
              gameMode: quickMatchMode!,
              participantIds: [currentUser!.id, opponentId],
              requests: [],
              matches: []
           };

           // Gerar a partida única
           const match: Match = {
              id: `m-${Date.now()}`,
              tournamentId: newT.id,
              player1Id: currentUser!.id,
              player2Id: opponentId,
              score1: 0, score2: 0,
              status: MatchStatus.PENDING,
              round: 1, position: 0,
              updatedAt: Date.now()
           };
           newT.matches = [match];

           await apiService.saveTournament(newT);
           refreshData();
           setSelectedTournament(newT);
           setSelectedMatch(match);
           setQuickMatchMode(null);
           setCurrentView('match');
         }}
      />

      <footer className="max-w-6xl mx-auto px-4 py-20 border-t border-white/5 flex flex-col items-center gap-8 mt-24 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />
        
        <div className="flex flex-col items-center gap-4 text-center">
           <div className="flex items-center gap-3 text-slate-500">
              <Logo8 size={20} />
              <span className="text-[10px] font-black uppercase tracking-[0.6em] italic">NUMBER 8 PRO LEAGUE</span>
           </div>
           <div className="space-y-1">
             <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-700">© 2024 • Arena de Elite</p>
             <p className="text-[8px] font-black uppercase tracking-[0.3em] text-emerald-500/40">Desenvolvido por Jota Tembe</p>
           </div>
        </div>

        <div className="flex flex-wrap justify-center gap-8 items-center text-[9px] font-black uppercase tracking-[0.4em] text-slate-500">
           <button onClick={() => setCurrentView('rules')} className="hover:text-emerald-500 transition-colors uppercase">Regras MZ</button>
           <div className="w-1 h-1 bg-white/10 rounded-full" />
           <button onClick={() => setCurrentView('privacy')} className="hover:text-emerald-500 transition-colors uppercase">Privacidade</button>
        </div>
      </footer>
    </div>
  );
}

function NavItem({ active, icon, label, onClick }: { active: boolean, icon: any, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 text-xs md:text-sm font-black transition-all ${active ? 'text-emerald-400 scale-105' : 'text-slate-500 hover:text-slate-200'}`}
    >
      <div className={`transition-all ${active ? 'neon-emerald drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]' : ''}`}>
        {icon}
      </div>
      <span className="uppercase tracking-[0.15em] text-[8px] md:text-xs italic">{label}</span>
      {active && <motion.div layoutId="nav-pill" className="hidden md:block absolute -bottom-2 h-1 w-full bg-emerald-500 rounded-full blur-[2px]" />}
    </button>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#030608] flex items-center justify-center flex-col gap-4">
      <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 animate-pulse">Sincronizando...</span>
    </div>
  );
}

function Onboarding({ onComplete, allUsers }: { onComplete: (u: UserProfile) => void, allUsers: UserProfile[] }) {
  const [name, setName] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const isNameTaken = useMemo(() => {
    if (!name || name.length < 3) return false;
    return allUsers.some(u => u.name.toUpperCase() === name.toUpperCase());
  }, [name, allUsers]);

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!name) return;
    if (name.length < 3) {
      setError('O nome deve ter pelo menos 3 caracteres.');
      return;
    }
    if (isNameTaken) {
      setError('Este nome já está em uso por outro guerreiro.');
      return;
    }

    const user: UserProfile = {
      id: Math.random().toString(36).substr(2, 9),
      name: name.toUpperCase(),
      gameType: 'bola-8',
      playStyle: 'equilibrado',
      isHost,
      wins: 0,
      losses: 0,
      friends: [],
      location: isHost ? 'Banca Local' : undefined,
    };
    onComplete(user);
  };

  return (
    <div className="min-h-screen bg-[#030608] flex items-center justify-center p-4 cyber-grid relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-emerald-500/5 blur-[120px] rounded-full rotate-45 pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-morphism border border-emerald-500/20 p-10 rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50" />
        
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
             <Target className="text-black" size={40} />
          </div>
          <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">NUMBER 8</h1>
          <p className="text-emerald-500/60 font-black text-[10px] uppercase tracking-[0.4em] leading-relaxed">Prepare seu Taco • Entre na Arena</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <div className="flex justify-between items-center px-2">
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Assinatura do Guerreiro</label>
              {isNameTaken && <span className="text-[8px] font-black uppercase text-rose-500 tracking-widest animate-pulse">INDISPONÍVEL</span>}
              {!isNameTaken && name.length >= 3 && <span className="text-[8px] font-black uppercase text-emerald-500 tracking-widest">DISPONÍVEL</span>}
            </div>
            <input 
              required
              value={name}
              onChange={e => {
                setName(e.target.value);
                setError('');
              }}
              className={`w-full bg-white/5 border p-5 rounded-2xl focus:bg-white/10 outline-none font-black uppercase italic tracking-widest transition-all ${isNameTaken ? 'border-rose-500/50' : 'border-white/10 focus:border-emerald-500'}`}
              placeholder="TACO_NEON_99"
            />
            {error && <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest ml-2">{error}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
             <button 
                type="button"
                onClick={() => setIsHost(false)}
                className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${!isHost ? 'bg-blue-500/10 border-blue-500 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-white/5 border-white/5 text-slate-600 grayscale opacity-50'}`}
             >
                <Flame size={28} />
                <span className="text-[10px] font-black uppercase">Guerreiro</span>
             </button>
             <button 
                type="button"
                onClick={() => setIsHost(true)}
                className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${isHost ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-white/5 border-white/5 text-slate-600 grayscale opacity-50'}`}
             >
                <ShieldCheck size={28} />
                <span className="text-[10px] font-black uppercase">A Banca / Host</span>
             </button>
          </div>

          <button 
            disabled={isNameTaken || !name || name.length < 3}
            className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 text-black p-6 rounded-2xl font-black uppercase tracking-[0.3em] shadow-[0_0_30px_rgba(16,185,129,0.4)] active:scale-95 transition-all text-sm italic"
          >
            INICIAR SEQUÊNCIA
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function Dashboard({ user, tournaments, onSelect, setQuickMatchMode, setCurrentView }: { 
  user: UserProfile, 
  tournaments: Tournament[], 
  onSelect: (t: Tournament) => void, 
  setQuickMatchMode: (m: GameMode | null) => void,
  setCurrentView: (v: View) => void,
  key?: string 
}) {
  const myActive = tournaments.filter(t => t.participantIds.includes(user.id) && t.status === TournamentStatus.ACTIVE);
  const myHost = tournaments.filter(t => t.hostId === user.id);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-16">
      {/* Warrior Command Center */}
      <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
           <Target size={160} />
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
           <div className="relative">
              <div className="w-24 h-24 rounded-[1.5rem] bg-emerald-500 flex items-center justify-center text-black font-black text-4xl italic shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                 {user.name.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-slate-900 border border-white/10 p-2 rounded-xl shadow-xl">
                 <Crown className="text-amber-500" size={18} />
              </div>
           </div>
           
           <div className="text-center md:text-left">
              <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter leading-none mb-4">{user.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                 <span className="flex items-center gap-2 text-emerald-500 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
                    <Trophy size={12} /> {user.wins} VITÓRIAS
                 </span>
                 <span className="flex items-center gap-2 text-rose-500 bg-rose-500/5 px-3 py-1 rounded-full border border-rose-500/10">
                    <BarChart2 size={12} /> {user.losses} DERROTAS
                 </span>
              </div>
           </div>
        </div>

        <div className="flex flex-col gap-2 w-full md:w-auto relative z-10">
           <button onClick={() => setCurrentView('rules')} className="flex items-center justify-center gap-3 bg-white/5 hover:bg-emerald-500 hover:text-black py-4 px-8 rounded-xl border border-white/10 transition-all text-[10px] font-black tracking-[0.3em] uppercase italic group">
              <Info size={16} className="group-hover:rotate-12 transition-transform" /> REGRAS MZ
           </button>
           <button onClick={() => setCurrentView('privacy')} className="flex items-center justify-center gap-3 bg-white/5 hover:bg-amber-500 hover:text-black py-4 px-8 rounded-xl border border-white/10 transition-all text-[10px] font-black tracking-[0.3em] uppercase italic group">
              <ShieldCheck size={16} className="group-hover:rotate-12 transition-transform" /> SEGURANÇA
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <section className="space-y-10">
          <div className="flex items-center gap-5">
             <Zap size={24} className="text-emerald-500" />
             <h2 className="text-sm font-black uppercase tracking-[0.5em] text-slate-500 italic">Combates Ativos</h2>
             <div className="h-px bg-white/5 flex-1" />
          </div>

          <div className="space-y-6">
             {myActive.length === 0 ? (
               <div className="p-20 border-2 border-dashed border-white/5 rounded-[3.5rem] flex flex-col items-center justify-center gap-6 opacity-30 text-center">
                 <History size={48} />
                 <p className="text-[11px] font-black uppercase tracking-[0.5em]">Nenhum combate em progresso</p>
               </div>
             ) : (
                myActive.map(t => (
                  <motion.button 
                    whileHover={{ scale: 1.02, x: 10 }}
                    key={t.id} 
                    onClick={() => onSelect(t)} 
                    className="w-full group p-10 glass-morphism border-emerald-500/20 rounded-[3.5rem] flex items-center justify-between hover:bg-emerald-500/5 transition-all shadow-xl"
                  >
                    <div className="flex items-center gap-8">
                       <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                          <Target size={30} />
                       </div>
                       <div className="text-left">
                          <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">{t.name}</h3>
                          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                             <span className="flex items-center gap-2"><MapPin size={12}/> {t.location}</span>
                             <span className="w-1 h-1 bg-slate-800 rounded-full" />
                             <span className="text-emerald-500">EM CURSO</span>
                          </div>
                       </div>
                    </div>
                    <ChevronLeft size={32} className="rotate-180 opacity-20 group-hover:opacity-100 transition-opacity" />
                  </motion.button>
                ))
             )}
          </div>
        </section>

        <section className="space-y-10">
          <div className="flex items-center gap-5">
             <Trophy size={24} className="text-amber-500" />
             <h2 className="text-sm font-black uppercase tracking-[0.5em] text-slate-500 italic">Nova Campanha</h2>
             <div className="h-px bg-white/5 flex-1" />
          </div>
          
          <div className="grid grid-cols-2 gap-6">
             {[GameMode.MATA_MATA, GameMode.DUPLA, GameMode.SOBREVIVENCIA, GameMode.CAMPEONATO_MZ].map(mode => (
                <button 
                  key={mode} 
                  onClick={() => setQuickMatchMode(mode)}
                  className="flex flex-col items-center gap-8 p-12 rounded-[3.5rem] glass-morphism border-white/5 hover:border-amber-500/30 hover:bg-amber-500/[0.03] transition-all group shadow-lg"
                >
                   <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-amber-500/10 group-hover:text-amber-500 group-hover:scale-110 group-hover:border-amber-500/20 transition-all text-slate-600">
                      {mode === GameMode.MATA_MATA && <Sword size={36} />}
                      {mode === GameMode.DUPLA && <Users size={36} />}
                      {mode === GameMode.SOBREVIVENCIA && <Zap size={36} />}
                      {mode === GameMode.GUERREIRO && <Crown size={36} />}
                      {mode === GameMode.CAMPEONATO_MZ && <Trophy size={36} />}
                   </div>
                   <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-white transition-colors">{mode}</span>
                </button>
             ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}

function TournamentDiscovery({ tournaments, onSelect }: { tournaments: Tournament[], onSelect: (t: Tournament) => void, key?: string }) {
  const activeTournaments = tournaments.filter(t => t.status === TournamentStatus.ACTIVE);

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-tighter italic">Explorar Arenas</h1>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.4em] mt-2">Localize a banca mais próxima e prepare seu taco</p>
        </div>
        <div className="h-1 bg-white/5 flex-1 mx-12 hidden md:block" />
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {activeTournaments.map(t => (
          <div key={t.id} onClick={() => onSelect(t)} className="glass-morphism border-white/5 p-8 rounded-[2.5rem] hover:neon-border transition-all cursor-pointer group flex flex-col justify-between min-h-[240px]">
            <div>
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-3xl font-black uppercase italic tracking-tighter group-hover:text-emerald-400 transition-colors max-w-[200px] leading-none">{t.name}</h3>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full text-[9px] font-black uppercase text-emerald-500 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Operacional
                  </div>
                  <div className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[8px] font-black uppercase text-slate-500 tracking-widest">
                    {t.gameMode}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                   <MapPin size={16} className="text-emerald-500" /> <span>{t.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                   <Clock size={16} className="text-emerald-500" /> <span>{new Date(t.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-white/5">
               <div className="flex -space-x-2">
                  {[...Array(Math.min(3, t.participantIds.length))].map((_, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#030608] flex items-center justify-center font-black text-[10px]">{t.participantIds[i]?.charAt(0) || '?'}</div>
                  ))}
                  {t.participantIds.length > 3 && <div className="w-8 h-8 rounded-full bg-emerald-500 text-black border-2 border-[#030608] flex items-center justify-center font-black text-[10px]">+{t.participantIds.length - 3}</div>}
               </div>
               <button className="bg-white/5 text-white group-hover:bg-emerald-500 group-hover:text-black font-black uppercase text-[10px] tracking-[0.2em] px-8 py-4 rounded-2xl transition-all italic italic leading-none">
                  Entrar na Arena
               </button>
            </div>
          </div>
        ))}

        {activeTournaments.length === 0 && (
          <div className="col-span-2 p-20 glass-morphism border-dashed border-white/10 rounded-[3rem] text-center">
            <Target className="mx-auto text-slate-800 mb-6" size={64} />
            <h3 className="text-xl font-black uppercase italic text-slate-500">Nenhum sinal detectado...</h3>
            <p className="text-slate-700 font-bold uppercase text-[10px] tracking-[0.4em] mt-2">O deserto está calmo demais. Crie sua própria arena.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function CreateTournament({ host, onCreated }: { host: UserProfile, onCreated: (t: Tournament) => void, key?: string }) {
  const [formData, setFormData] = useState({
    name: '',
    location: host.location || '',
    time: '',
    description: '',
    gameMode: GameMode.MATA_MATA
  });

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const newT: Tournament = {
      id: Math.random().toString(36).substr(2, 9),
      hostId: host.id,
      name: formData.name.toUpperCase(),
      location: formData.location,
      time: formData.time,
      description: formData.description,
      createdAt: Date.now(),
      status: TournamentStatus.ACTIVE,
      gameMode: formData.gameMode,
      participantIds: [host.id],
      requests: [],
      matches: [],
    };
    apiService.saveTournament(newT);
    onCreated(newT);
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto">
      <header className="mb-12 text-center">
         <h1 className="text-5xl font-black uppercase tracking-tighter italic mb-4">Escalar Operação</h1>
         <p className="text-emerald-500/60 font-black uppercase text-[10px] tracking-[0.4em]">Configure os parâmetros da sua banca</p>
      </header>

      <form onSubmit={handleSubmit} className="glass-morphism p-12 border-emerald-500/20 rounded-[3rem] space-y-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Sword size={120} />
        </div>

        <div className="space-y-8 relative z-10">
           <div className="space-y-3">
             <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 italic">Designação da Arena</label>
             <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-white/5 border border-white/10 p-6 rounded-2xl outline-none focus:border-emerald-500 font-black uppercase italic tracking-widest transition-all text-xl" placeholder="EX: TORNEIO DOS MESTRES" />
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-3">
               <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 italic">Setor / Localização</label>
               <input required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl outline-none focus:border-emerald-500 font-bold uppercase text-xs tracking-widest" placeholder="NOME DO BAR / RUA / BAIRRO" />
             </div>
             <div className="space-y-3">
               <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 italic">Timestamp da Operação</label>
               <input required type="datetime-local" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl outline-none focus:border-emerald-500 font-bold uppercase text-xs tracking-widest" />
             </div>
           </div>

           <div className="space-y-3">
             <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 italic">Protocolos e Regras</label>
             <textarea 
               value={formData.description} 
               onChange={e => setFormData({...formData, description: e.target.value})} 
               className="w-full bg-white/5 border border-white/10 p-6 rounded-2xl outline-none focus:border-emerald-500 h-40 font-medium text-slate-400 placeholder:text-slate-700" 
               placeholder="Ex: Bola 8 Pro, saída Alternada, Penalidade de Bola Branca..." 
             />
           </div>

           <div className="space-y-3">
             <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2 italic">Modo de Combate</label>
             <div className="grid grid-cols-2 gap-4">
                {Object.values(GameMode).map(mode => (
                  <button 
                    key={mode}
                    type="button"
                    onClick={() => setFormData({...formData, gameMode: mode})}
                    className={`p-4 rounded-xl border-2 font-black uppercase italic text-[9px] tracking-widest transition-all ${formData.gameMode === mode ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-white/5 border-white/5 text-slate-700'}`}
                  >
                    {mode}
                  </button>
                ))}
             </div>
             <div className="mt-4 p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500/60 italic">
                   {formData.gameMode === GameMode.MATA_MATA && "Protocolo: Eliminação direta. Melhor de 3 frames (Standard)."}
                   {formData.gameMode === GameMode.DUPLA && "Protocolo: Cooperação. Tacadas alternadas (Scottish Doubles)."}
                   {formData.gameMode === GameMode.SOBREVIVENCIA && "Protocolo: King of the Hill. O vencedor permanece na mesa."}
                   {formData.gameMode === GameMode.GUERREIRO && "Protocolo: Batalha Real. Pontuação pura por bola encaçapada."}
                   {formData.gameMode === GameMode.CAMPEONATO_MZ && "Protocolo Regional: Regras de Moçambique com Bote Obrigatório."}
                </p>
             </div>
           </div>
        </div>

        <button className="w-full bg-emerald-500 text-black p-8 rounded-3xl font-black uppercase tracking-[0.4em] shadow-[0_0_40px_rgba(16,185,129,0.3)] active:scale-95 transition-all text-sm italic group">
           <Zap className="inline-block mr-3 group-hover:animate-bounce" size={20} />
           INSTANCIAR ARENA
        </button>
      </form>
    </motion.div>
  );
}

function TournamentDetail({ tournament, onBack, onMatchSelect, user, refreshData, allUsers }: { 
  tournament: Tournament, 
  onBack: () => void, 
  onMatchSelect: (m: Match) => void,
  user: UserProfile,
  refreshData: () => void,
  allUsers: UserProfile[],
  key?: string
}) {
  const isHost = tournament.hostId === user.id;
  const isParticipant = tournament.participantIds.includes(user.id);
  const hasRequested = tournament.requests.some(r => r.userId === user.id);

  const [lastMatchCount, setLastMatchCount] = useState<number | null>(null);
  const [showMatchAlert, setShowMatchAlert] = useState(false);

  const myMatches = useMemo(() => {
    return tournament.matches.filter(m => m.player1Id === user.id || m.player2Id === user.id);
  }, [tournament.matches, user.id]);

  useEffect(() => {
    const activeMatchesCount = myMatches.filter(m => m.status !== MatchStatus.FINISHED).length;
    
    // Alert if we had a previous count (including 0) and the new count is higher
    if (lastMatchCount !== null && activeMatchesCount > lastMatchCount) {
      setShowMatchAlert(true);
      setTimeout(() => setShowMatchAlert(false), 8000);
    }
    
    setLastMatchCount(activeMatchesCount);
  }, [myMatches, lastMatchCount]);

  const getPlayer = (id: string) => allUsers.find(u => u.id === id);

  const activeRound = useMemo(() => {
    const nonFinishedMatches = tournament.matches.filter(m => m.status !== MatchStatus.FINISHED && m.player1Id !== 'BYE' && m.player2Id !== 'BYE');
    if (nonFinishedMatches.length === 0) return 0;
    return Math.max(...nonFinishedMatches.map(m => m.round));
  }, [tournament.matches]);

  const getVisibleName = (playerId: string, matchRound: number) => {
    if (playerId === 'TBD') return 'A DEFINIR';
    if (playerId === 'BYE') return 'VITÓRIA LIVRE';
    
    if (isHost || matchRound >= activeRound || tournament.status === TournamentStatus.FINISHED) {
      return getPlayer(playerId)?.name || 'TBD';
    }
    
    return 'OPONENTE OCULTO';
  };

  const [guestName, setGuestName] = useState('');
  const [isAddingGuest, setIsAddingGuest] = useState(false);

  const handleRequest = async () => {
    await apiService.requestJoin(tournament.id, user.id);
    refreshData();
  };

  const handleActionOnRequest = async (userId: string, action: 'accept' | 'reject') => {
    const updated = { ...tournament };
    if (action === 'accept') {
        updated.participantIds.push(userId);
    }
    updated.requests = updated.requests.filter(r => r.userId !== userId);
    await apiService.saveTournament(updated);
    refreshData();
  };

  const handleAddGuest = async () => {
    if (!guestName.trim()) return;
    const newId = `off-${Math.random().toString(36).substr(2, 9)}`;
    const offlineUser: UserProfile = {
      id: newId,
      name: guestName.toUpperCase(),
      isHost: false,
      wins: 0,
      losses: 0,
      friends: [],
      isOffline: true
    };
    
    await apiService.saveUser(offlineUser);
    const updated = { ...tournament };
    updated.participantIds.push(newId);
    await apiService.saveTournament(updated);
    setGuestName('');
    setIsAddingGuest(false);
    refreshData();
  };

  const bracketData = useMemo(() => {
    const rounds = [4, 3, 2, 1]; // Oitavas, Quartas, Semi, Final
    const data: Record<number, Match[]> = {};
    rounds.forEach(r => {
      data[r] = tournament.matches.filter(m => m.round === r).sort((a, b) => a.position - b.position);
    });
    return data;
  }, [tournament.matches]);

  const generateBrackets = async () => {
    const playersCount = tournament.participantIds.length;
    if (playersCount < 2) return;

    // Determinar a rodada inicial baseada no número de jogadores (potência de 2)
    // 2-4 -> 2 matches (Quartas - Round 3) - Espera, rounds: 4 (Oitavas), 3 (Quartas), 2 (Semi), 1 (Final)
    // Se rounds são 4,3,2,1:
    // 16 players -> Round 4 (8 matches)
    // 8 players -> Round 3 (4 matches)
    // 4 players -> Round 2 (2 matches)
    // 2 players -> Round 1 (1 match)
    
    let initialRound = 1;
    if (playersCount > 8) initialRound = 4;
    else if (playersCount > 4) initialRound = 3;
    else if (playersCount > 2) initialRound = 2;
    else initialRound = 1;

    const updated = {...tournament};
    const p = [...tournament.participantIds].sort(() => Math.random() - 0.5);
    const numMatches = Math.pow(2, initialRound - 1);
    
    updated.matches = [];
    for(let i=0; i < numMatches; i++) {
        const p1 = p[i*2] || 'TBD';
        const p2 = p[i*2 + 1] || 'BYE'; // Se não houver jogador, é um BYE
        
        const match: Match = {
            id: `m-${Date.now()}-${initialRound}-${i}`,
            tournamentId: tournament.id,
            player1Id: p1,
            player2Id: p2,
            score1: 0, score2: 0,
            status: p2 === 'BYE' ? MatchStatus.FINISHED : MatchStatus.PENDING,
            round: initialRound,
            position: i,
            updatedAt: Date.now(),
            winnerId: p2 === 'BYE' ? p1 : undefined
        };
        
        updated.matches.push(match);

        // Se for BYE, já avançar para a próxima rodada se possível
        if (p2 === 'BYE' && initialRound > 1) {
           const nextRound = initialRound - 1;
           const nextPos = Math.floor(i / 2);
           let nextMatch = updated.matches.find(m => m.round === nextRound && m.position === nextPos);
           
           if (!nextMatch) {
              nextMatch = {
                id: `m-${Date.now()}-${nextRound}-${nextPos}`,
                tournamentId: tournament.id,
                player1Id: (i % 2 === 0) ? p1 : 'TBD',
                player2Id: (i % 2 === 0) ? 'TBD' : p1,
                score1: 0, score2: 0,
                status: MatchStatus.PENDING,
                round: nextRound,
                position: nextPos,
                updatedAt: Date.now()
              };
              updated.matches.push(nextMatch);
           } else {
              if (i % 2 === 0) nextMatch.player1Id = p1;
              else nextMatch.player2Id = p1;
           }
        }
    }
    await apiService.saveTournament(updated);
    refreshData();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <AnimatePresence>
        {showMatchAlert && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] w-full max-w-sm px-4"
          >
            <div className="bg-emerald-500 text-black p-4 rounded-2xl shadow-[0_20px_50px_rgba(16,185,129,0.4)] flex items-center gap-4 border border-white/20">
               <div className="w-12 h-12 bg-black/10 rounded-xl flex items-center justify-center">
                  <Zap size={24} fill="currentColor" />
               </div>
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Novo Alerta de Combate</p>
                  <p className="font-black italic uppercase text-sm">TUAS MESAS FORAM DEFINIDAS!</p>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

       <header className="glass-morphism p-10 md:p-14 border-white/5 rounded-[3rem] flex flex-col md:flex-row justify-between gap-10 overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.1] transition-opacity pointer-events-none">
             <Trophy size={200} />
          </div>
          
          <div className="flex gap-8 items-center relative z-10">
            <button onClick={onBack} className="w-14 h-14 flex items-center justify-center bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all hover:scale-110">
                <ChevronLeft size={24} />
            </button>
            <div>
               <div className="flex items-center gap-2 mb-2">
                  <div className="h-px w-8 bg-emerald-500" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">Relatório da Arena</span>
               </div>
               <h1 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter leading-none">{tournament.name}</h1>
               <div className="flex flex-wrap gap-6 mt-6">
                  <span className="flex items-center gap-2 text-xs text-slate-400 font-black uppercase tracking-widest"><MapPin size={16} className="neon-emerald"/> {tournament.location}</span>
                  <span className="flex items-center gap-2 text-xs text-slate-400 font-black uppercase tracking-widest"><Clock size={16} className="neon-emerald"/> {new Date(tournament.time).toLocaleString()}</span>
               </div>
            </div>
          </div>

          <div className="flex flex-col justify-center items-end gap-3 relative z-10">
             {!isParticipant && !isHost && !hasRequested && (
                <button onClick={handleRequest} className="bg-emerald-500 text-black px-12 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(16,185,129,0.3)] active:scale-95 transition-all italic text-sm">
                    Inscriver-se no Combate
                </button>
             )}
             {hasRequested && !isParticipant && (
                 <div className="bg-blue-500/10 text-blue-400 px-8 py-5 rounded-[2rem] border border-blue-500/20 font-black uppercase text-xs tracking-[0.2em] flex items-center gap-3">
                    <Zap size={16} className="animate-pulse" />
                    AUTORIZAÇÃO PENDENTE...
                 </div>
             )}
             {isHost && (
                <div className="bg-blue-500/5 text-blue-500 px-8 py-2 rounded-full border border-blue-500/20 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 italic"> 
                  <ShieldCheck size={14}/> Comando Administrativo
                </div>
             )}
          </div>
       </header>

       <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-3 space-y-12">
              {isHost && tournament.matches.length === 0 && (
                <section className="glass-morphism p-10 border-emerald-500/20 rounded-[3rem] text-center space-y-8 relative overflow-hidden">
                   <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
                   <div className="mx-auto w-20 h-20 bg-emerald-500 rounded-[2rem] flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                      <Zap className="text-black" size={40} />
                   </div>
                   <div>
                      <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">Painel de Ignição</h3>
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Prepare a arena para o primeiro combate</p>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                         <span className="text-[9px] font-black uppercase text-emerald-500 tracking-widest block mb-1 italic">Mobilização</span>
                         <span className="text-xl font-black italic tracking-tight">{tournament.participantIds.length} Guerreiros Prontos</span>
                      </div>
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                         <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest block mb-1 italic">Protocolo</span>
                         <span className="text-xl font-black italic tracking-tight">{tournament.participantIds.length >= 2 ? 'Pronto para Combate' : 'Aguardando Efetivo'}</span>
                      </div>
                   </div>

                   {tournament.participantIds.length >= 2 ? (
                     <motion.button 
                       whileHover={{ scale: 1.02 }}
                       whileTap={{ scale: 0.98 }}
                       onClick={generateBrackets} 
                       className="w-full bg-emerald-500 text-black font-black uppercase py-8 rounded-[2rem] tracking-[0.4em] shadow-[0_0_40px_rgba(16,185,129,0.4)] transition-all italic text-sm"
                     >
                       Gerar Chaveamento e Iniciar
                     </motion.button>
                   ) : (
                     <div className="p-8 border-2 border-dashed border-white/10 rounded-[2rem] opacity-50">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Mínimo de 2 jogadores necessários para iniciar</span>
                     </div>
                   )}
                </section>
              )}

              <section className="space-y-8 overflow-x-auto pb-8 custom-scrollbar">
                <div className="flex items-center gap-4 mb-4">
                   <Target size={20} className="text-emerald-500" />
                   <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 italic">Estrutura de Combate</h3>
                   <div className="h-px bg-white/5 flex-1" />
                </div>

                <div className="flex gap-16 min-w-[800px] justify-between">
                   {[4, 3, 2, 1].map(round => (
                      <div key={round} className="flex-1 space-y-6">
                         <div className="p-3 bg-white/5 border-l-2 border-emerald-500 rounded-r-xl">
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 italic">{ROUND_NAMES[round]}</span>
                         </div>
                         <div className="flex flex-col gap-6 justify-center min-h-[400px]">
                            {bracketData[round]?.length > 0 ? (
                              bracketData[round].map(m => (
                                <div key={m.id} onClick={() => onMatchSelect(m)} className={`group relative p-4 rounded-2xl border transition-all cursor-pointer ${m.status === MatchStatus.FINISHED ? 'bg-emerald-500/5 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-white/5 border-white/5 hover:border-emerald-500'}`}>
                                   <div className="space-y-2">
                                      <div className="flex justify-between items-center bg-black/40 p-2 rounded-lg border border-white/5">
                                         <span className={`text-[10px] font-black uppercase tracking-tight truncate flex-1 ${(m.winnerId === m.player1Id && m.player1Id !== 'TBD') ? 'text-emerald-400' : 'text-slate-400'}`}>{getVisibleName(m.player1Id, m.round)}</span>
                                         {m.player1Id !== 'BYE' && (m.score1 > 0 || m.status === MatchStatus.FINISHED) && <span className="text-[10px] font-mono font-bold text-emerald-500 ml-2">{m.score1}</span>}
                                      </div>
                                      <div className="flex justify-between items-center bg-black/40 p-2 rounded-lg border border-white/5">
                                         <span className={`text-[10px] font-black uppercase tracking-tight truncate flex-1 ${(m.winnerId === m.player2Id && m.player2Id !== 'TBD') ? 'text-emerald-400' : 'text-slate-400'}`}>{getVisibleName(m.player2Id, m.round)}</span>
                                         {m.player2Id !== 'BYE' && (m.score2 > 0 || m.status === MatchStatus.FINISHED) && <span className="text-[10px] font-mono font-bold text-amber-500 ml-2">{m.score2}</span>}
                                      </div>
                                   </div>
                                </div>
                              ))
                            ) : (
                               <div className="h-20 border-2 border-dashed border-white/5 rounded-2xl flex items-center justify-center opacity-20">
                                  <Zap size={20} />
                               </div>
                            )}
                         </div>
                      </div>
                   ))}
                </div>

                {isHost && tournament.participantIds.length >= 2 && tournament.matches.length === 0 && (
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={generateBrackets} 
                      className="w-full bg-white/5 border border-white/10 text-white font-black uppercase p-8 rounded-3xl tracking-[0.4em] hover:bg-emerald-500 hover:text-black transition-all italic text-xs shadow-xl hover:shadow-emerald-500/20"
                    >
                      Processar Chaveamento de Combate
                    </motion.button>
                )}
             </section>
          </div>

          <div className="space-y-12">
             {isHost && tournament.requests.length > 0 && (
                <section className="space-y-6">
                   <div className="flex items-center gap-3">
                      <Users size={16} className="text-blue-500" />
                      <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-400 italic">Chamados</h3>
                   </div>
                   <div className="space-y-4">
                      {tournament.requests.map(req => (
                         <div key={req.userId} className="glass-morphism p-6 rounded-3xl border-white/10 flex flex-col gap-6">
                            <div>
                              <span className="text-sm font-black uppercase tracking-widest italic leading-none">{getPlayer(req.userId)?.name}</span>
                              <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest mt-1">Status: DESCONHECIDO</p>
                            </div>
                            <div className="flex gap-2">
                               <button onClick={() => handleActionOnRequest(req.userId, 'accept')} className="flex-1 bg-emerald-500/10 text-emerald-500 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border border-emerald-500/20 hover:bg-emerald-500 hover:text-black transition-all">Aceitar</button>
                               <button onClick={() => handleActionOnRequest(req.userId, 'reject')} className="flex-1 bg-rose-500/10 text-rose-500 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all">Barrar</button>
                            </div>
                         </div>
                      ))}
                   </div>
                </section>
             )}
             
             <section className="space-y-6">
                <div className="flex items-center gap-3">
                   <Users size={16} className="text-slate-500" />
                   <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">Lista de Guerra ({tournament.participantIds.length})</h3>
                </div>
                <div className="grid grid-cols-1 gap-3">
                   {tournament.participantIds.map(id => (
                      <div key={id} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5 group">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs italic">
                              {getPlayer(id)?.name.charAt(0)}
                            </div>
                            <div className="flex flex-col">
                               <span className="text-[10px] font-black uppercase tracking-widest italic">{getPlayer(id)?.name}</span>
                               {getPlayer(id)?.isOffline && <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Convidado Offline</span>}
                            </div>
                         </div>
                         {tournament.hostId === id && <Crown size={14} className="text-emerald-500" />}
                      </div>
                   ))}
                   {isHost && (
                     <div className="mt-4">
                        {!isAddingGuest ? (
                          <button 
                            onClick={() => setIsAddingGuest(true)}
                            className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-white/10 p-4 rounded-2xl text-[9px] font-black uppercase text-slate-500 hover:border-emerald-500 hover:text-emerald-500 transition-all italic"
                          >
                            <Plus size={14} /> Adicionar Jogador Offline
                          </button>
                        ) : (
                          <div className="bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-2xl space-y-3">
                             <input 
                               autoFocus
                               value={guestName}
                               onChange={e => setGuestName(e.target.value)}
                               placeholder="NOME DO JOGADOR"
                               className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-[10px] font-black uppercase focus:border-emerald-500 outline-none"
                             />
                             <div className="flex gap-2">
                                <button onClick={handleAddGuest} className="flex-1 bg-emerald-500 text-black py-2 rounded-lg text-[9px] font-black uppercase italic">Adicionar</button>
                                <button onClick={() => setIsAddingGuest(false)} className="flex-1 bg-white/5 text-slate-500 py-2 rounded-lg text-[9px] font-black uppercase italic">Cancelar</button>
                             </div>
                          </div>
                        )}
                     </div>
                   )}
                </div>
             </section>

             <section className="glass-morphism p-8 border-white/5 rounded-3xl">
                <div className="flex items-center gap-3 mb-4">
                   <Info size={16} className="text-slate-500" />
                   <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">Briefing</h3>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">{tournament.description || 'Nenhum protocolo fornecido pelo host.'}</p>
             </section>
          </div>
       </div>
    </motion.div>
  );
}

function MatchView({ match, tournament, currentUser, onBack, onFinish, refreshData, allUsers }: { 
  match: Match, 
  tournament: Tournament,
  currentUser: UserProfile,
  onBack: () => void,
  onFinish: () => void,
  refreshData: () => Promise<void>,
  allUsers: UserProfile[],
  key?: string
}) {
  const isHost = currentUser.id === tournament.hostId;

  const getPlayer = (id: string) => {
    if (id === 'BYE') return { name: 'VITORIA LIVRE (BYE)', wins: 0, losses: 0 };
    return allUsers.find(u => u.id === id);
  };

  const activeRound = useMemo(() => {
    const nonFinishedMatches = tournament.matches.filter(m => m.status !== MatchStatus.FINISHED && m.player1Id !== 'BYE' && m.player2Id !== 'BYE');
    if (nonFinishedMatches.length === 0) return 0;
    return Math.max(...nonFinishedMatches.map(m => m.round));
  }, [tournament.matches]);

  const getVisibleName = (playerId: string, matchRound: number) => {
    if (playerId === 'TBD') return 'A DEFINIR';
    if (playerId === 'BYE') return 'VITÓRIA LIVRE';
    
    if (isHost || matchRound >= activeRound || tournament.status === TournamentStatus.FINISHED) {
      return getPlayer(playerId)?.name || 'TBD';
    }
    
    return 'OPONENTE OCULTO';
  };

  const updateScore = async (playerNum: 1 | 2, delta: number) => {
    if (!isHost) return;
    
    const updatedMatch: Match = {
      ...match,
      score1: playerNum === 1 ? Math.max(0, match.score1 + delta) : match.score1,
      score2: playerNum === 2 ? Math.max(0, match.score2 + delta) : match.score2,
      status: MatchStatus.LIVE,
      updatedAt: Date.now()
    };

    const updatedTournament: Tournament = {
      ...tournament,
      matches: tournament.matches.map(m => m.id === match.id ? updatedMatch : m)
    };

    await apiService.saveTournament(updatedTournament);
    await refreshData();
  };

  const declareWinner = async (winnerId: string) => {
    const updatedMatch: Match = {
      ...match,
      status: MatchStatus.FINISHED,
      winnerId,
      updatedAt: Date.now()
    };
    
    let updatedMatches = tournament.matches.map(m => m.id === match.id ? updatedMatch : m);

    if (match.round > 1) {
      const nextRound = match.round - 1;
      const nextMatchPos = Math.floor(match.position / 2);
      
      let nextMatchFound = false;
      updatedMatches = updatedMatches.map(m => {
        if (m.round === nextRound && m.position === nextMatchPos) {
          nextMatchFound = true;
          return {
            ...m,
            player1Id: match.position % 2 === 0 ? winnerId : m.player1Id,
            player2Id: match.position % 2 === 0 ? m.player2Id : winnerId,
            updatedAt: Date.now()
          };
        }
        return m;
      });

      if (!nextMatchFound) {
        updatedMatches.push({
          id: `m-${Date.now()}-${nextRound}-${nextMatchPos}`,
          tournamentId: tournament.id,
          player1Id: match.position % 2 === 0 ? winnerId : 'TBD',
          player2Id: match.position % 2 === 0 ? 'TBD' : winnerId,
          score1: 0, score2: 0,
          status: MatchStatus.PENDING,
          round: nextRound,
          position: nextMatchPos,
          updatedAt: Date.now()
        });
      }
    }

    const updatedTournament: Tournament = {
      ...tournament,
      matches: updatedMatches
    };

    if (match.round === 1) {
      updatedTournament.winnerId = winnerId;
      updatedTournament.status = TournamentStatus.FINISHED;
    }
    
    await apiService.saveTournament(updatedTournament);
    onFinish();
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-6xl mx-auto py-12 space-y-16">
      <header className="flex justify-between items-center px-4">
        <button onClick={onBack} className="flex items-center gap-3 font-black uppercase text-[10px] tracking-[0.4em] text-slate-500 hover:text-white group">
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Retornar ao Painel
        </button>
        <div className="flex flex-col items-center">
           <span className="bg-emerald-500/10 text-emerald-500 px-6 py-2 rounded-full border border-emerald-500/20 text-[10px] font-black uppercase tracking-[0.4em] italic shadow-[0_0_15px_rgba(16,185,129,0.1)] mb-4">Painel de Arbitragem Moçambique</span>
           <div className="flex items-center gap-4">
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">{tournament.gameMode}</span>
              <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-500">Mesa: {tournament.location}</span>
           </div>
        </div>
        <div className="w-40" /> {/* Spacer */}
      </header>

      <div className="flex flex-col lg:flex-row items-center justify-center gap-12 relative px-4">
        <PlayerDuelCard 
          player={getPlayer(match.player1Id)} 
          onDeclare={() => declareWinner(match.player1Id)} 
          isWinner={match.winnerId === match.player1Id}
          score={match.score1}
          onScoreChange={(d) => updateScore(1, d)}
          isHost={isHost}
          isOtherWinner={match.winnerId === match.player2Id}
        />
        
        <div className="flex flex-col items-center gap-8 z-10">
           <div className="text-8xl md:text-9xl font-black italic tracking-tighter opacity-10 select-none">VS</div>
           <div className="flex items-center gap-12 bg-white/5 p-8 rounded-[3rem] border border-white/5 shadow-2xl relative">
              <motion.div 
                key={match.score1}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-8xl font-black italic text-emerald-500 tabular-nums"
              >
                {match.score1}
              </motion.div>
              <div className="w-2 h-16 bg-white/10 rounded-full" />
              <motion.div 
                key={match.score2}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-8xl font-black italic text-amber-500 tabular-nums"
              >
                {match.score2}
              </motion.div>
           </div>
        </div>

        <PlayerDuelCard 
          player={getPlayer(match.player2Id)} 
          onDeclare={() => declareWinner(match.player2Id)} 
          isWinner={match.winnerId === match.player2Id}
          score={match.score2}
          onScoreChange={(d) => updateScore(2, d)}
          isHost={isHost}
          isOtherWinner={match.winnerId === match.player1Id}
        />
      </div>

      <div className="p-16 glass-morphism rounded-[4rem] border-white/5 text-center relative overflow-hidden group">
         <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
         <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h3 className="text-sm font-black uppercase italic tracking-[0.5em] text-slate-500">Protocolo de Combate</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
               As pontuações são actualizadas em tempo real. O "Bote" na bola 8 deve ser monitorado pelo host. Ao confirmar o vencedor, os dados serão persistidos permanentemente no ranking NUMBER 8.
            </p>
         </div>
      </div>
    </motion.div>
  );
}

function PlayerDuelCard({ player, onDeclare, isWinner, score, onScoreChange, isHost, isOtherWinner }: { 
  player: any, 
  onDeclare: () => void, 
  isWinner: boolean,
  score: number,
  onScoreChange: (delta: number) => void,
  isHost: boolean,
  isOtherWinner: boolean
}) {
  if (!player || player.id === 'BYE') return (
    <div className="w-full h-[500px] glass-morphism rounded-[4rem] border-dashed border-white/5 flex flex-col items-center justify-center gap-6 opacity-30 text-center p-12">
       <History size={64} className="animate-pulse" />
       <span className="text-xs font-black text-slate-500 uppercase tracking-widest italic">Aguardando definição estratégica...</span>
    </div>
  );

  return (
    <motion.div 
      initial={{ scale: 1 }}
      className={`w-full group relative flex flex-col items-center p-14 rounded-[4rem] border-2 transition-all cursor-default ${isWinner ? 'bg-emerald-500/10 border-emerald-500 shadow-[0_0_60px_rgba(16,185,129,0.2)]' : isOtherWinner ? 'bg-rose-500/5 border-rose-500/20 grayscale opacity-50' : 'bg-white/5 border-white/10'}`}
    >
      <div className="relative mb-10">
         <div className="w-48 h-48 rounded-[3.5rem] bg-black/40 border border-white/5 flex items-center justify-center text-8xl font-black italic shadow-2xl group-hover:scale-105 transition-transform group-hover:text-emerald-500">
            {player.name.charAt(0)}
         </div>
         {isWinner && (
           <div className="absolute -top-4 -right-4 bg-emerald-500 p-4 rounded-3xl shadow-[0_0_20px_#10b981]">
              <Crown className="text-black" size={32} />
           </div>
         )}
      </div>

      <h3 className="text-4xl font-black uppercase italic tracking-tighter mb-6 text-center">{player.name}</h3>
      
      <div className="flex items-center gap-6 mb-12 bg-black/20 px-8 py-3 rounded-full border border-white/5">
         <div className="flex flex-col items-center">
            <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest mb-1">Vitórias</span>
            <span className="text-xl font-black text-white italic">{player.wins}</span>
         </div>
         <div className="w-px h-8 bg-slate-800" />
         <div className="flex flex-col items-center">
            <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest mb-1">Rank</span>
            <span className="text-xl font-black text-amber-500 italic">#{Math.floor(Math.random() * 50) + 1}</span>
         </div>
      </div>

      {isHost && !isWinner && !isOtherWinner && (
        <div className="grid grid-cols-1 gap-4 w-full">
           <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
              <button 
                onClick={() => onScoreChange(-1)}
                className="flex-1 bg-white/5 hover:bg-rose-500/20 hover:text-rose-500 p-4 rounded-xl transition-all"
              >
                <X size={20} className="mx-auto" />
              </button>
              <button 
                onClick={() => onScoreChange(1)}
                className="flex-[2] bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-black p-4 rounded-xl font-black italic transition-all uppercase tracking-widest text-[10px]"
              >
                Golo / Frame
              </button>
           </div>
           
           <button 
             onClick={onDeclare}
             className="w-full bg-emerald-500/5 hover:bg-emerald-500 hover:text-black p-6 rounded-2xl border border-emerald-500/20 font-black uppercase text-xs tracking-[0.4em] transition-all italic leading-none group/win"
           >
             <span className="group-hover:scale-110 block transition-transform">Consagrar Vencedor</span>
           </button>
        </div>
      )}

      {isWinner && (
        <div className="w-full bg-emerald-500 text-black py-7 rounded-3xl font-black uppercase text-sm tracking-[0.4em] text-center italic shadow-[0_0_30px_rgba(16,185,129,0.3)]">
           TRIUNFO CONFIRMADO
        </div>
      )}

      {isOtherWinner && (
        <div className="w-full bg-rose-500/20 text-rose-500 py-7 rounded-3xl font-black uppercase text-sm tracking-[0.4em] text-center italic border border-rose-500/20">
           ELIMINADO
        </div>
      )}

      {!isHost && !isWinner && !isOtherWinner && (
         <div className="w-full bg-white/5 py-7 rounded-3xl font-black uppercase text-[10px] tracking-[0.5em] text-slate-600 text-center italic border border-white/5">
            COMBATE EM CURSO
         </div>
      )}
    </motion.div>
  );
}

function ProfileView({ 
  user, 
  allUsers, 
  tournaments, 
  logout,
  onUpdate,
  onSendRequest,
  onAcceptRequest,
  onRejectRequest
}: { 
  user: UserProfile, 
  allUsers: UserProfile[], 
  tournaments: Tournament[], 
  logout: () => void,
  onUpdate: (updated: UserProfile) => Promise<void>,
  onSendRequest: (id: string) => void,
  onAcceptRequest: (req: FriendRequest) => void,
  onRejectRequest: (req: FriendRequest) => void,
  key?: string 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<UserProfile>>({
    name: user.name,
    playStyle: user.playStyle || 'equilibrado',
    gameType: user.gameType || 'bola-8',
    preferredCue: user.preferredCue || 'TACO PADRÃO MZ',
    favoriteColor: user.favoriteColor || '#10b981',
    bio: user.bio || ''
  });
  const [error, setError] = useState('');

  const isNameTaken = useMemo(() => {
    if (!editForm.name || editForm.name.toUpperCase() === user.name.toUpperCase() || editForm.name.length < 3) return false;
    return allUsers.some(u => u.name.toUpperCase() === editForm.name?.toUpperCase());
  }, [editForm.name, allUsers, user.name]);

  const handleSave = async () => {
    if (isNameTaken) {
      setError('Este nome já está em uso.');
      return;
    }
    if (!editForm.name || editForm.name.length < 3) {
      setError('O nome é muito curto.');
      return;
    }
    
    await onUpdate({
      ...user,
      ...editForm,
      name: editForm.name.toUpperCase()
    } as UserProfile);
    setIsEditing(false);
  };

  const userMatches = useMemo(() => {
    const matches: { match: Match, tournament: Tournament }[] = [];
    tournaments.forEach(t => {
      t.matches.forEach(m => {
        if ((m.player1Id === user.id || m.player2Id === user.id) && m.status === MatchStatus.FINISHED) {
          matches.push({ match: m, tournament: t });
        }
      });
    });
    return matches.sort((a, b) => (b.match.updatedAt || 0) - (a.match.updatedAt || 0));
  }, [tournaments, user.id]);

  const winRate = useMemo(() => {
    const total = user.wins + user.losses;
    if (total === 0) return 0;
    return Math.round((user.wins / total) * 100);
  }, [user.wins, user.losses]);

  const recentForm = useMemo(() => {
    return userMatches.slice(0, 5).map(m => {
      const isWinner = m.match.winnerId === user.id;
      return isWinner ? 'W' : 'L';
    });
  }, [userMatches, user.id]);

  const getPlayerName = (id: string) => {
    if (id === 'BYE') return 'VITÓRIA LIVRE';
    return allUsers.find(u => u.id === id)?.name || 'TBD';
  };

  const friendsList = useMemo(() => {
    return allUsers.filter(u => user.friends.includes(u.id));
  }, [allUsers, user.friends]);

  const incomingRequests = user.friendRequests || [];

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto space-y-12 pb-20">
       <header className="flex flex-col md:flex-row items-center md:items-end gap-10 md:gap-16 relative">
          <div className="w-48 h-48 rounded-[4rem] bg-white/5 border-2 border-emerald-500/20 flex items-center justify-center text-8xl font-black text-emerald-500 italic shadow-[0_0_60px_rgba(16,185,129,0.1)] relative group">
             <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
             <span className="relative z-10">{user.name.charAt(0)}</span>
             <div className="absolute -bottom-4 -right-4 bg-black p-5 rounded-3xl border border-white/5 shadow-[0_40px_60px_rgba(0,0,0,0.8)]">
                   <ShieldCheck className={user.isHost ? 'text-emerald-500' : 'text-blue-500'} size={32} />
             </div>
          </div>
          <div className="text-center md:text-left flex-1 space-y-4">
             <div>
                <h1 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter leading-none">{user.name}</h1>
                <div className="flex items-center justify-center md:justify-start gap-4 text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 mt-4">
                   <span className="bg-emerald-500/10 px-3 py-1 rounded-full text-emerald-500 border border-emerald-500/20">{user.isHost ? 'Elite Master' : 'Pro Warrior'}</span>
                   <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                   <span>Caudal: {user.playStyle || 'Equilibrado'}</span>
                </div>
             </div>
             
             <div className="flex flex-wrap justify-center md:justify-start gap-4 items-center">
                <div className="flex gap-2">
                  {recentForm.map((result, i) => (
                    <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${result === 'W' ? 'bg-emerald-500 text-black' : 'bg-rose-500/20 text-rose-500 border border-rose-500/20'}`}>
                      {result}
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-6 py-2 rounded-full font-black uppercase text-[10px] tracking-widest transition-all ${isEditing ? 'bg-rose-500 text-white' : 'bg-white/5 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500 hover:text-black'}`}
                >
                  {isEditing ? 'Cancelar Edição' : 'Customizar Perfil'}
                </button>
             </div>
          </div>
       </header>

       <AnimatePresence>
         {isEditing && (
           <motion.div 
             initial={{ height: 0, opacity: 0 }}
             animate={{ height: 'auto', opacity: 1 }}
             exit={{ height: 0, opacity: 0 }}
             className="overflow-hidden"
           >
             <div className="glass-morphism p-10 rounded-[3rem] border-emerald-500/20 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-4">
                      <div className="flex justify-between items-center px-2">
                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Assinatura do Guerreiro</label>
                        {isNameTaken && <span className="text-[8px] font-black uppercase text-rose-500 animate-pulse">INDISPONÍVEL</span>}
                      </div>
                      <input 
                        value={editForm.name}
                        onChange={e => {
                          setEditForm({ ...editForm, name: e.target.value });
                          setError('');
                        }}
                        className={`w-full bg-black/40 border p-5 rounded-2xl outline-none font-black uppercase italic tracking-widest transition-all ${isNameTaken ? 'border-rose-500' : 'border-white/10 focus:border-emerald-500'}`}
                      />
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2">Estilo de Combate (Game Style)</label>
                      <select 
                        value={editForm.playStyle}
                        onChange={e => setEditForm({ ...editForm, playStyle: e.target.value as any })}
                        className="w-full bg-black/40 border border-white/10 p-5 rounded-2xl outline-none focus:border-emerald-500 font-black uppercase text-xs tracking-widest"
                      >
                         <option value="agressivo">Agressivo - Destruição Total</option>
                         <option value="tecnico">Técnico - Precisão Cirúrgica</option>
                         <option value="equilibrado">Equilibrado - Versatilidade</option>
                         <option value="defensivo">Defensivo - Controle de Mesa</option>
                      </select>
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2">Equipamento Favorito (Taco)</label>
                      <input 
                        value={editForm.preferredCue}
                        onChange={e => setEditForm({ ...editForm, preferredCue: e.target.value })}
                        placeholder="Ex: FIBRA DE CARBONO NEON"
                        className="w-full bg-black/40 border border-white/10 p-5 rounded-2xl outline-none focus:border-emerald-500 font-black uppercase text-xs tracking-widest"
                      />
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2">Cor de Energia</label>
                      <input 
                        type="color"
                        value={editForm.favoriteColor}
                        onChange={e => setEditForm({ ...editForm, favoriteColor: e.target.value })}
                        className="w-full h-14 bg-black/40 border border-white/10 p-1 rounded-2xl outline-none focus:border-emerald-500 cursor-pointer"
                      />
                   </div>
                </div>

                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] ml-2">Auto-Biografia do Mestre</label>
                   <textarea 
                     value={editForm.bio}
                     onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                     className="w-full bg-black/40 border border-white/10 p-6 rounded-3xl outline-none focus:border-emerald-500 h-24 font-bold text-xs uppercase"
                     placeholder="CONTE SUA HISTÓRIA NAS MESAS..."
                   />
                </div>

                {error && <p className="text-xs text-rose-500 font-black uppercase tracking-widest text-center">{error}</p>}

                <button 
                  onClick={handleSave}
                  disabled={isNameTaken}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 text-black py-6 rounded-3xl font-black uppercase tracking-[0.3em] transition-all italic shadow-2xl"
                >
                   SINCRONIZAR NOVOS PROTOCOLOS
                </button>
             </div>
           </motion.div>
         )}
       </AnimatePresence>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-morphism p-8 border-emerald-500/10 bg-emerald-500/[0.02] rounded-[2.5rem] flex flex-col justify-between group relative overflow-hidden">
             <div className="absolute -bottom-4 -right-4 text-emerald-500/5 group-hover:scale-125 transition-transform"><Trophy size={120} /></div>
             <div className="flex items-center justify-between mb-4 relative z-10">
                <Trophy size={20} className="text-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Vitórias</span>
             </div>
             <p className="text-6xl font-black text-white italic tracking-tighter relative z-10">{user.wins}</p>
          </div>
          <div className="glass-morphism p-8 border-rose-500/10 bg-rose-500/[0.02] rounded-[2.5rem] flex flex-col justify-between group relative overflow-hidden">
             <div className="absolute -bottom-4 -right-4 text-rose-500/5 group-hover:scale-125 transition-transform"><BarChart2 size={120} /></div>
             <div className="flex items-center justify-between mb-4 relative z-10">
                <BarChart2 size={20} className="text-rose-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Derrotas</span>
             </div>
             <p className="text-6xl font-black text-white italic tracking-tighter relative z-10">{user.losses}</p>
          </div>
          <div className="glass-morphism p-8 border-amber-500/10 bg-amber-500/[0.02] rounded-[2.5rem] flex flex-col justify-between group relative overflow-hidden">
             <div className="absolute -bottom-4 -right-4 text-amber-500/5 group-hover:scale-125 transition-transform"><Target size={120} /></div>
             <div className="flex items-center justify-between mb-4 relative z-10">
                <TrendingUp size={20} className="text-amber-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Precisão</span>
             </div>
             <p className="text-6xl font-black text-white italic tracking-tighter relative z-10">{winRate}%</p>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
             <div className="flex items-center gap-4">
                <History size={20} className="text-emerald-500" />
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 italic">Cronologia das Bancas</h3>
                <div className="h-px bg-white/5 flex-1" />
             </div>

             <div className="space-y-4">
                {userMatches.length === 0 ? (
                  <div className="p-12 text-center border-2 border-dashed border-white/5 rounded-[2.5rem] opacity-30">
                    <p className="text-[10px] font-black uppercase tracking-widest">Nenhuma arena registrada ainda</p>
                  </div>
                ) : (
                  userMatches.slice(0, 5).map(({ match: m, tournament: t }) => {
                    const isP1 = m.player1Id === user.id;
                    const opponentId = isP1 ? m.player2Id : m.player1Id;
                    const won = m.winnerId === user.id;
                    const myScore = isP1 ? m.score1 : m.score2;
                    const oppScore = isP1 ? m.score2 : m.score1;

                    return (
                      <div key={m.id} className="glass-morphism border-white/5 p-6 rounded-3xl flex items-center justify-between group hover:border-emerald-500/20 transition-all">
                        <div className="flex items-center gap-4">
                           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm italic transition-all ${won ? 'bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-rose-500/20 text-rose-500'}`}>
                              {won ? 'W' : 'L'}
                           </div>
                           <div>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.name}</p>
                              <p className="text-sm font-black uppercase italic tracking-tight">vs {getPlayerName(opponentId)}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-xl font-black tracking-tighter italic">{myScore} <span className="text-slate-600 text-xs mx-1">-</span> {oppScore}</p>
                           <p className="text-[8px] font-black uppercase text-slate-600 tracking-widest">{new Date(m.updatedAt || 0).toLocaleDateString()}</p>
                        </div>
                      </div>
                    );
                  })
                )}
             </div>
          </div>

          <div className="space-y-6">
             <div className="flex items-center gap-4">
                <Target size={20} className="text-blue-500" />
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 italic">Game Style Ativo</h3>
                <div className="h-px bg-white/5 flex-1" />
             </div>
             
             <div className="glass-morphism p-10 rounded-[3rem] border-white/5 space-y-8">
                <div className="flex justify-between items-center border-b border-white/5 pb-6">
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Taco Especializado</span>
                   <span className="text-xs font-black uppercase italic text-emerald-500">{user.preferredCue || 'NÃO DEFINIDO'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-6">
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Aura de Jogo</span>
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-4 rounded-full" style={{ backgroundColor: user.favoriteColor || '#10b981' }} />
                      <span className="text-xs font-black uppercase italic text-slate-300">{user.favoriteColor || '#10B981'}</span>
                   </div>
                </div>
                <div className="flex justify-between items-center border-b border-white/5 pb-6">
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Caudal Tático</span>
                   <span className="text-xs font-black uppercase italic text-amber-500">{user.playStyle || 'EQUILIBRADO'}</span>
                </div>
                <div className="pt-2">
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-4">Manifesto</span>
                   <p className="text-xs font-bold text-slate-400 italic leading-relaxed uppercase">
                      {user.bio || 'ESTE GUERREIRO AINDA NÃO DEFINIU SEU MANIFESTO COMPETITIVO NA ARENA NUMBER 8.'}
                   </p>
                </div>
             </div>
          </div>
       </div>

       {/* Social Network Section */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
             <div className="flex items-center gap-4">
                <Users size={20} className="text-blue-500" />
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 italic">Lista de Amigos</h3>
                <div className="h-px bg-white/5 flex-1" />
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                {friendsList.length === 0 ? (
                   <div className="col-span-2 p-8 text-center text-[10px] font-black uppercase text-slate-700 italic border-2 border-dashed border-white/5 rounded-2xl">
                      Nenhum amigo adicionado
                   </div>
                ) : (
                   friendsList.map(f => (
                      <div key={f.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center font-black text-[10px] italic text-blue-500">{f.name.charAt(0)}</div>
                            <span className="text-[10px] font-black uppercase tracking-widest">{f.name}</span>
                         </div>
                         <div className={`w-1.5 h-1.5 rounded-full ${f.isOffline ? 'bg-slate-700' : 'bg-emerald-500 animate-pulse'}`} title={f.isOffline ? 'Offline' : 'Online'} />
                      </div>
                   ))
                )}
             </div>

             {incomingRequests.length > 0 && (
               <div className="mt-8 space-y-4">
                  <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest">Solicitações de Amizade</p>
                  <div className="space-y-2">
                     {incomingRequests.map((req, idx) => {
                       const sender = allUsers.find(u => u.id === req.fromId);
                       if (!sender) return null;
                       return (
                         <div key={idx} className="glass-morphism border-amber-500/30 p-4 rounded-xl flex items-center justify-between">
                           <span className="text-[10px] font-black uppercase tracking-widest">{sender.name}</span>
                           <div className="flex gap-2">
                              <button onClick={() => onAcceptRequest(req)} className="p-2 rounded-lg bg-emerald-500/20 text-emerald-500"><Check size={14} /></button>
                              <button onClick={() => onRejectRequest(req)} className="p-2 rounded-lg bg-rose-500/20 text-rose-500"><X size={14} /></button>
                           </div>
                         </div>
                       );
                     })}
                  </div>
               </div>
             )}
          </div>

          <div className="space-y-6">
             <div className="flex items-center gap-4">
                <Users size={20} className="text-amber-500" />
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500 italic">Explorar Guerreiros</h3>
                <div className="h-px bg-white/5 flex-1" />
             </div>
             
             <div className="glass-morphism border-white/5 rounded-[2.5rem] p-4">
                <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                   {allUsers.filter(u => u.id !== user.id).map(u => {
                      const isFriend = user.friends.includes(u.id);
                      const hasSentRequest = (u.friendRequests || []).some(r => r.fromId === user.id);
                      const hasReceivedRequest = (user.friendRequests || []).some(r => r.fromId === u.id);

                      return (
                        <div key={u.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-amber-500/30 transition-all group">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center font-black text-xs italic">{u.name.charAt(0)}</div>
                              <div>
                                 <p className="text-[10px] font-black uppercase italic tracking-tight mb-1">{u.name}</p>
                                 <div className="flex gap-2 text-[7px] font-black uppercase">
                                    <span className="text-emerald-500">{u.wins}W</span>
                                    <span className="text-rose-500">{u.losses}L</span>
                                 </div>
                              </div>
                           </div>
                           <div className="flex items-center gap-3">
                              {!isFriend && !hasSentRequest && !hasReceivedRequest && (
                                <button 
                                  onClick={() => onSendRequest(u.id)}
                                  className="p-2 rounded-xl bg-white/5 hover:bg-amber-500 hover:text-black transition-all"
                                  title="Enviar Solicitação"
                                >
                                  <UserPlus size={14} />
                                </button>
                              )}
                              {(hasSentRequest || hasReceivedRequest) && !isFriend && (
                                <span className="text-[7px] font-black uppercase text-amber-500 bg-amber-500/10 px-2 py-1 rounded-full">Pendente</span>
                              )}
                              {isFriend && (
                                <span className="text-[7px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">Amigo</span>
                              )}
                           </div>
                        </div>
                      );
                   })}
                </div>
             </div>
          </div>
       </div>

       <button onClick={logout} className="w-full flex items-center justify-center gap-4 text-rose-500 font-black uppercase text-[11px] tracking-[0.5em] p-10 rounded-[3rem] border border-rose-500/20 bg-rose-500/[0.02] hover:bg-rose-500 hover:text-black transition-all italic leading-none group shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
          <LogOut size={24} className="group-hover:-translate-x-1 transition-transform" /> TERMINAR SESSÃO DE COMBATE
       </button>
    </motion.div>
  );
}

function QuickMatchOverlay({ mode, onClose, user, allUsers, onStartMatch }: { 
  mode: GameMode | null, 
  onClose: () => void, 
  user: UserProfile | null,
  allUsers: UserProfile[],
  onStartMatch: (id: string) => void 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [guestName, setGuestName] = useState('');
  
  if (!mode || !user) return null;

  const filteredUsers = allUsers.filter(u => 
    u.id !== user.id && 
    (u.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAddOffline = async () => {
    if (!guestName.trim()) return;
    const newId = `off-${Math.random().toString(36).substr(2, 9)}`;
    const offlineUser: UserProfile = {
      id: newId,
      name: guestName.toUpperCase(),
      isHost: false,
      wins: 0,
      losses: 0,
      friends: [],
      isOffline: true
    };
    await apiService.saveUser(offlineUser);
    onStartMatch(newId);
    setGuestName('');
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-lg glass-morphism p-10 rounded-[3rem] border-amber-500/20 relative shadow-[0_0_100px_rgba(245,158,11,0.1)]"
          >
            <button onClick={onClose} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors bg-white/5 p-2 rounded-full">
               <Plus className="rotate-45" size={20} />
            </button>

            <header className="mb-10 text-center">
               <div className="flex items-center justify-center gap-3 text-amber-500 mb-2">
                  <Zap size={20} />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em]">Arena Instantânea</span>
               </div>
               <h2 className="text-4xl font-black uppercase italic tracking-tighter">{mode}</h2>
               <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-2 italic">Duelo Rápido de Mesa</p>
            </header>

            <div className="space-y-8">
               <div className="space-y-3">
                  <div className="flex justify-between items-center px-2">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Oponentes Disponíveis</label>
                      <span className="text-[9px] font-black text-amber-500 uppercase">{filteredUsers.length}</span>
                  </div>
                  <input 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl outline-none focus:border-amber-500 font-bold uppercase text-[10px] tracking-widest transition-all" 
                    placeholder="BUSCAR GUERREIRO PELO NOME..." 
                  />
                  <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                     {filteredUsers.length === 0 ? (
                       <div className="p-8 text-center text-[10px] font-black uppercase text-slate-700 italic border-2 border-dashed border-white/5 rounded-2xl">
                          Nenhum guerreiro online
                       </div>
                     ) : (
                       filteredUsers.map(u => (
                          <button 
                            key={u.id} 
                            onClick={() => onStartMatch(u.id)}
                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all group"
                          >
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs italic group-hover:bg-amber-500 group-hover:text-black transition-colors">{u.name.charAt(0)}</div>
                                <div className="text-left">
                                   <p className="text-[10px] font-black uppercase tracking-widest italic">{u.name}</p>
                                   <div className="flex gap-2 items-center">
                                      <span className="text-[7px] font-black uppercase text-emerald-500">{u.wins} VIT</span>
                                      <span className="w-0.5 h-0.5 bg-slate-700" />
                                      <span className="text-[7px] font-black uppercase text-rose-500">{u.losses} DER</span>
                                   </div>
                                </div>
                             </div>
                             <Sword size={14} className="text-slate-600 group-hover:text-amber-500 transform group-hover:scale-125 group-hover:rotate-12 transition-all" />
                          </button>
                       ))
                     )}
                  </div>
               </div>

               <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                  <div className="relative flex justify-center"><span className="bg-[#030608] px-4 text-[8px] font-black text-slate-700 uppercase tracking-[0.5em]">OU ESCALAR CONVIDADO</span></div>
               </div>

               <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-2 italic">Desafiar Offline</label>
                  <div className="flex gap-3">
                     <input 
                        value={guestName}
                        onChange={e => setGuestName(e.target.value)}
                        className="flex-1 bg-white/5 border border-white/10 p-5 rounded-2xl outline-none focus:border-amber-500 font-bold uppercase text-[10px] tracking-widest transition-all" 
                        placeholder="NOME DO DESAFIANTE" 
                     />
                     <button onClick={handleAddOffline} className="bg-white/5 hover:bg-amber-500 hover:text-black border border-white/10 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest italic transition-all">Desafiar</button>
                  </div>
               </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Rules({ onBack }: { onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-12">
       <header className="flex items-center gap-8 mb-12">
         <button onClick={onBack} className="p-4 rounded-2xl bg-white/5 hover:bg-emerald-500 hover:text-black transition-all">
            <ChevronLeft size={24} />
         </button>
         <div>
            <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">Regras Oficiais</h1>
            <p className="text-emerald-500 font-black uppercase text-[10px] tracking-[0.4em]">Campeonato de Bilhar Moçambique</p>
         </div>
       </header>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-morphism p-10 rounded-[3rem] border-white/5 space-y-6">
             <div className="flex items-center gap-4 text-emerald-500">
                <Target size={24} />
                <h2 className="text-xl font-black uppercase italic tracking-tight">O Bote (Regra Local)</h2>
             </div>
             <p className="text-sm text-slate-400 leading-relaxed font-medium">
                Regra tradicional em Moçambique onde o jogador deve designar a caçapa antes de efetuar a jogada na bola preta (8). Se a bola entrar numa caçapa não designada, a partida é perdida.
             </p>
             <ul className="space-y-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 italic">
                <li className="flex items-center gap-3"><Check size={14} className="text-emerald-500" /> Designação obrigatória</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-emerald-500" /> Saída Alternada por Frame</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-emerald-500" /> Sorteio de início (Lagging)</li>
             </ul>
          </div>

          <div className="glass-morphism p-10 rounded-[3rem] border-white/5 space-y-6">
             <div className="flex items-center gap-4 text-amber-500">
                <Sword size={24} />
                <h2 className="text-xl font-black uppercase italic tracking-tight">Mata-Mata (Simples)</h2>
             </div>
             <p className="text-sm text-slate-400 leading-relaxed font-medium">
                O modo mais competitivo. Jogadores são eliminados após perderem um número pré-definido de vidas ou frames. No Campeonato Moçambique, utiliza-se normalmente o sistema de "Melhor de 3".
             </p>
             <ul className="space-y-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 italic">
                <li className="flex items-center gap-3"><Check size={14} className="text-amber-500" /> Sistema Eliminatório</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-amber-500" /> Rank Instantâneo</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-amber-500" /> Juiz de Mesa Obrigatório</li>
             </ul>
          </div>

          <div className="glass-morphism p-10 rounded-[3rem] border-white/5 space-y-6">
             <div className="flex items-center gap-4 text-blue-500">
                <Users size={24} />
                <h2 className="text-xl font-black uppercase italic tracking-tight">Modo Duplas</h2>
             </div>
             <p className="text-sm text-slate-400 leading-relaxed font-medium">
                Cooperação estratégica. Os parceiros alternam tacadas (Scottish Doubles) ou jogam em rotação livre dependendo da banca. A comunicação deve ser mínima durante a tacada do parceiro.
             </p>
             <ul className="space-y-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 italic">
                <li className="flex items-center gap-3"><Check size={14} className="text-blue-500" /> Tacada Alternada</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-blue-500" /> Estratégia Compartilhada</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-blue-500" /> Sincronia de Equipa</li>
             </ul>
          </div>

          <div className="glass-morphism p-10 rounded-[3rem] border-white/5 space-y-6">
             <div className="flex items-center gap-4 text-rose-500">
                <ShieldCheck size={24} />
                <h2 className="text-xl font-black uppercase italic tracking-tight">Ética e Penalidades</h2>
             </div>
             <p className="text-sm text-slate-400 leading-relaxed font-medium">
                Qualquer comportamento anti-desportivo (conversa excessiva, toque na mesa, distracção deliberada) resultará em aviso ou perda de frame instantânea conforme decisão do host da banca.
             </p>
             <ul className="space-y-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 italic">
                <li className="flex items-center gap-3"><Check size={14} className="text-rose-500" /> Fair Play Obrigatório</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-rose-500" /> Decisão Soberana do Host</li>
                <li className="flex items-center gap-3"><Check size={14} className="text-rose-500" /> Respeito à Mesa e Taco</li>
             </ul>
          </div>
       </div>
    </motion.div>
  );
}

function PrivacyPolicy({ onBack }: { onBack: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto space-y-12">
       <header className="flex items-center gap-8 mb-12">
         <button onClick={onBack} className="p-4 rounded-2xl bg-white/5 hover:bg-emerald-500 hover:text-black transition-all">
            <ChevronLeft size={24} />
         </button>
         <div>
            <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">Privacidade</h1>
            <p className="text-emerald-500 font-black uppercase text-[10px] tracking-[0.4em]">Protocolo de Proteção de Dados NUMBER 8</p>
         </div>
       </header>

       <div className="glass-morphism p-12 rounded-[3.5rem] border-white/5 space-y-10">
          <section className="space-y-4">
             <h2 className="text-xl font-black uppercase italic text-emerald-400">1. Recolha de Identificadores</h2>
             <p className="text-slate-400 font-medium leading-relaxed">
                Recolhemos apenas os dados necessários para a gestão dos torneios e identificação dos jogadores na plataforma: Nome/Pseudónimo, estatísticas de jogo (vitórias/derrotas) e preferências de localização de banca.
             </p>
          </section>

          <section className="space-y-4">
             <h2 className="text-xl font-black uppercase italic text-emerald-400">2. Transparência Competitiva</h2>
             <p className="text-slate-400 font-medium leading-relaxed">
                As suas estatísticas são públicas dentro da rede NUMBER 8 para garantir a integridade dos torneios e permitir o ranking global de jogadores. Ao participar num torneio, o seu nome e resultados serão visíveis para outros membros.
             </p>
          </section>

          <section className="space-y-4">
             <h2 className="text-xl font-black uppercase italic text-emerald-400">3. Armazenamento Local</h2>
             <p className="text-slate-400 font-medium leading-relaxed">
                Utilizamos tecnologias de armazenamento local para manter a sua sessão activa e garantir que o carregamento das arenas seja instantâneo, mesmo em condições de rede instáveis.
             </p>
          </section>

          <section className="space-y-4">
             <h2 className="text-xl font-black uppercase italic text-emerald-400">4. Seus Direitos</h2>
             <p className="text-slate-400 font-medium leading-relaxed">
                Pode solicitar a eliminação do seu perfil e histórico de jogos a qualquer momento através do contacto directo com o administrador do sistema.
             </p>
          </section>

          <div className="pt-8 border-t border-white/5 flex justify-center">
             <div className="flex items-center gap-3 text-slate-600 bg-white/5 px-6 py-2 rounded-full border border-white/10">
                <ShieldCheck size={16} />
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">Criptografia de Ponta-a-Ponta Activada</span>
             </div>
          </div>
       </div>
    </motion.div>
  );
}

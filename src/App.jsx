import React, { useState, useEffect } from 'react';
import { 
  Menu, X, Home, BookOpen, HelpCircle, Activity, ChevronRight, ChevronLeft, 
  Stethoscope, Award, ArrowRight, User, Lock, Mail, Settings, Edit, Trash2, 
  Plus, LogOut 
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { 
  getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, query 
} from 'firebase/firestore';
import { 
  getAuth, signInAnonymously, onAuthStateChanged 
} from 'firebase/auth';

// --- CONFIGURAÇÃO DO FIREBASE (Extraída da sua imagem) ---
const firebaseConfig = {
  apiKey: "AIzaSyBV6UiMXY5EE8cArast3lZ8rwZ3tZyPy6M",
  authDomain: "lapcit-site.firebaseapp.com",
  projectId: "lapcit-site",
  storageBucket: "lapcit-site.firebasestorage.app",
  messagingSenderId: "656737620014",
  appId: "1:656737620014:web:391e112b8ca33a62034fbf"
};

// Inicialização segura dos serviços
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

// Identificador para o caminho do banco de dados no Canvas
const cleanAppId = 'lapcit-unochapeco';

const theme = {
  primary: '#5295A5', 
  primaryDark: '#3A707D',
  primaryLight: '#E6F0F2',
};

// Ícone do Instagram em SVG
const InstagramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [fbUser, setFbUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [adminRole, setAdminRole] = useState(null);

  const [news, setNews] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [workImages, setWorkImages] = useState([]);

  // 1. Processo de Autenticação (Obrigatório para segurança do Firebase)
  useEffect(() => {
    const startAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Erro Auth:", err.message);
      }
    };
    
    startAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      if (user) setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // 2. Ouvintes de Dados (Lê as notícias e quizzes do Google em tempo real)
  useEffect(() => {
    if (!isAuthReady || !fbUser) return;

    // Caminhos das coleções: artifacts/lapcit-unochapeco/public/data/{coleção}
    const newsRef = collection(db, 'artifacts', cleanAppId, 'public', 'data', 'news');
    const quizRef = collection(db, 'artifacts', cleanAppId, 'public', 'data', 'quizzes');
    const workRef = collection(db, 'artifacts', cleanAppId, 'public', 'data', 'workImages');

    const unsubNews = onSnapshot(newsRef, (s) => setNews(s.docs.map(d => ({ ...d.data(), id: d.id }))));
    const unsubQuiz = onSnapshot(quizRef, (s) => setQuizzes(s.docs.map(d => ({ ...d.data(), id: d.id }))));
    const unsubWork = onSnapshot(workRef, (s) => setWorkImages(s.docs.map(d => ({ ...d.data(), id: d.id }))));

    return () => { unsubNews(); unsubQuiz(); unsubWork(); };
  }, [isAuthReady, fbUser]);

  const navigateTo = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-50 shadow-md" style={{ backgroundColor: theme.primary }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center cursor-pointer group" onClick={() => navigateTo('home')}>
              <div className="bg-white p-1 rounded-full overflow-hidden h-14 w-14 flex items-center justify-center relative shadow-sm border-2 border-white group-hover:scale-105 transition-transform">
                <img src="/image_0939c2.png" alt="Logo" className="h-full w-full object-cover" onError={(e) => e.target.style.display = 'none'} />
                <Activity size={28} style={{ color: theme.primary }} />
              </div>
              <div className="ml-3 text-white">
                <h1 className="font-black text-xl leading-tight tracking-tighter">LAPCIT</h1>
                <p className="text-[10px] text-white/80 hidden sm:block font-bold tracking-widest uppercase opacity-70">Unochapecó</p>
              </div>
            </div>

            <nav className="hidden md:flex space-x-6">
              <NavItem label="Início" icon={<Home size={14}/>} active={activeTab === 'home'} onClick={() => navigateTo('home')} />
              <NavItem label="Quizzes" icon={<HelpCircle size={14}/>} active={activeTab === 'quiz'} onClick={() => navigateTo('quiz')} />
              <NavItem label="Notícias" icon={<BookOpen size={14}/>} active={activeTab === 'news'} onClick={() => navigateTo('news')} />
              {adminRole === 'admin' && <NavItem label="Admin" icon={<Settings size={14}/>} active={activeTab === 'admin'} onClick={() => navigateTo('admin')} />}
              {!adminRole ? (
                <NavItem label="Login" icon={<User size={14}/>} active={activeTab === 'login'} onClick={() => navigateTo('login')} />
              ) : (
                <button onClick={() => setAdminRole(null)} className="text-white/70 hover:text-white flex items-center gap-1 text-[10px] font-black uppercase transition-all">
                  <LogOut size={14} /> Sair
                </button>
              )}
            </nav>

            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden text-white p-2">
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {activeTab === 'home' && <HomeView onNavigate={navigateTo} workImages={workImages} />}
        {activeTab === 'quiz' && <QuizView quizzes={quizzes} />}
        {activeTab === 'news' && <NewsView news={news} />}
        {activeTab === 'login' && <LoginView onLogin={(role) => { setAdminRole(role); navigateTo(role === 'admin' ? 'admin' : 'home'); }} />}
        {activeTab === 'admin' && adminRole === 'admin' && <AdminView news={news} quizzes={quizzes} workImages={workImages} fbUser={fbUser} />}
      </main>

      <footer className="text-white py-12 mt-12" style={{ backgroundColor: theme.primaryDark }}>
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Activity size={32} className="mx-auto mb-4 opacity-20" />
          <h2 className="text-xl font-bold mb-2 uppercase tracking-tighter">LAPCIT Unochapecó</h2>
          <div className="flex justify-center mt-8">
            <a href="https://www.instagram.com/lapcit.unochapeco/" target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 bg-white/10 px-8 py-3 rounded-full border border-white/20 hover:bg-white/20 transition-all shadow-lg group">
              <InstagramIcon />
              <span className="font-black text-xs uppercase tracking-widest">@lapcit.unochapeco</span>
            </a>
          </div>
          <div className="mt-12 pt-8 border-t border-white/10 text-[10px] text-white/30 uppercase tracking-widest font-bold">
            &copy; {new Date().getFullYear()} LAPCIT. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- SUB-COMPONENTES DE VISUALIZAÇÃO ---

function HomeView({ onNavigate, workImages }) {
  const [idx, setIdx] = useState(0);
  const next = () => setIdx(i => (i === workImages.length - 1 ? 0 : i + 1));
  const prev = () => setIdx(i => (i === 0 ? workImages.length - 1 : i - 1));

  return (
    <div className="animate-in fade-in duration-1000">
      <section className="py-24 px-4 text-center relative overflow-hidden" style={{ backgroundColor: theme.primaryLight }}>
        <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter" style={{ color: theme.primaryDark }}>LAPCIT</h1>
        <p className="max-w-xl mx-auto text-lg text-gray-500 mb-12 font-medium tracking-tight">Excelência em Pneumologia e Cirurgia Torácica na Unochapecó.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button onClick={() => onNavigate('quiz')} className="bg-[#5295A5] text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Testar Quizzes</button>
          <button onClick={() => onNavigate('news')} className="bg-white text-gray-800 px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl border border-gray-100 hover:scale-105 transition-all">Ler Notícias</button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto py-24 px-6 grid md:grid-cols-3 gap-10">
        <FeatureCard title="Ensino" desc="Aulas e discussões clínicas semanais para formação de excelência." icon={<Award size={24}/>}/>
        <FeatureCard title="Extensão" desc="Projetos voltados para a comunidade e saúde pública regional." icon={<Activity size={24}/>}/>
        <FeatureCard title="Pesquisa" desc="Produção científica de alto nível baseada em evidências." icon={<Stethoscope size={24}/>}/>
      </section>

      {workImages.length > 0 && (
        <section className="max-w-5xl mx-auto py-16 px-6">
          <h2 className="text-2xl font-black mb-10 text-center uppercase tracking-widest text-gray-300">Nossas Atividades:</h2>
          <div className="relative h-[30rem] rounded-[3.5rem] overflow-hidden shadow-2xl group border-8 border-white">
            <div className="absolute inset-0 bg-cover bg-center transition-all duration-1000 group-hover:scale-105" style={{ backgroundImage: `url(${workImages[idx]?.image})` }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
            </div>
            <div className="absolute bottom-10 left-10 right-10 text-white">
              <p className="text-2xl font-black border-l-8 pl-6 border-[#E6F0F2] drop-shadow-md tracking-tight">{workImages[idx]?.description}</p>
            </div>
            <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 p-4 rounded-full text-white backdrop-blur-md hover:bg-white/30 transition-all"><ChevronLeft /></button>
            <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 p-4 rounded-full text-white backdrop-blur-md hover:bg-white/30 transition-all"><ChevronRight /></button>
          </div>
        </section>
      )}
    </div>
  );
}

function QuizView({ quizzes }) {
  const [curr, setCurr] = useState(0);
  const [ans, setAns] = useState(null);
  const [show, setShow] = useState(false);

  if (quizzes.length === 0) return <div className="p-20 text-center opacity-30 font-black uppercase tracking-widest italic animate-pulse">Nenhum quiz publicado...</div>;

  return (
    <div className="max-w-2xl mx-auto py-20 px-6 animate-in slide-in-from-bottom-10 duration-500">
      <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-gray-100">
        <h2 className="text-2xl font-black mb-10 text-gray-800 leading-tight">{quizzes[curr].question}</h2>
        <div className="space-y-3">
          {quizzes[curr].options.map((opt, i) => (
            <button key={i} disabled={show} onClick={() => setAns(i)} className={`w-full text-left p-5 rounded-2xl border-2 transition-all font-bold ${ans === i ? 'border-[#5295A5] bg-[#E6F0F2] text-[#3A707D]' : 'border-gray-50 hover:border-gray-200'}`}>
              <span className="opacity-40 mr-2">{String.fromCharCode(65 + i)})</span> {opt}
            </button>
          ))}
        </div>
        {ans !== null && !show && <button onClick={() => setShow(true)} className="mt-10 w-full bg-[#5295A5] text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl">Verificar</button>}
        {show && (
          <div className="mt-10 p-6 rounded-3xl bg-gray-50 border border-gray-100 animate-in zoom-in-95">
            <p className="font-black text-lg mb-2">{ans === quizzes[curr].correctAnswer ? '✅ Correto!' : '❌ Incorreto'}</p>
            <p className="text-sm text-gray-500 mb-6 italic">{quizzes[curr].explanation}</p>
            <button onClick={() => { setCurr((curr + 1) % quizzes.length); setAns(null); setShow(false); }} className="px-8 py-3 bg-gray-800 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Próximo</button>
          </div>
        )}
      </div>
    </div>
  );
}

function NewsView({ news }) {
  if (news.length === 0) return <div className="p-20 text-center opacity-30 font-black uppercase tracking-widest italic animate-pulse">Aguardando notícias...</div>;
  return (
    <div className="max-w-7xl mx-auto py-20 px-6 grid md:grid-cols-3 gap-10">
      {news.map(n => (
        <div key={n.id} className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-50 hover:shadow-2xl transition-all group">
          <div className="h-56 w-full overflow-hidden">
            <img src={n.image} className="h-full w-full object-cover group-hover:scale-110 transition-all duration-700" alt="" />
          </div>
          <div className="p-8">
            <span className="text-[10px] font-black uppercase text-[#5295A5] tracking-widest">{n.category}</span>
            <h3 className="text-xl font-black mt-2 mb-4 leading-tight line-clamp-2">{n.title}</h3>
            <p className="text-gray-500 text-sm mb-8 line-clamp-3 leading-relaxed">{n.excerpt}</p>
            <button className="text-[#5295A5] font-black text-[10px] uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">Ler mais <ChevronRight size={12} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function LoginView({ onLogin }) {
  const [email, setEmail] = useState('');
  return (
    <div className="max-w-md mx-auto py-24 px-6">
      <form onSubmit={e => { e.preventDefault(); onLogin(email === 'admin@lapcit.com' ? 'admin' : 'member'); }} className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-gray-100 animate-in zoom-in-95">
        <h2 className="text-3xl font-black mb-10 text-center text-gray-800 tracking-tighter">Login Académico</h2>
        <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 border-2 border-gray-100 rounded-2xl focus:border-[#5295A5] outline-none mb-4 font-bold text-sm" required />
        <input type="password" placeholder="Senha" className="w-full p-4 border-2 border-gray-100 rounded-2xl focus:border-[#5295A5] outline-none mb-8" required />
        <button className="w-full bg-[#5295A5] text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Entrar</button>
      </form>
    </div>
  );
}

// --- PAINEL DE ADMINISTRAÇÃO ---

function AdminView({ news, quizzes, workImages, fbUser }) {
  const [tab, setTab] = useState('news');
  const [load, setLoad] = useState(false);

  const add = async (c, data) => {
    if (!fbUser) return alert("Erro de autenticação.");
    setLoad(true);
    try {
      const colRef = collection(db, 'artifacts', cleanAppId, 'public', 'data', c);
      await addDoc(colRef, { ...data, date: new Date().toLocaleDateString('pt-BR') });
      alert("✅ Guardado no Google Cloud!");
    } catch (e) { 
      console.error(e);
      alert("❌ Erro ao gravar. Ativou o Acesso Anónimo no Firebase?");
    }
    setLoad(false);
  };

  const del = async (c, id) => {
    if(!window.confirm("Apagar permanentemente?")) return;
    try {
      const docRef = doc(db, 'artifacts', cleanAppId, 'public', 'data', c, id);
      await deleteDoc(docRef);
    } catch (e) { console.error(e); }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-6">
      <div className="flex space-x-2 mb-10 p-1 bg-gray-100 rounded-2xl w-fit">
        <button onClick={() => setTab('news')} className={`px-8 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${tab === 'news' ? 'bg-white text-[#5295A5] shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>Notícias</button>
        <button onClick={() => setTab('quizzes')} className={`px-8 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${tab === 'quizzes' ? 'bg-white text-[#5295A5] shadow-md' : 'text-gray-400'}`}>Quizzes</button>
        <button onClick={() => setTab('work')} className={`px-8 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${tab === 'work' ? 'bg-white text-[#5295A5] shadow-md' : 'text-gray-400'}`}>Galeria</button>
      </div>

      {tab === 'news' && (
        <div className="grid lg:grid-cols-2 gap-10">
          <form onSubmit={e => { e.preventDefault(); add('news', { title: e.target.t.value, category: e.target.c.value, excerpt: e.target.ex.value, image: e.target.i.value || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d' }); e.target.reset(); }} className="space-y-4 bg-white p-8 rounded-[2rem] border">
            <input name="t" placeholder="Título" className="w-full p-4 border rounded-xl" required />
            <input name="c" placeholder="Categoria" className="w-full p-4 border rounded-xl" required />
            <input name="i" placeholder="URL Imagem" className="w-full p-4 border rounded-xl" />
            <textarea name="ex" placeholder="Resumo..." className="w-full p-4 border rounded-xl h-24" required />
            <button disabled={load} className="w-full bg-[#5295A5] text-white py-4 rounded-xl font-black uppercase tracking-widest">Publicar</button>
          </form>
          <div className="space-y-3">
            {news.map(n => (
              <div key={n.id} className="flex justify-between items-center bg-white p-4 rounded-2xl border shadow-sm">
                <p className="font-bold text-xs truncate pr-4">{n.title}</p>
                <button onClick={() => del('news', n.id)} className="text-red-300 hover:text-red-600 transition-all"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="grid lg:grid-cols-2 gap-10">
          <form onSubmit={e => { e.preventDefault(); add('quizzes', { question: e.target.q.value, options: [e.target.o1.value, e.target.o2.value, e.target.o3.value, e.target.o4.value], correctAnswer: parseInt(e.target.cor.value), explanation: e.target.exp.value }); e.target.reset(); }} className="space-y-4 bg-white p-8 rounded-[2rem] border">
            <textarea name="q" placeholder="Pergunta" className="w-full p-4 border rounded-xl h-20" required />
            <div className="grid grid-cols-2 gap-2">
              <input name="o1" placeholder="A" className="p-3 border rounded-xl" required /><input name="o2" placeholder="B" className="p-3 border rounded-xl" required />
              <input name="o3" placeholder="C" className="p-3 border rounded-xl" required /><input name="o4" placeholder="D" className="p-3 border rounded-xl" required />
            </div>
            <select name="cor" className="w-full p-4 border rounded-xl bg-white font-bold text-sm"><option value="0">Correta: A</option><option value="1">Correta: B</option><option value="2">Correta: C</option><option value="3">Correta: D</option></select>
            <textarea name="exp" placeholder="Explicação..." className="w-full p-4 border rounded-xl h-20" required />
            <button disabled={load} className="w-full bg-[#5295A5] text-white py-4 rounded-xl font-black uppercase tracking-widest">Salvar</button>
          </form>
          <div className="space-y-3">
            {quizzes.map((q, i) => (
              <div key={q.id} className="bg-white p-4 rounded-2xl border flex justify-between">
                <p className="text-[10px] font-black leading-relaxed pr-4 uppercase truncate"><b>Q{i+1}:</b> {q.question}</p>
                <button onClick={() => del('quizzes', q.id)} className="text-red-300"><Trash2 size={14}/></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'work' && (
        <div className="grid lg:grid-cols-2 gap-10">
          <form onSubmit={e => { e.preventDefault(); add('workImages', { image: e.target.im.value, description: e.target.de.value }); e.target.reset(); }} className="space-y-4 bg-white p-8 rounded-[2rem] border">
            <input name="im" placeholder="URL Foto" className="w-full p-4 border rounded-xl" required />
            <textarea name="de" placeholder="Legenda..." className="w-full p-4 border rounded-xl h-24" required />
            <button disabled={load} className="w-full bg-[#5295A5] text-white py-4 rounded-xl font-black uppercase tracking-widest">Adicionar</button>
          </form>
          <div className="grid grid-cols-2 gap-4">
            {workImages.map(w => (
              <div key={w.id} className="relative rounded-[2rem] overflow-hidden h-40 border-4 border-white shadow-md group">
                <img src={w.image} className="w-full h-full object-cover" alt="" />
                <button onClick={() => del('workImages', w.id)} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// --- PEQUENOS UTILITÁRIOS ---

function NavItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex items-center space-x-1 py-1 px-1 border-b-4 font-black text-[10px] uppercase tracking-widest transition-all ${active ? 'border-white text-white translate-y-[-1px]' : 'border-transparent text-white/50 hover:text-white'}`}>
      {icon}<span>{label}</span>
    </button>
  );
}

function FeatureCard({ title, desc, icon }) {
  return (
    <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-50 hover:scale-[1.03] transition-all group">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-8 text-white bg-[#5295A5] shadow-lg shadow-[#5295A5]/20 group-hover:rotate-6 transition-transform">{icon}</div>
      <h3 className="text-2xl font-black mb-3 text-gray-800 leading-tight tracking-tight">{title}</h3>
      <p className="text-gray-400 leading-relaxed text-sm font-medium">{desc}</p>
    </div>
  );
}
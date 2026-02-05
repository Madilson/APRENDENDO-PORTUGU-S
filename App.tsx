
import React, { useState, useEffect, useCallback } from 'react';
import { 
  BookOpen, 
  Award, 
  Settings, 
  ChevronLeft, 
  Play, 
  Volume2, 
  CheckCircle2, 
  Star,
  Home,
  Menu,
  X,
  MessageCircle
} from 'lucide-react';
import { ModuleType, Module, UserStats, Activity } from './types';
import { getEducationalFeedback, getTutorTip } from './services/geminiService';

// Initial Modules Data
const MODULES: Module[] = [
  {
    id: ModuleType.ALPHABETIZATION,
    title: "Módulo 1: Alfabetização",
    description: "Vogais, consoantes e formação de palavras.",
    icon: "🔤",
    activities: [
      {
        id: "m1-a1",
        type: "quiz",
        question: "Qual dessas letras é uma vogal?",
        options: ["B", "S", "E", "R"],
        correctAnswer: "E",
        feedback: "Isso mesmo! As vogais são A, E, I, O, U."
      },
      {
        id: "m1-a2",
        type: "fill-gap",
        question: "Complete a palavra: CA_A (é onde moramos)",
        options: ["M", "S", "P", "T"],
        correctAnswer: "S",
        feedback: "Parabéns! 'CASA' é formada pelas sílabas CA e SA."
      }
    ]
  },
  {
    id: ModuleType.ORTHOGRAPHY,
    title: "Módulo 2: Ortografia",
    description: "Mas x Mais, Porquês e regras do dia a dia.",
    icon: "✍️",
    activities: [
      {
        id: "m2-a1",
        type: "quiz",
        question: "Complete: 'Eu queria ir à praia, ___ está chovendo.'",
        options: ["mas", "mais"],
        correctAnswer: "mas",
        feedback: "Correto! 'Mas' indica oposição, como 'porém'."
      },
      {
        id: "m2-a2",
        type: "quiz",
        question: "As reuniões ___ amanhã.",
        options: ["seram", "serão"],
        correctAnswer: "serão",
        feedback: "Excelente! 'Serão' é o futuro do verbo ser."
      }
    ]
  },
  {
    id: ModuleType.READING,
    title: "Módulo 3: Leitura",
    description: "Interpretação e compreensão de textos.",
    icon: "📖",
    activities: [
      {
        id: "m3-a1",
        type: "quiz",
        content: "João acordou cedo para ir à escola. No caminho, encontrou um amigo.",
        question: "O que aconteceu antes de João chegar à escola?",
        options: ["Ele tomou banho", "Ele dormiu", "Ele encontrou um amigo", "Ele chegou tarde"],
        correctAnswer: "Ele encontrou um amigo",
        feedback: "Muito bem! Você prestou atenção aos detalhes do texto."
      }
    ]
  },
  {
    id: ModuleType.WRITING,
    title: "Módulo 4: Produção Textual",
    description: "Frases, parágrafos e criatividade.",
    icon: "🖋️",
    activities: [
      {
        id: "m4-a1",
        type: "creative",
        question: "Crie uma história curta sobre seu dia usando pelo menos 5 frases.",
        feedback: "Sua história está sendo avaliada pelo Lugu..."
      }
    ]
  },
  {
    id: ModuleType.GRAMMAR,
    title: "Módulo 5: Gramática",
    description: "Substantivos, verbos e adjetivos.",
    icon: "🧩",
    activities: [
      {
        id: "m5-a1",
        type: "quiz",
        question: "Na frase 'O aluno dedicado aprende mais', qual é o adjetivo?",
        options: ["aluno", "dedicado", "aprende", "mais"],
        correctAnswer: "dedicado",
        feedback: "Isso! 'Dedicado' é a característica (adjetivo) do aluno."
      }
    ]
  }
];

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'module' | 'activity' | 'stats'>('home');
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [currentActivityIndex, setCurrentActivityIndex] = useState(0);
  const [userStats, setUserStats] = useState<UserStats>({
    points: 0,
    completedActivities: [],
    level: 'Iniciante'
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tutorTip, setTutorTip] = useState<string>("");
  const [creativeInput, setCreativeInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  useEffect(() => {
    // Load tip on start
    getTutorTip("Boas-vindas").then(setTutorTip);
  }, []);

  const playAudio = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectModule = (module: Module) => {
    setSelectedModule(module);
    setCurrentActivityIndex(0);
    setCurrentScreen('activity');
    setLastFeedback(null);
    getTutorTip(module.title).then(setTutorTip);
  };

  const handleAnswer = async (answer: string) => {
    if (!selectedModule) return;
    const activity = selectedModule.activities[currentActivityIndex];
    
    if (activity.type === 'creative') {
      setIsProcessing(true);
      const feedback = await getEducationalFeedback(creativeInput, selectedModule.title);
      setLastFeedback(feedback);
      setIsProcessing(false);
      
      setUserStats(prev => ({
        ...prev,
        points: prev.points + 50,
        completedActivities: [...prev.completedActivities, activity.id]
      }));
    } else {
      const isCorrect = answer === activity.correctAnswer;
      if (isCorrect) {
        setLastFeedback(activity.feedback);
        setUserStats(prev => ({
          ...prev,
          points: prev.points + 20,
          completedActivities: [...prev.completedActivities, activity.id]
        }));
      } else {
        setLastFeedback("Ops! Tente novamente. Você consegue!");
      }
    }
  };

  const nextActivity = () => {
    if (!selectedModule) return;
    if (currentActivityIndex < selectedModule.activities.length - 1) {
      setCurrentActivityIndex(prev => prev + 1);
      setLastFeedback(null);
      setCreativeInput("");
    } else {
      setCurrentScreen('stats');
    }
  };

  useEffect(() => {
    // Update level based on points
    if (userStats.points > 200) setUserStats(s => ({ ...s, level: 'Mestre das Palavras' }));
    else if (userStats.points > 100) setUserStats(s => ({ ...s, level: 'Explorador' }));
  }, [userStats.points]);

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-800">
      {/* Top Header */}
      <header className="bg-white border-b p-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-slate-100 rounded-full md:hidden">
            <Menu className="w-6 h-6 text-sky-600" />
          </button>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentScreen('home')}>
            <div className="bg-sky-600 text-white p-2 rounded-lg">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="font-bold text-xl hidden sm:block">Linguinha</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-amber-100 px-3 py-1 rounded-full flex items-center gap-2 border border-amber-200 shadow-sm">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="font-bold text-amber-700">{userStats.points} pts</span>
          </div>
          <div className="hidden sm:flex flex-col items-end">
             <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">{userStats.level}</span>
             <div className="w-24 h-2 bg-slate-200 rounded-full mt-1 overflow-hidden">
                <div 
                  className="h-full bg-sky-500 transition-all duration-500" 
                  style={{ width: `${Math.min(100, (userStats.points / 300) * 100)}%` }} 
                />
             </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto p-4 max-w-4xl pb-24">
        
        {/* Screen: Home / Dashboard */}
        {currentScreen === 'home' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <section className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 space-y-4">
                  <h2 className="text-3xl md:text-4xl font-bold">Olá, Pequeno Escritor! 🌟</h2>
                  <p className="text-sky-100 text-lg">Pronto para descobrir os segredos da nossa língua portuguesa? Escolha um módulo e comece sua jornada.</p>
                  <button 
                    onClick={() => handleSelectModule(MODULES[0])}
                    className="bg-white text-sky-600 px-6 py-3 rounded-xl font-bold hover:bg-sky-50 transition-colors shadow-lg flex items-center gap-2"
                  >
                    Começar Agora <Play className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-40 h-40 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-4 border-white/30">
                  <span className="text-7xl animate-bounce">📚</span>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <BookOpen className="w-64 h-64 -rotate-12" />
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {MODULES.map((mod) => (
                <div 
                  key={mod.id}
                  onClick={() => handleSelectModule(mod)}
                  className="bg-white p-6 rounded-2xl shadow-md border-2 border-transparent hover:border-sky-300 hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{mod.icon}</div>
                  <h3 className="font-bold text-xl mb-2">{mod.title}</h3>
                  <p className="text-slate-500 text-sm mb-4">{mod.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sky-600 font-bold text-sm">Ver atividades</span>
                    <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center group-hover:bg-sky-500 group-hover:text-white transition-colors">
                      <ChevronLeft className="w-5 h-5 rotate-180" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Screen: Activity */}
        {currentScreen === 'activity' && selectedModule && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between">
              <button 
                onClick={() => setCurrentScreen('home')}
                className="flex items-center gap-1 text-slate-500 hover:text-sky-600 font-semibold"
              >
                <ChevronLeft className="w-5 h-5" /> Voltar
              </button>
              <span className="bg-sky-100 text-sky-700 px-4 py-1 rounded-full text-sm font-bold">
                Atividade {currentActivityIndex + 1} de {selectedModule.activities.length}
              </span>
            </div>

            <div className="bg-white rounded-3xl shadow-xl p-6 md:p-10 border-b-8 border-slate-200 relative overflow-hidden">
               {/* Progress indicator */}
               <div className="absolute top-0 left-0 w-full h-2 bg-slate-100">
                 <div 
                    className="h-full bg-sky-500 transition-all" 
                    style={{ width: `${((currentActivityIndex + 1) / selectedModule.activities.length) * 100}%` }}
                 />
               </div>

               <div className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <button 
                        onClick={() => playAudio(selectedModule.activities[currentActivityIndex].question)}
                        className="bg-sky-100 p-2 rounded-lg text-sky-600 hover:bg-sky-200 transition-colors shrink-0"
                        title="Ouvir pergunta"
                      >
                        <Volume2 className="w-6 h-6" />
                      </button>
                      <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                        {selectedModule.activities[currentActivityIndex].question}
                      </h2>
                    </div>
                    {selectedModule.activities[currentActivityIndex].content && (
                      <div className="bg-slate-50 p-6 rounded-2xl border-l-4 border-sky-400 italic text-lg leading-relaxed text-slate-700">
                        "{selectedModule.activities[currentActivityIndex].content}"
                      </div>
                    )}
                  </div>

                  {/* Activity Input Area */}
                  <div className="space-y-4">
                    {selectedModule.activities[currentActivityIndex].type === 'creative' ? (
                      <div className="space-y-4">
                        <textarea 
                          className="w-full h-40 p-6 rounded-2xl border-2 border-slate-200 focus:border-sky-400 outline-none text-lg transition-colors resize-none shadow-inner"
                          placeholder="Digite seu texto aqui..."
                          value={creativeInput}
                          onChange={(e) => setCreativeInput(e.target.value)}
                        />
                        <button 
                          onClick={() => handleAnswer(creativeInput)}
                          disabled={!creativeInput || isProcessing}
                          className="w-full py-4 bg-sky-600 text-white rounded-2xl font-bold text-xl hover:bg-sky-700 transition-all disabled:opacity-50 shadow-lg"
                        >
                          {isProcessing ? "Lugu está lendo..." : "Enviar para o Lugu"}
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedModule.activities[currentActivityIndex].options?.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleAnswer(opt)}
                            className="p-5 text-lg font-semibold rounded-2xl border-2 border-slate-100 bg-slate-50 hover:bg-white hover:border-sky-400 hover:shadow-md transition-all text-left flex items-center justify-between group"
                          >
                            {opt}
                            <div className="w-6 h-6 rounded-full border-2 border-slate-300 group-hover:border-sky-400" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
               </div>
            </div>

            {/* Feedback & Tutor */}
            {lastFeedback && (
              <div className="bg-emerald-50 border-2 border-emerald-200 p-6 rounded-3xl animate-in slide-in-from-top-4 duration-300 flex flex-col md:flex-row items-center gap-6">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-sm">
                   <span className="text-4xl">🦉</span>
                </div>
                <div className="flex-1 text-center md:text-left space-y-2">
                  <h4 className="font-bold text-emerald-800 text-xl">Feedback do Lugu:</h4>
                  <p className="text-emerald-700 text-lg leading-relaxed">{lastFeedback}</p>
                  <button 
                    onClick={nextActivity}
                    className="mt-4 bg-emerald-600 text-white px-8 py-2 rounded-full font-bold hover:bg-emerald-700 transition-colors shadow-lg"
                  >
                    {currentActivityIndex === selectedModule.activities.length - 1 ? "Ver Conquistas" : "Próxima Atividade"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Screen: Stats / Conquistas */}
        {currentScreen === 'stats' && (
          <div className="space-y-8 animate-in fade-in duration-700 text-center">
            <div className="bg-white rounded-3xl p-10 shadow-xl border-t-8 border-sky-500">
              <div className="mb-6 flex justify-center">
                <div className="relative">
                  <Award className="w-32 h-32 text-amber-400" />
                  <div className="absolute inset-0 animate-ping opacity-20 bg-amber-400 rounded-full" />
                </div>
              </div>
              <h2 className="text-4xl font-bold mb-4">Incrível!</h2>
              <p className="text-slate-500 text-xl mb-8">Você completou todas as atividades desse módulo.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 max-w-lg mx-auto">
                <div className="bg-sky-50 p-6 rounded-2xl">
                  <span className="block text-slate-500 text-sm uppercase font-bold mb-1">Pontos Totais</span>
                  <span className="text-4xl font-black text-sky-600">{userStats.points}</span>
                </div>
                <div className="bg-sky-50 p-6 rounded-2xl">
                  <span className="block text-slate-500 text-sm uppercase font-bold mb-1">Nível Atual</span>
                  <span className="text-xl font-bold text-sky-600">{userStats.level}</span>
                </div>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={() => setCurrentScreen('home')}
                  className="w-full py-4 bg-sky-600 text-white rounded-2xl font-bold text-xl hover:bg-sky-700 transition-all shadow-lg"
                >
                  Continuar Jornada
                </button>
                <button 
                  onClick={() => {
                    const blob = new Blob([`Relatório do Estudante\n\nNível: ${userStats.level}\nPontos: ${userStats.points}`], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'progresso_portugues.txt';
                    a.click();
                  }}
                  className="text-slate-500 font-bold hover:text-slate-800"
                >
                  Baixar Relatório Simples
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating AI Tip Box */}
        {currentScreen !== 'stats' && (
          <div className="mt-12 bg-white/50 border border-white p-6 rounded-3xl flex items-start gap-4 backdrop-blur-sm">
             <div className="bg-sky-500 p-2 rounded-xl text-white shadow-lg shrink-0">
               <MessageCircle className="w-5 h-5" />
             </div>
             <div>
               <p className="text-sky-900 font-bold mb-1 italic">Dica do Lugu:</p>
               <p className="text-sky-800 text-sm">{tutorTip || "Carregando dica..."}</p>
             </div>
          </div>
        )}
      </main>

      {/* Navigation Bar (Mobile) */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t p-2 flex justify-around items-center md:hidden z-40">
        <button onClick={() => setCurrentScreen('home')} className={`p-3 rounded-2xl ${currentScreen === 'home' ? 'text-sky-600 bg-sky-50' : 'text-slate-400'}`}>
          <Home className="w-6 h-6" />
        </button>
        <button onClick={() => setCurrentScreen('stats')} className={`p-3 rounded-2xl ${currentScreen === 'stats' ? 'text-sky-600 bg-sky-50' : 'text-slate-400'}`}>
          <Award className="w-6 h-6" />
        </button>
        <button className="p-3 text-slate-400">
          <Settings className="w-6 h-6" />
        </button>
      </nav>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
           <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
           <div className="relative w-80 bg-white h-full shadow-2xl p-6 flex flex-col animate-in slide-in-from-left duration-300">
             <div className="flex justify-between items-center mb-10">
               <div className="flex items-center gap-2">
                 <div className="bg-sky-600 text-white p-1.5 rounded-lg">
                   <BookOpen className="w-5 h-5" />
                 </div>
                 <h2 className="font-bold text-xl">Linguinha</h2>
               </div>
               <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                 <X className="w-6 h-6 text-slate-400" />
               </button>
             </div>

             <div className="space-y-2 flex-1 overflow-y-auto">
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4 mb-4">Menu Principal</p>
               <button 
                  onClick={() => { setCurrentScreen('home'); setIsSidebarOpen(false); }}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-sky-50 flex items-center gap-3 font-semibold text-slate-600"
                >
                 <Home className="w-5 h-5" /> Início
               </button>
               <button 
                  onClick={() => { setCurrentScreen('stats'); setIsSidebarOpen(false); }}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-sky-50 flex items-center gap-3 font-semibold text-slate-600"
                >
                 <Award className="w-5 h-5" /> Conquistas
               </button>
               
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4 mt-8 mb-4">Acessibilidade</p>
               <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-sky-50 flex items-center gap-3 font-semibold text-slate-600">
                 <Volume2 className="w-5 h-5" /> Ativar Áudio Automático
               </button>
               <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-sky-50 flex items-center gap-3 font-semibold text-slate-600">
                 <Settings className="w-5 h-5" /> Fonte para Dislexia
               </button>
             </div>

             <div className="border-t pt-6 text-center space-y-4">
               <div className="flex items-center gap-2 justify-center">
                 <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                 <span className="text-xs text-slate-500 font-medium">Sincronizado na nuvem</span>
               </div>
               <p className="text-[10px] text-slate-400">© 2025 Cartilha Linguinha. Inspirado em Paulo Freire e Magda Soares.</p>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;

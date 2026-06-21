'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Send, 
  Printer, 
  RotateCcw, 
  FileText, 
  CheckCircle, 
  Calendar, 
  User, 
  Plus, 
  Trash2, 
  Users, 
  MapPin, 
  Sparkles, 
  Clock, 
  ArrowLeftRight, 
  Share2, 
  Flame, 
  UserCheck, 
  FileSpreadsheet,
  Settings,
  HelpCircle,
  FileCheck
} from 'lucide-react';

// Interfaces para os tipos do Jogo de Bocha
interface MatchRound {
  id: number;
  pointsA: number;
  pointsB: number;
  scoreA: number; // Placar acumulado equipe A
  scoreB: number; // Placar acumulado equipe B
  scoredBy: 'A' | 'B';
}

interface MatchState {
  id: string;
  stage: string;       // ex: "Fase de Grupos", "Semifinal", "Final", "Campeonato Amador"
  location: string;    // ex: "Cancha Principal - Sede A", "Cancha 2"
  referee: string;     // Nome do Juiz de Bocha
  teamAName: string;   // Nome da Equipe Mandante
  teamBName: string;   // Nome da Equipe Visitante
  modality: 'simples' | 'duplas' | 'trios'; // Modalidade de Bocha
  playersA: string[];  // Jogadores titulares A
  playersB: string[];  // Jogadores titulares B
  substitutesA: string[]; // Reservas da equipe A
  substitutesB: string[]; // Reservas da equipe B
  maxPoints: number;   // Geralmente 12 ou 15 pontos na Bocha
  rounds: MatchRound[]; // Histórico das parciais das rodadas
  status: 'draft' | 'live' | 'finished';
  createdAt: string;
  startTime?: string;
  endTime?: string;
  whatsappContact?: string; // Telefone opcional de contato para envio
  refereeNotes?: string; // Observações / Ocorrências do Juiz
}

// Funções utilitárias externas extraídas do escopo de renderização do React 19
function generateMatchId(): string {
  if (typeof window === 'undefined') return 'server';
  return 'match_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}

function getCurrentDateString(): string {
  return new Date().toLocaleDateString('pt-BR');
}

function getCurrentTimeString(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function calculateMatchDuration(startTime?: string, endTime?: string): string {
  if (!startTime || !endTime) return '';
  try {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) return '';
    
    let diffMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    if (diffMinutes < 0) {
      diffMinutes += 24 * 60;
    }
    
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    
    if (hours > 0) {
      if (minutes > 0) {
        return `${hours}h ${minutes}min`;
      }
      return `${hours}h`;
    }
    return `${minutes} min`;
  } catch (e) {
    return '';
  }
}

// Calcula o placar atual de um lado específico
function getCurrentScore(side: 'A' | 'B', roundList: MatchRound[]) {
  if (roundList.length === 0) return 0;
  const lastRound = roundList[roundList.length - 1];
  return side === 'A' ? lastRound.scoreA : lastRound.scoreB;
}

// Componente para animar o incremento dos números do placar
function AnimatedScore({ score, className }: { score: number; className?: string }) {
  return (
    <div className="overflow-hidden relative h-[1.15em] flex items-center justify-center font-mono font-extrabold select-none">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={score}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 25 }}
          className={className}
        >
          {score}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

interface OfficialSumulaDocumentProps {
  matchState: MatchState;
  isMounted: boolean;
  forPrint?: boolean;
}

function OfficialSumulaDocument({ matchState, isMounted, forPrint = false }: OfficialSumulaDocumentProps) {
  const scoreA = getCurrentScore('A', matchState.rounds);
  const scoreB = getCurrentScore('B', matchState.rounds);

  return (
    <div 
      id={forPrint ? "printed-sumula-document" : undefined}
      className={`${forPrint ? "print-only shadow-none border-none" : "border border-slate-300 shadow-2xl"} bg-white text-black p-8 sm:p-10 w-full max-w-[21cm] relative select-none`}
      style={{ minHeight: '29.7cm', fontSize: '12px' }}
    >
      
      {/* BORDA DE RECORTE / CANTO DA SÚMULA DE FEDERAÇÃO */}
      <div className="absolute inset-4 border border-black/40 pointer-events-none p-1">
        <div className="border border-dashed border-black/20 w-full h-full"></div>
      </div>

      {/* CONTEÚDO REAL DA SÚMULA */}
      <div className="relative z-10 space-y-6 pt-2">
        
        {/* CABEÇALHO DA SÚMULA */}
        <div className="border-b-2 border-black pb-4 text-center space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono border border-black px-1.5 py-0.5 font-bold uppercase select-none">
              FOLHA DE COMANDA A4
            </span>
            <span className="text-[9px] font-mono border border-black px-1.5 py-0.5 font-bold uppercase select-none">
              BOCHA OFICIAL
            </span>
          </div>
          <h2 className="text-xl font-black tracking-widest uppercase text-slate-900 pt-2 font-serif">
            SÚMULA OFICIAL DE BOCHA
          </h2>
          <p className="text-[9px] tracking-wider uppercase font-semibold text-slate-600 pt-0.5">
            Federação de Bochas - Registro Escrito de Partidas e Copas
          </p>
        </div>

        {/* DETALHES GERAIS DA PARTIDA REGISTRADA */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-2 gap-y-3 p-3 border border-black text-[10px] font-mono leading-relaxed bg-slate-50/50">
          <div className="border-r border-black/20 pr-1">
            <span className="block text-[8px] font-bold text-slate-500 uppercase">Campeonato/Fase:</span>
            <span className="font-bold text-slate-950 font-sans block truncate">{matchState.stage || 'Partida Simples'}</span>
          </div>
          <div className="border-r border-black/20 px-1">
            <span className="block text-[8px] font-bold text-slate-500 uppercase">Cancha / Local:</span>
            <span className="font-bold text-slate-950 font-sans block truncate">{matchState.location || 'Não informado'}</span>
          </div>
          <div className="border-r border-black/20 px-1">
            <span className="block text-[8px] font-bold text-slate-500 uppercase">Data da Partida:</span>
            <span className="font-bold text-slate-950 block">{matchState.createdAt || (isMounted ? getCurrentDateString() : '')}</span>
          </div>
          <div className="pl-1">
            <span className="block text-[8px] font-bold text-slate-500 uppercase">Horário:</span>
            <span className="font-bold text-slate-950 block">
              {matchState.startTime || '--:--'} {matchState.endTime ? `às ${matchState.endTime}` : '(Em jogo)'}
            </span>
            {matchState.startTime && matchState.endTime && (
              <span className="block text-[8px] text-amber-700 font-extrabold tracking-tight mt-0.5 uppercase">
                ⏱️ Duração: {calculateMatchDuration(matchState.startTime, matchState.endTime)}
              </span>
            )}
          </div>
        </div>

        {/* DADOS DA EQUIPE A E SEUS JOGADORES */}
        <div className="grid grid-cols-2 gap-4">
          
          {/* EQUIPE A (MANDANTE) */}
          <div className="border-2 border-black p-3 space-y-2">
            <div className="border-b border-black pb-1 bg-red-500/10 -m-3 p-3 mb-1 flex items-center justify-between">
              <span className="font-black text-xs text-slate-950 font-serif">A: {matchState.teamAName || 'Mandante'}</span>
              <span className="text-[8px] font-mono border border-black/40 px-1 bg-white font-bold">MANDANTE</span>
            </div>
            
            {/* Atletas Titulares */}
            <div className="space-y-1 pt-1.5">
              <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Atletas Titulares:</span>
              {matchState.playersA.map((name, i) => (
                <div key={i} className="text-[10px] font-mono border-b border-dashed border-slate-300 pb-0.5 flex justify-between">
                  <span>{i+1}. {name || '__________________________'}</span>
                  <span className="text-[7px] text-slate-400 font-sans font-normal">Rubrica: [____]</span>
                </div>
              ))}
            </div>

            {/* Atletas Reservas */}
            <div className="space-y-1 pt-1 opacity-90">
              <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Atletas Suplentes:</span>
              {matchState.substitutesA.map((name, i) => (
                <div key={i} className="text-[9px] font-mono text-slate-600">
                  {name ? `• ${name}` : 'S/ Reserva'}
                </div>
              ))}
            </div>
          </div>

          {/* EQUIPE B (VISITANTE) */}
          <div className="border-2 border-black p-3 space-y-2">
            <div className="border-b border-black pb-1 bg-blue-500/10 -m-3 p-3 mb-1 flex items-center justify-between">
              <span className="font-black text-xs text-slate-950 font-serif">B: {matchState.teamBName || 'Visitante'}</span>
              <span className="text-[8px] font-mono border border-black/40 px-1 bg-white font-bold">VISITANTE</span>
            </div>

            {/* Atletas Titulares */}
            <div className="space-y-1 pt-1.5">
              <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Atletas Titulares:</span>
              {matchState.playersB.map((name, i) => (
                <div key={i} className="text-[10px] font-mono border-b border-dashed border-slate-300 pb-0.5 flex justify-between">
                  <span>{i+1}. {name || '__________________________'}</span>
                  <span className="text-[7px] text-slate-400 font-sans font-normal">Rubrica: [____]</span>
                </div>
              ))}
            </div>

            {/* Atletas Reservas */}
            <div className="space-y-1 pt-1 opacity-90">
              <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider">Atletas Suplentes:</span>
              {matchState.substitutesB.map((name, i) => (
                <div key={i} className="text-[9px] font-mono text-slate-600">
                  {name ? `• ${name}` : 'S/ Reserva'}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* TABELA DE RODADAS / MAPA DE MARCAÇÃO OFICIAL */}
        <div className="space-y-1">
          <span className="block text-[9px] font-bold text-slate-700 uppercase tracking-wider text-center border-y border-black py-1 mb-1 font-mono">
            MARCAÇÃO DAS PARCIAIS DO JOGO (CHRONOLOGICAL TRACKER)
          </span>
          
          <table className="w-full border-collapse border border-black text-center text-[10px] font-mono">
            <thead>
              <tr className="bg-slate-100 border-b border-black font-extrabold uppercase select-none text-[9px]">
                <th className="border-r border-black p-1 w-12">RODADA</th>
                <th className="border-r border-black p-1 text-slate-800">MARCADOR DO PONTO</th>
                <th className="border-r border-black p-1 text-red-700 w-24">PONTOS A</th>
                <th className="border-r border-black p-1 text-red-800 w-28 bg-red-50/30">TOTAL EXP A</th>
                <th className="border-r border-black p-1 text-slate-600 w-20">SOMA A X B</th>
                <th className="border-r border-black p-1 text-blue-800 w-28 bg-blue-50/30">TOTAL EXP B</th>
                <th className="border-r border-black p-1 text-blue-700 w-24">PONTOS B</th>
              </tr>
            </thead>
            <tbody>
              {/* Preenche as jogadas reais ou grids vazios até a meta de pontos */}
              {Array.from({ length: matchState.rounds.length > 10 ? matchState.rounds.length + 1 : 12 }).map((_, idx) => {
                const round = matchState.rounds[idx];
                const rowNum = idx + 1;
                
                return (
                  <tr key={rowNum} className="border-b border-black">
                    <td className="border-r border-black p-1 font-bold bg-slate-50">{rowNum}ª</td>
                    
                    <td className="border-r border-black p-1 font-sans text-[9px] uppercase font-semibold">
                      {round ? (
                        round.scoredBy === 'A' ? matchState.teamAName : matchState.teamBName
                      ) : (
                        <span className="opacity-0">Vazia</span>
                      )}
                    </td>
                    
                    <td className="border-r border-black p-1 text-red-600 font-bold font-sans">
                      {round && round.pointsA > 0 ? `+${round.pointsA}` : ''}
                    </td>
                    
                    <td className="border-r border-black p-1 font-extrabold text-red-950 bg-red-100/10">
                      {round ? `${round.scoreA} pts` : ''}
                    </td>
                    
                    <td className="border-r border-black p-1 font-bold text-slate-600">
                      {round ? `${round.scoreA} x ${round.scoreB}` : ''}
                    </td>
                    
                    <td className="border-r border-black p-1 font-extrabold text-blue-950 bg-blue-100/10">
                      {round ? `${round.scoreB} pts` : ''}
                    </td>
                    
                    <td className="p-1 text-blue-600 font-bold font-sans">
                      {round && round.pointsB > 0 ? `+${round.pointsB}` : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* RESULTADO OFICIAL E RELATÓRIO DO JUIZ */}
        <div className="border border-black p-3 space-y-2 rounded">
          <div className="grid grid-cols-3 gap-2 border-b border-black pb-2 text-[10px] font-mono leading-relaxed">
            <div>
              <span className="block font-bold text-slate-500 uppercase text-[8px]">Árbitro/Juiz:</span>
              <span className="font-extrabold text-slate-900 font-sans">{matchState.referee || 'Sem cadastro de árbitro'}</span>
            </div>
            <div>
              <span className="block font-bold text-slate-500 uppercase text-[8px]">Limite Final:</span>
              <span className="font-extrabold text-slate-900">{matchState.maxPoints} pts</span>
            </div>
            <div>
              <span className="block font-bold text-slate-500 uppercase text-[8px]">RESULTADO:</span>
              {matchState.status === 'finished' ? (
                <span className="font-black bg-slate-900 text-white px-2 py-0.5 text-[9px] rounded font-sans uppercase">
                  Vencedor: {scoreA >= matchState.maxPoints ? matchState.teamAName : matchState.teamBName}
                </span>
              ) : (
                <span className="font-bold text-slate-500 font-sans italic">Partida Inacabada</span>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <span className="block font-semibold text-slate-700 uppercase text-[8px] tracking-wide font-mono">
              OCORRÊNCIAS / ANOTAÇÕES DA ARBITRAGEM:
            </span>
            <p className="text-[9px] font-sans text-slate-800 leading-relaxed min-h-[30px] border-b border-dashed border-slate-300 pb-1 italic">
              {matchState.refereeNotes || 'Nenhuma ocorrência relatada. Partida transcorreu dentro da normalidade de regras.'}
            </p>
          </div>
        </div>

        {/* ESPAÇOS DE ASSINATURA INDISPENSÁVEIS PARA SÚMULA FÍSICA */}
        <div className="grid grid-cols-3 gap-4 pt-4 text-center text-[10px] select-none font-mono">
          <div className="space-y-2 flex flex-col items-center">
            <div className="w-full border-t border-black mt-6"></div>
            <span className="block font-bold text-slate-950 uppercase text-[8px]">Assinatura do Juiz (Árbitro)</span>
            <span className="block text-[8px] text-slate-800 font-extrabold">{matchState.referee || "Juiz da Partida"}</span>
            <span className="block text-[7px] text-slate-500">Local / Cancha: {matchState.location || 'Não informado'}</span>
          </div>
          
          <div className="space-y-2 flex flex-col items-center">
            <div className="w-full border-t border-black mt-6"></div>
            <span className="block font-bold text-slate-950 uppercase text-[8px]">Responsável Equipe A</span>
            <span className="block text-[8px] text-slate-900 font-extrabold uppercase">Abrigo: {matchState.teamAName || 'Mandante'}</span>
            <div className="text-[7px] text-slate-600 font-sans leading-relaxed text-center max-w-[160px]">
              Atletas: {[...matchState.playersA, ...matchState.substitutesA].filter(Boolean).join(', ') || 'Sem atletas informados'}
            </div>
          </div>

          <div className="space-y-2 flex flex-col items-center">
            <div className="w-full border-t border-black mt-6"></div>
            <span className="block font-bold text-slate-950 uppercase text-[8px]">Responsável Equipe B</span>
            <span className="block text-[8px] text-slate-900 font-extrabold uppercase">Abrigo: {matchState.teamBName || 'Visitante'}</span>
            <div className="text-[7px] text-slate-600 font-sans leading-relaxed text-center max-w-[160px]">
              Atletas: {[...matchState.playersB, ...matchState.substitutesB].filter(Boolean).join(', ') || 'Sem atletas informados'}
            </div>
          </div>
        </div>

        {/* NOTA DE CONFORMIDADE DA SÚMULA */}
        <div className="text-[7.5px] font-sans text-slate-400 text-center select-none pt-4">
          Súmula gerada eletronicamente pelo Sistema de Gestão de Partidas de Bocha BochaMaster.
          As regras aplicadas estão em conformidade com as diretrizes de desporto oficiais.
        </div>

      </div>

    </div>
  );
}

export default function Home() {
  // Estado principal do jogo atual
  const [match, setMatch] = useState<MatchState>({
    id: '',
    stage: 'Campeonato Local',
    location: 'Cancha 1',
    referee: '',
    teamAName: 'Equipe Vermelha',
    teamBName: 'Equipe Azul',
    modality: 'duplas',
    playersA: ['', ''],
    playersB: ['', ''],
    substitutesA: [''],
    substitutesB: [''],
    maxPoints: 12,
    rounds: [],
    status: 'draft',
    createdAt: '',
    whatsappContact: '',
    refereeNotes: '',
  });

  // Lista de partidas anteriores salvas para histórico
  const [history, setHistory] = useState<MatchState[]>([]);
  
  // Estados para o modal de visualização e exportação da súmula
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);
  const [previewMatchState, setPreviewMatchState] = useState<MatchState | null>(null);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [isConfirmFinishOpen, setIsConfirmFinishOpen] = useState<boolean>(false);
  
  // Estados para inserção de nova rodada
  const [roundWinner, setRoundWinner] = useState<'A' | 'B'>('A');
  const [roundPoints, setRoundPoints] = useState<number>(1);

  // Estados internos do sistema de UI
  const [activeTab, setActiveTab] = useState<'setup' | 'placar' | 'historico'>('setup');
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Sincronização inicial com o localStorage
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsMounted(true);
      setCurrentTime(getCurrentTimeString());

      // Tenta ler o jogo ativo e histórico do localStorage
      try {
        const storedMatch = localStorage.getItem('bocha_active_match');
        if (storedMatch) {
          const parsed = JSON.parse(storedMatch);
          setMatch(parsed);
          if (parsed.status === 'live' || parsed.status === 'finished') {
            setActiveTab('placar');
          }
        }
        
        const storedHistory = localStorage.getItem('bocha_match_history');
        if (storedHistory) {
          setHistory(JSON.parse(storedHistory));
        }
      } catch (e) {
        console.error("Erro ao ler dados do localStorage:", e);
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  // Timer simples apenas para atualizar as horas do cabeçalho
  useEffect(() => {
    if (!isMounted) return;
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTimeString());
    }, 30000);
    return () => clearInterval(interval);
  }, [isMounted]);

  // Salva no localStorage sempre que o jogo ativo mudar
  const saveMatchState = (updated: MatchState) => {
    setMatch(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('bocha_active_match', JSON.stringify(updated));
    }
  };

  // Carregar exemplo preenchido para testes fáceis e demonstração da súmula
  const handleLoadDemo = () => {
    const demoMatch: MatchState = {
      id: generateMatchId(),
      stage: 'Grande Final do Estadual',
      location: 'Cancha Central da Sede Social',
      referee: 'Carlos Alberto Ferreira',
      teamAName: 'C. Bocha Palmeiras',
      teamBName: 'Bocha São Bento',
      modality: 'duplas',
      playersA: ['José da Silva (Zé)', 'Marcos de Souza (Marquinho)'],
      playersB: ['Valdir Antunes', 'Ademir Guedes (Nenê)'],
      substitutesA: ['Luiz Costa'],
      substitutesB: ['Gerson Santos'],
      maxPoints: 12,
      createdAt: getCurrentDateString(),
      startTime: '14:30',
      whatsappContact: '5554999998888',
      refereeNotes: 'Partida disputada sob excelente espírito esportivo. Equipe Palmeiras começou vencendo, mas o São Bento reagiu bem com ótimas bochas na última rodada.',
      rounds: [
        { id: 1, pointsA: 3, pointsB: 0, scoreA: 3, scoreB: 0, scoredBy: 'A' },
        { id: 2, pointsA: 0, pointsB: 2, scoreA: 3, scoreB: 2, scoredBy: 'B' },
        { id: 3, pointsA: 2, pointsB: 0, scoreA: 5, scoreB: 2, scoredBy: 'A' },
        { id: 4, pointsA: 0, pointsB: 4, scoreA: 5, scoreB: 6, scoredBy: 'B' },
        { id: 5, pointsA: 4, pointsB: 0, scoreA: 9, scoreB: 6, scoredBy: 'A' },
        { id: 6, pointsA: 0, pointsB: 3, scoreA: 9, scoreB: 9, scoredBy: 'B' },
        { id: 7, pointsA: 3, pointsB: 0, scoreA: 12, scoreB: 9, scoredBy: 'A' },
      ],
      status: 'finished',
      endTime: '15:45'
    };
    saveMatchState(demoMatch);
    setActiveTab('placar');
    setShowConfetti(true);
  };

  // Lógica para alterar o tipo de categoria (Simples, Dupla, Trio)
  const handleModalityChange = (type: 'simples' | 'duplas' | 'trios') => {
    let size = 1;
    if (type === 'duplas') size = 2;
    if (type === 'trios') size = 3;

    const newPlayersA = Array(size).fill('').map((_, i) => match.playersA[i] || '');
    const newPlayersB = Array(size).fill('').map((_, i) => match.playersB[i] || '');

    saveMatchState({
      ...match,
      modality: type,
      playersA: newPlayersA,
      playersB: newPlayersB
    });
  };

  // Modificar nomes dos jogadores titulares
  const handlePlayerChange = (side: 'A' | 'B', index: number, value: string) => {
    const list = [...(side === 'A' ? match.playersA : match.playersB)];
    list[index] = value;
    if (side === 'A') {
      saveMatchState({ ...match, playersA: list });
    } else {
      saveMatchState({ ...match, playersB: list });
    }
  };

  // Modificar nomes dos jogadores reservas
  const handleSubstituteChange = (side: 'A' | 'B', index: number, value: string) => {
    const list = [...(side === 'A' ? match.substitutesA : match.substitutesB)];
    list[index] = value;
    if (side === 'A') {
      saveMatchState({ ...match, substitutesA: list });
    } else {
      saveMatchState({ ...match, substitutesB: list });
    }
  };

  // Adicionar ou remover campos de reserva
  const handleAddSubstitute = (side: 'A' | 'B') => {
    const list = [...(side === 'A' ? match.substitutesA : match.substitutesB)];
    list.push('');
    if (side === 'A') {
      saveMatchState({ ...match, substitutesA: list });
    } else {
      saveMatchState({ ...match, substitutesB: list });
    }
  };

  const handleRemoveSubstitute = (side: 'A' | 'B', index: number) => {
    const list = [...(side === 'A' ? match.substitutesA : match.substitutesB)];
    if (list.length > 1) {
      list.splice(index, 1);
    } else {
      list[0] = '';
    }
    if (side === 'A') {
      saveMatchState({ ...match, substitutesA: list });
    } else {
      saveMatchState({ ...match, substitutesB: list });
    }
  };

  // Iniciar a Partida Oficial
  const handleStartMatch = () => {
    if (!match.teamAName.trim() || !match.teamBName.trim()) {
      alert("Por favor, informe os nomes de ambas as equipes.");
      return;
    }
    if (!match.referee.trim()) {
      alert("Por favor, preencha o nome do Juiz da partida para garantir a validade da súmula.");
      return;
    }

    const updated: MatchState = {
      ...match,
      id: generateMatchId(),
      status: 'live',
      createdAt: getCurrentDateString(),
      startTime: getCurrentTimeString(),
      rounds: []
    };

    saveMatchState(updated);
    setActiveTab('placar');
    setShowConfetti(false);

    // Enviar aviso pelo WhatsApp automaticamente
    enviarAvisoInicioWhatsApp(updated);
  };

  // Gerar texto formatado para envio do início pelo WhatsApp
  const generateStartWhatsAppMessage = (m: MatchState) => {
    const modalidadeTexto = 
      m.modality === 'simples' ? 'Simples (Individual)' : 
      m.modality === 'duplas' ? 'Duplas' : 'Trios';

    const jogA = m.playersA.filter(p => p.trim() !== '').join(', ') || 'Não especificados';
    const jogB = m.playersB.filter(p => p.trim() !== '').join(', ') || 'Não especificados';

    return `📢 *BOCHA - PARTIDA INICIADA!* 📢\n\n` +
      `🏆 *Torneio/Fase:* ${m.stage || 'Partida Convencional'}\n` +
      `📍 *Local/Cancha:* ${m.location || 'Cancha Local'}\n` +
      `👨‍⚖️ *Árbitro/Juiz:* ${m.referee}\n` +
      `🎯 *Meta da Partida:* ${m.maxPoints} Pontos\n` +
      `👥 *Modalidade:* ${modalidadeTexto}\n\n` +
      `🔴 *${m.teamAName}* (Mandante)\n` +
      `👉 *Atletas:* ${jogA}\n\n` +
      `🔵 *${m.teamBName}* (Visitante)\n` +
      `👉 *Atletas:* ${jogB}\n\n` +
      `⏱️ *Hora de Início:* ${m.startTime || '--:--'} em ${m.createdAt}\n\n` +
      `👍 _Desejamos um excelente jogo para ambas as equipes! Acompanhe as parciais e a súmula final papel A4 pelo sistema!_`;
  };

  // Disparar abertura do WhatsApp com o aviso de início
  const enviarAvisoInicioWhatsApp = (m: MatchState) => {
    const text = generateStartWhatsAppMessage(m);
    const encoded = encodeURIComponent(text);
    const cleanPhone = m.whatsappContact ? m.whatsappContact.replace(/\D/g, '') : '';
    const url = cleanPhone 
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    
    window.open(url, '_blank');
  };

  // Gerar texto para atualização de placar ou resultado final
  const generateScoreWhatsAppMessage = (m: MatchState, isFinished: boolean) => {
    const curA = getCurrentScore('A', m.rounds);
    const curB = getCurrentScore('B', m.rounds);
    
    if (isFinished) {
      const vencedor = curA >= m.maxPoints ? m.teamAName : m.teamBName;
      const finalScore = curA >= m.maxPoints ? `${curA} x ${curB}` : `${curB} x ${curA}`;
      const perdedor = curA >= m.maxPoints ? m.teamBName : m.teamAName;
      
      return `🏆 *BOCHA - PARTIDA FINALIZADA!* 🏆\n\n` +
        `🏁 *Vencedor:* 🎉 *${vencedor}* 🎉\n` +
        `📊 *Resultado Final:* ${curA} x ${curB}\n\n` +
        `• 🔴 *${m.teamAName}:* ${curA} pontos\n` +
        `• 🔵 *${m.teamBName}:* ${curB} pontos\n\n` +
        `🏆 *Evento:* ${m.stage || 'Torneio Local'}\n` +
        `📍 *Cancha:* ${m.location}\n` +
        `👨‍⚖️ *Condução:* Juiz ${m.referee}\n` +
        `⏱️ *Duração:* Das ${m.startTime || '--:--'} às ${m.endTime || '--:--'}\n\n` +
        `👏 _Parabéns a todos os atletas pelo excelente espetáculo de bocha! A súmula de jogo oficial foi gerada para impressão em A4._`;
    } else {
      return `📊 *BOCHA - PLACAR ATUALIZADO!* 📊\n\n` +
        `⚔️ *${m.teamAName}*  [ *${curA}* ]  x  [ *${curB}* ]  *${m.teamBName}*\n\n` +
        `🎯 *Meta do Jogo:* ${m.maxPoints} pontos\n` +
        `📍 *Local:* ${m.location}\n` +
        `🏃 *Rodada Atual:* ${m.rounds.length + 1}ª Rodada próxima de iniciar\n\n` +
        `💥 _O jogo está pegando fogo na cancha! Continue acompanhando!_`;
    }
  };

  const enviarAtualizacaoWhatsApp = (isFinished: boolean) => {
    const text = generateScoreWhatsAppMessage(match, isFinished);
    const encoded = encodeURIComponent(text);
    const cleanPhone = match.whatsappContact ? match.whatsappContact.replace(/\D/g, '') : '';
    const url = cleanPhone 
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    
    window.open(url, '_blank');
  };

  // Gravar uma nova rodada no placar
  const handleAddRound = () => {
    if (match.status !== 'live') return;

    const curA = getCurrentScore('A', match.rounds);
    const curB = getCurrentScore('B', match.rounds);

    const ptsA = roundWinner === 'A' ? roundPoints : 0;
    const ptsB = roundWinner === 'B' ? roundPoints : 0;

    const nextScoreA = curA + ptsA;
    const nextScoreB = curB + ptsB;

    const newRound: MatchRound = {
      id: match.rounds.length + 1,
      pointsA: ptsA,
      pointsB: ptsB,
      scoreA: nextScoreA,
      scoreB: nextScoreB,
      scoredBy: roundWinner
    };

    const updatedRounds = [...match.rounds, newRound];
    
    // Verifica se alguma equipe alcançou os pontos máximos
    let nextStatus: 'draft' | 'live' | 'finished' = match.status;
    let endT = match.endTime;
    if (nextScoreA >= match.maxPoints || nextScoreB >= match.maxPoints) {
      nextStatus = 'finished';
      const now = new Date();
      endT = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setShowConfetti(true);
    }

    const updatedMatch: MatchState = {
      ...match,
      rounds: updatedRounds,
      status: nextStatus,
      endTime: endT
    };

    saveMatchState(updatedMatch);

    // Se acabou, adiciona ao histórico logo de forma segura
    if (nextStatus === 'finished') {
      salvarNoHistorico(updatedMatch);
    }

    // Reseta inputs temporários de rodada
    setRoundPoints(1);
  };

  // Excluir a última rodada jogada (caso o juiz precise arbitrar novamente ou corrigir)
  const handleUndoLastRound = () => {
    if (match.rounds.length === 0) return;
    if (confirm("Deseja realmente remover os pontos da última rodada registrada?")) {
      const updatedRounds = [...match.rounds];
      updatedRounds.pop();

      const updatedMatch: MatchState = {
        ...match,
        rounds: updatedRounds,
        status: 'live', // Volta a ser live se estivesse finalizado
        endTime: undefined
      };

      saveMatchState(updatedMatch);
      setShowConfetti(false);
    }
  };

  // Finaliza a partida antecipadamente pelo juiz
  const handleForceFinishMatch = () => {
    setIsConfirmFinishOpen(true);
  };

  // Confirmação final da partida via botão do modal personalizado
  const handleConfirmFinishMatch = () => {
    const now = new Date();
    const endT = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    
    const updatedMatch: MatchState = {
      ...match,
      status: 'finished',
      endTime: endT
    };

    saveMatchState(updatedMatch);
    salvarNoHistorico(updatedMatch);
    setShowConfetti(true);
    setIsConfirmFinishOpen(false);
  };

  // Zerar jogo atual para começar um novo
  const handleResetMatch = () => {
    if (confirm("Quer zerar tudo e configurar um novo jogo de Bocha? O jogo atual em andamento será descartado.")) {
      const freshMatch: MatchState = {
        id: '',
        stage: 'Fase de Grupos',
        location: match.location,
        referee: match.referee,
        teamAName: 'Equipe Vermelha',
        teamBName: 'Equipe Azul',
        modality: 'duplas',
        playersA: ['', ''],
        playersB: ['', ''],
        substitutesA: [''],
        substitutesB: [''],
        maxPoints: 12,
        rounds: [],
        status: 'draft',
        createdAt: '',
        whatsappContact: match.whatsappContact,
        refereeNotes: ''
      };
      saveMatchState(freshMatch);
      setActiveTab('setup');
      setShowConfetti(false);
    }
  };

  // Salvar partida finalizada permanentemente no histórico local
  const salvarNoHistorico = (m: MatchState) => {
    const updatedHistory = [m, ...history.filter(item => item.id !== m.id)];
    setHistory(updatedHistory);
    localStorage.setItem('bocha_match_history', JSON.stringify(updatedHistory));
  };

  // Deletar do histórico
  const handleDeleteFromHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Deseja excluir esta partida permanentemente do histórico local?")) {
      const filtered = history.filter(h => h.id !== id);
      setHistory(filtered);
      localStorage.setItem('bocha_match_history', JSON.stringify(filtered));
    }
  };

  // Carregar partida antiga para visualização ou reimpressão
  const handleLoadFromHistory = (m: MatchState) => {
    saveMatchState(m);
    setActiveTab('placar');
    setShowConfetti(m.status === 'finished');
  };

  // Abre o visualizador prévio obrigatório da súmula
  const handlePrint = () => {
    setPreviewMatchState(match);
    setIsPreviewModalOpen(true);
  };

  // Exportar a súmula final em formato PDF (usando html2canvas e jsPDF carregados dinamicamente)
  const handleExportPDF = async () => {
    const currentPreview = previewMatchState || match;
    setIsExportingPDF(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      // Pegamos o elemento com id "printed-sumula-document" que está renderizado no modal
      const element = document.getElementById('printed-sumula-document');
      if (!element) {
        throw new Error('Elemento da súmula não encontrado para exportação.');
      }

      // Função de conversão de OKLCH para RGB para compatibilidade com o parser de CSS do html2canvas
      const oklchToRgb = (lStr: string, cStr: string, hStr: string, aStr: string = '1') => {
        const L = parseFloat(lStr);
        const C = parseFloat(cStr);
        const H_deg = parseFloat(hStr);
        const H = H_deg * Math.PI / 180;
        const alpha = parseFloat(aStr || '1');

        const a = C * Math.cos(H);
        const bInput = C * Math.sin(H);

        const l_ = L + 0.3963377774 * a + 0.2158037573 * bInput;
        const m_ = L - 0.1055613458 * a - 0.0638541728 * bInput;
        const s_ = L - 0.0894841775 * a - 1.2914855480 * bInput;

        const l = l_ * l_ * l_;
        const m = m_ * m_ * m_;
        const s = s_ * s_ * s_;

        const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
        const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
        const b_val = -0.0041960863 * l - 0.7034186147 * m + 1.7076218014 * s;

        const fn = (c: number) => {
          const abs = Math.abs(c);
          const sign = Math.sign(c);
          const converted = abs <= 0.0031308 ? 12.92 * abs : 1.055 * Math.pow(abs, 1 / 2.4) - 0.055;
          return Math.max(0, Math.min(255, Math.round(sign * converted * 255)));
        };

        const R = fn(r);
        const G = fn(g);
        const B = fn(b_val);

        return alpha === 1 || isNaN(alpha) ? `rgb(${R}, ${G}, ${B})` : `rgba(${R}, ${G}, ${B}, ${alpha})`;
      };

      const replaceOklchWithRgb = (str: string): string => {
        if (!str || typeof str !== 'string') return str;
        const oklchRegex = /oklch\(\s*([\d\.]+%?)\s+([\d\.]+%?)\s+([\d\.]+(?:deg)?)(?:\s*\/\s*([\d\.]+%?))?\s*\)/gi;
        return str.replace(oklchRegex, (match, l, c, h, a) => {
          try {
            let processedL = l;
            let processedC = c;
            if (l.endsWith('%')) {
              processedL = (parseFloat(l) / 100).toString();
            }
            if (c.endsWith('%')) {
              processedC = (parseFloat(c) / 100).toString();
            }
            let alpha = 1;
            if (a) {
              alpha = a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a);
            }
            return oklchToRgb(processedL, processedC, h, alpha.toString());
          } catch (e) {
            return match;
          }
        });
      };

      const convertSubtreeOklchToRgb = (root: HTMLElement) => {
        const elements = root.querySelectorAll('*');
        const allElements = [root, ...Array.from(elements)] as HTMLElement[];

        allElements.forEach((el) => {
          const win = el.ownerDocument?.defaultView || window;
          const computed = win.getComputedStyle(el);

          const props = [
            'color',
            'backgroundColor',
            'borderColor',
            'borderTopColor',
            'borderBottomColor',
            'borderLeftColor',
            'borderRightColor',
            'outlineColor',
            'boxShadow',
            'textShadow',
            'fill',
            'stroke'
          ];

          props.forEach((prop) => {
            const val = computed.getPropertyValue(prop) || (el.style as any)[prop];
            if (val && val.toLowerCase().includes('oklch')) {
              const cleanVal = replaceOklchWithRgb(val);
              el.style.setProperty(prop, cleanVal);
            }
          });
        });
      };

      const canvas = await html2canvas(element, {
        scale: 2.5, // Resolução excelente (alta definição)
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc, clonedElement) => {
          if (clonedElement) {
            convertSubtreeOklchToRgb(clonedElement as HTMLElement);
          }
        }
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Desenha a imagem cobrindo 100% da folha A4 vertical física
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      
      const fileName = `Sumula_${currentPreview.teamAName}_vs_${currentPreview.teamBName}_${currentPreview.createdAt || 'Jogo'}.pdf`
        .replace(/\s+/g, '_');
      
      pdf.save(fileName);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Não foi possível exportar a súmula em PDF. Use a função de Imprimir e escolha "Salvar como PDF" nas opções de destino.');
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Estilos de impressão injetados via tag style para perfeita formatação em papel A4 física em uma folha só
  const printStyles = `
    @media print {
      html, body {
        height: 100vh !important;
        overflow: hidden !important;
        background-color: white !important;
        color: black !important;
        font-family: 'Inter', system-ui, sans-serif !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      header, footer, nav, button, .no-print, #management-section, #app-header, #app-footer, .no-print * {
        display: none !important;
      }
      #application-container {
        background-color: white !important;
        height: 100vh !important;
        overflow: hidden !important;
        padding: 0 !important;
        margin: 0 !important;
        display: block !important;
      }
      #main-content {
        padding: 0 !important;
        margin: 0 !important;
        display: block !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      #print-sheet-section {
        background-color: white !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
        display: block !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      .print-only {
        display: block !important;
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        width: 210mm !important;
        height: 297mm !important;
        max-height: 297mm !important;
        min-height: 297mm !important;
        border: none !important;
        box-shadow: none !important;
        padding: 8mm 12mm 6mm 12mm !important;
        background: white !important;
        box-sizing: border-box !important;
        page-break-inside: avoid !important;
        page-break-after: avoid !important;
        page-break-before: avoid !important;
        overflow: hidden !important;
      }
      /* Estilos extras para encolher texto e tabelas só no papel para caber perfeitamente */
      .print-only table th, .print-only table td {
        padding: 2.5px 4px !important;
        font-size: 8.5px !important;
        line-height: 1.1 !important;
      }
      .print-only .space-y-6 > * + * {
        margin-top: 0.5rem !important; /* Encolhe de space-y-6 para space-y-2 em impressão */
      }
      .print-only .space-y-4 > * + * {
        margin-top: 0.35rem !important;
      }
      .print-only .p-3 {
        padding: 6px !important;
      }
      .print-only h2 {
        font-size: 14px !important;
        margin-bottom: 2px !important;
      }
      .print-only .pt-4 {
        padding-top: 6px !important;
      }
      .print-only .mt-6 {
        margin-top: 14px !important;
      }
      .print-only .border-2 {
        border-width: 1px !important;
      }
      .print-only .gap-4 {
        gap: 0.5rem !important;
      }
      /* Força cores pretas e cinzas de alta precisão */
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      /* Remove margens extras automáticas dos browsers */
      @page {
        size: A4 portrait;
        margin: 0 !important;
      }
    }
  `;

  // Cálculos do placar atual
  const scoreA = getCurrentScore('A', match.rounds);
  const scoreB = getCurrentScore('B', match.rounds);
  const isMatchFinished = match.status === 'finished';
  const leadingTeam = scoreA > scoreB ? 'A' : scoreB > scoreA ? 'B' : null;

  return (
    <div id="application-container" className="min-h-screen flex flex-col font-sans text-slate-800">
      
      {/* Injeta CSS de Impressão */}
      <style dangerouslySetInnerHTML={{ __html: printStyles }} />

      {/* CABEÇALHO DO APLICATIVO (Ocultado na impressão via no-print) */}
      <header id="app-header" className="no-print bg-slate-900 text-white shadow-xl border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-red-500 rounded-xl shadow-inner text-white flex items-center justify-center animate-pulse">
              <Trophy size={24} className="stroke-2" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-amber-300 bg-clip-text text-transparent flex items-center gap-1.5">
                BOCHAMASTER <span className="text-xs bg-amber-500/30 text-amber-300 px-2 py-0.5 rounded font-mono font-normal">SÚMULA DIGITAL</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">Placar Oficial e Gestão A4 de Canchas de Bocha</p>
            </div>
          </div>

          {/* Abas e Menus Centrais */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 w-full sm:w-auto">
            <button
              id="tab-btn-setup"
              onClick={() => setActiveTab('setup')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'setup'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Settings size={14} />
              Configurar Jogo
            </button>
            <button
              id="tab-btn-placar"
              onClick={() => setActiveTab('placar')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-all relative ${
                activeTab === 'placar'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Flame size={14} className={match.status === 'live' ? 'text-amber-400 animate-bounce' : ''} />
              Placar & Rodadas
              {match.status === 'live' && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              )}
            </button>
            <button
              id="tab-btn-historico"
              onClick={() => setActiveTab('historico')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'historico'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <FileSpreadsheet size={14} />
              Histórico ({history.length})
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-300 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/60 self-stretch sm:self-auto justify-between">
            <span className="flex items-center gap-1 text-slate-400">
              <Clock size={12} />
              {currentTime}
            </span>
            <span className="h-4 w-px bg-slate-700 hidden sm:block"></span>
            <button 
              onClick={handleLoadDemo}
              id="demo-load-btn"
              className="text-[11px] font-sans bg-slate-700 hover:bg-slate-600 text-amber-300 font-medium px-2 py-0.5 rounded-md transition-colors border border-amber-500/20"
            >
              ⚡ Jogo de Exemplo
            </button>
          </div>

        </div>
      </header>

      {/* CONTAINER PRINCIPAL DO APLICATIVO */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* PARTE ESQUERDA: CONFIGURADORES E MONITORIZAÇÃO DO PLACAR (Ocultado na impressão via no-print) */}
        <section id="management-section" className="no-print xl:col-span-7 flex flex-col gap-6 w-full">
          
          {/* ABA 1: CONFIGURAÇÃO DO JOGO (DRAFT O LIVE) */}
          {activeTab === 'setup' && (
            <div id="setup-panel" className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-6">
              
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Settings size={20} className="text-amber-500" />
                  Nova Cancha de Bocha
                </h2>
                <p className="text-xs text-slate-500">Defina os clubes, os atletas e as regras de pontuação para gerar a súmula correspondente.</p>
              </div>

              {/* DADOS GERAIS DO JOGO */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                    <MapPin size={13} className="text-slate-400" />
                    Local / Cancha
                  </label>
                  <input
                    type="text"
                    value={match.location}
                    onChange={(e) => saveMatchState({ ...match, location: e.target.value })}
                    placeholder="Ex: Cancha de Areia da Associação ou Cancha Sintética 1"
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                    <Trophy size={13} className="text-slate-400" />
                    Fase do Jogo / Evento
                  </label>
                  <input
                    type="text"
                    value={match.stage}
                    onChange={(e) => saveMatchState({ ...match, stage: e.target.value })}
                    placeholder="Ex: Fase de Grupos, Quartas de Final, Amistoso"
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1 font-sans">
                    👨‍⚖️ Nome do Juiz (Árbitro) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={match.referee}
                    onChange={(e) => saveMatchState({ ...match, referee: e.target.value })}
                    placeholder="Ex: Carlos Heitor"
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all font-medium text-slate-900 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                    🎯 Limite de Pontos da Partida
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[12, 15, 18, 24].map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        onClick={() => saveMatchState({ ...match, maxPoints: pts })}
                        className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                          match.maxPoints === pts
                            ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {pts} pts
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* SELETOR DE MODALIDADE (Simples, Duplas, Trios) */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <span className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                  Modalidade do Jogo (Bocha Oficial)
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'simples', label: 'Individual (Simples)', size: '1 Titular' },
                    { id: 'duplas', label: 'Duplas', size: '2 Titulares' },
                    { id: 'trios', label: 'Trios', size: '3 Titulares' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleModalityChange(mode.id as 'simples' | 'duplas' | 'trios')}
                      className={`p-3 rounded-lg border flex flex-col items-center justify-center transition-all ${
                        match.modality === mode.id
                          ? 'bg-slate-900 text-white border-slate-900 shadow-lg'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Users size={16} className="mb-1" />
                      <span className="text-xs font-bold">{mode.label}</span>
                      <span className={`text-[10px] mt-0.5 ${match.modality === mode.id ? 'text-amber-400' : 'text-slate-400'}`}>
                        {mode.size}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* CADASTRO DAS EQUIPES E JOGADORES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* LADO A: EQUIPE MANDANTE */}
                <div className="border border-red-100 rounded-xl p-4 bg-red-50/20 space-y-4">
                  <div className="flex items-center gap-2 mb-2 border-b border-red-100 pb-2">
                    <span className="w-3 h-3 rounded-full bg-red-600"></span>
                    <h3 className="font-bold text-red-950 text-sm">Equipe A (Mandante)</h3>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-red-900 mb-1">
                      Nome do Time / Clube
                    </label>
                    <input
                      type="text"
                      value={match.teamAName}
                      onChange={(e) => saveMatchState({ ...match, teamAName: e.target.value })}
                      placeholder="Ex: Associação Bocha Sul"
                      className="w-full text-sm bg-white border border-red-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-red-500 font-semibold text-red-950 outline-none"
                    />
                  </div>

                  {/* Atletas Titulares */}
                  <div className="space-y-3">
                    <label className="block text-[11px] font-bold text-red-900">
                      Atleta(s) Titular(es)
                    </label>
                    {match.playersA.map((player, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-mono text-red-500 font-bold">#{idx + 1}</span>
                        <input
                          type="text"
                          value={player}
                          onChange={(e) => handlePlayerChange('A', idx, e.target.value)}
                          placeholder={`Nome do Atleta ${idx + 1}`}
                          className="flex-1 text-sm bg-white border border-red-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-red-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Atletas Reservas */}
                  <div className="space-y-2 pt-2 border-t border-red-100/50">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-bold text-red-900">
                        Atletas Reserva / Suplentes
                      </label>
                      <button
                        type="button"
                        onClick={() => handleAddSubstitute('A')}
                        className="text-[10px] bg-red-100 hover:bg-red-200 text-red-800 font-bold px-2 py-0.5 rounded flex items-center gap-0.5"
                      >
                        <Plus size={10} /> Add
                      </button>
                    </div>
                    {match.substitutesA.map((res, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <input
                          type="text"
                          value={res}
                          onChange={(e) => handleSubstituteChange('A', idx, e.target.value)}
                          placeholder="Nome do Reserva"
                          className="flex-1 text-xs bg-white border border-red-200 rounded-lg px-2 py-1 focus:ring-2 focus:ring-red-500 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSubstitute('A', idx)}
                          className="p-1.5 hover:bg-red-100 text-red-600 rounded"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* LADO B: EQUIPE VISITANTE */}
                <div className="border border-blue-100 rounded-xl p-4 bg-blue-50/20 space-y-4">
                  <div className="flex items-center gap-2 mb-2 border-b border-blue-100 pb-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                    <h3 className="font-bold text-blue-950 text-sm">Equipe B (Visitante)</h3>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-blue-900 mb-1">
                      Nome do Time / Clube
                    </label>
                    <input
                      type="text"
                      value={match.teamBName}
                      onChange={(e) => saveMatchState({ ...match, teamBName: e.target.value })}
                      placeholder="Ex: C. Bocha Ipê"
                      className="w-full text-sm bg-white border border-blue-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500 font-semibold text-blue-950 outline-none"
                    />
                  </div>

                  {/* Atletas Titulares */}
                  <div className="space-y-3">
                    <label className="block text-[11px] font-bold text-blue-900">
                      Atleta(s) Titular(es)
                    </label>
                    {match.playersB.map((player, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-mono text-blue-500 font-bold">#{idx + 1}</span>
                        <input
                          type="text"
                          value={player}
                          onChange={(e) => handlePlayerChange('B', idx, e.target.value)}
                          placeholder={`Nome do Atleta ${idx + 1}`}
                          className="flex-1 text-sm bg-white border border-blue-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Atletas Reservas */}
                  <div className="space-y-2 pt-2 border-t border-blue-100/50">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-bold text-blue-900">
                        Atletas Reserva / Suplentes
                      </label>
                      <button
                        type="button"
                        onClick={() => handleAddSubstitute('B')}
                        className="text-[10px] bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold px-2 py-0.5 rounded flex items-center gap-0.5"
                      >
                        <Plus size={10} /> Add
                      </button>
                    </div>
                    {match.substitutesB.map((res, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <input
                          type="text"
                          value={res}
                          onChange={(e) => handleSubstituteChange('B', idx, e.target.value)}
                          placeholder="Nome do Reserva"
                          className="flex-1 text-xs bg-white border border-blue-200 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSubstitute('B', idx)}
                          className="p-1.5 hover:bg-blue-100 text-blue-600 rounded"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* NOTIFICAÇÃO DO WHATSAPP DE AJUSTE */}
              <div className="bg-amber-50 rounded-xl border border-amber-200/70 p-4 space-y-2">
                <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1">
                  <Send size={12} />
                  Notificações de Partida (WhatsApp)
                </h4>
                <p className="text-[11px] text-amber-800">
                  Ao clicar em &quot;Iniciar Partida&quot;, o sistema gerará e abrirá um template completo para avisar no grupo de esportes da associação o começo de jogo.
                </p>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-amber-900 mb-1">
                    Número Opcional do WhatsApp do Grupo/Contato (com código país & DDD)
                  </label>
                  <input
                    type="tel"
                    value={match.whatsappContact || ''}
                    onChange={(e) => saveMatchState({ ...match, whatsappContact: e.target.value })}
                    placeholder="Ex: 5551999998888 (Se vazio, abre busca de contatos no WhatsApp)"
                    className="w-full text-xs bg-white border border-amber-200 rounded-lg px-3 py-2 text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-amber-500 outline-none font-mono"
                  />
                </div>
              </div>

              {/* BOTÃO START DO JOGO */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  id="start-match-btn"
                  onClick={handleStartMatch}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold py-3.5 px-6 rounded-xl hover:shadow-lg active:scale-95 hover:from-emerald-700 hover:to-teal-700 transition-all flex items-center justify-center gap-2.5 text-base shadow-md cursor-pointer"
                >
                  <CheckCircle size={20} />
                  Iniciar Partida Oficial & Enviar WhatsApp
                </button>
                
                {match.rounds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('placar')}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-5 py-3 rounded-xl transition-all text-sm border border-slate-200"
                  >
                    Ver Jogo Atual
                  </button>
                )}
              </div>

            </div>
          )}

          {/* ABA 2: PLACAR DE JOGO E CONTROLES DE RODADA */}
          {activeTab === 'placar' && (
            <div id="scoreboard-panel" className="space-y-6">
              
              {/* CARTÃO STATUS E PLACAR DIGITAL GIGANTE */}
              <div className="bg-slate-950 text-white rounded-2xl shadow-xl overflow-hidden border border-slate-800 relative">
                
                {/* Cabeçalho do Placar */}
                <div className="bg-slate-900/90 text-[11px] font-mono tracking-widest uppercase py-2 px-6 flex justify-between border-b border-slate-800 text-slate-400">
                  <span>⚽ CANCHA: {match.location || 'GERAL'}</span>
                  <span className="flex items-center gap-1">
                    <span className={`inline-block w-2 h-2 rounded-full ${match.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></span>
                    {match.status === 'live' ? 'EM ANDAMENTO' : 'APURADO / ENCERRADO'}
                  </span>
                  <span>{match.stage}</span>
                </div>

                {/* Placar Principal de Ambas as Equipes */}
                <div className="p-6 sm:p-8 flex items-center justify-between relative">
                  
                  {/* Detalhe de fundo */}
                  <div className="absolute inset-x-0 top-0 bottom-0 flex items-center justify-center pointer-events-none opacity-5">
                    <Trophy size={160} />
                  </div>

                  {/* Equipe A */}
                  <div className="flex-1 flex flex-col items-center text-center">
                    <span className="bg-red-600 text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full mb-3 text-white tracking-wider flex items-center gap-1 shadow-sm">
                      🔴 MANDANTE
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 line-clamp-1 max-w-[150px] sm:max-w-none">
                      {match.teamAName}
                    </h3>
                    <div className="text-5xl sm:text-7xl font-extrabold font-mono text-red-500 my-3 select-none flex items-center">
                      <AnimatedScore score={scoreA} />
                      {leadingTeam === 'A' && (
                        <span className="text-xl text-amber-400 ml-1 block animate-bounce" title="Líder do jogo">★</span>
                      )}
                    </div>
                    
                    {/* Jogadores do lado A */}
                    <div className="text-[11px] text-slate-400 font-medium">
                      {match.playersA.filter(p => p.trim() !== '').join(' • ') || 'S/ atleta'}
                    </div>
                  </div>

                  {/* Divisor Versus de Pontuação */}
                  <div className="px-4 flex flex-col items-center justify-center">
                    <div className="text-xs bg-slate-800 px-3 py-1.5 rounded-full text-slate-400 font-bold border border-slate-700 select-none">
                      VS
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono mt-2 uppercase">
                      Meta: {match.maxPoints} pts
                    </div>
                  </div>

                  {/* Equipe B */}
                  <div className="flex-1 flex flex-col items-center text-center">
                    <span className="bg-blue-600 text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full mb-3 text-white tracking-wider flex items-center gap-1 shadow-sm">
                      🔵 VISITANTE
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-100 line-clamp-1 max-w-[150px] sm:max-w-none">
                      {match.teamBName}
                    </h3>
                    <div className="text-5xl sm:text-7xl font-extrabold font-mono text-blue-500 my-3 select-none flex items-center">
                      <AnimatedScore score={scoreB} />
                      {leadingTeam === 'B' && (
                        <span className="text-xl text-amber-400 ml-1 block animate-bounce" title="Líder do jogo">★</span>
                      )}
                    </div>

                    {/* Jogadores do lado B */}
                    <div className="text-[11px] text-slate-400 font-medium">
                      {match.playersB.filter(p => p.trim() !== '').join(' • ') || 'S/ atleta'}
                    </div>
                  </div>

                </div>

                {/* Resultados Finais e Vencedor */}
                {isMatchFinished && (
                  <div className="bg-amber-500/20 py-4 px-6 border-t border-amber-500/30 text-center flex flex-col items-center justify-center gap-1 animate-fade-in">
                    <div className="flex items-center gap-1.5">
                      <Trophy size={18} className="text-amber-400 animate-spin" />
                      <span className="text-sm font-extrabold tracking-wide text-amber-300 uppercase">
                        VENCEDOR DA CANCHA: {scoreA >= match.maxPoints ? match.teamAName : match.teamBName}!
                      </span>
                    </div>
                    <p className="text-slate-300 text-xs">
                      Súmula preenchida e encerrada às {match.endTime || '--:--'}. Pronta para assinatura e arquivo físico!
                    </p>
                  </div>
                )}

              </div>

              {/* SEÇÃO DINÂMICA: INSERÇÃO DE RODADA (Apenas enquanto estiver LIVE/EM ANDAMENTO) */}
              {match.status === 'live' ? (
                <div id="add-round-control" className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Plus size={16} className="text-amber-500" strokeWidth={3} />
                      Lançar {match.rounds.length + 1}ª Rodada (Parcial)
                    </h3>
                    <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-bold">
                      Juiz: {match.referee || 'Não cadastrado'}
                    </span>
                  </div>

                  {/* Seletor do Time Marcador */}
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setRoundWinner('A')}
                      className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        roundWinner === 'A'
                          ? 'border-red-500 bg-red-50/50 text-red-950 shadow-md ring-1 ring-red-400'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] font-bold">A</span>
                      <span className="text-xs font-bold line-clamp-1">{match.teamAName}</span>
                      <span className="text-[10px] text-slate-400">Pontuou nesta rodada</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRoundWinner('B')}
                      className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        roundWinner === 'B'
                          ? 'border-blue-500 bg-blue-50/50 text-blue-950 shadow-md ring-1 ring-blue-400'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-bold">B</span>
                      <span className="text-xs font-bold line-clamp-1">{match.teamBName}</span>
                      <span className="text-[10px] text-slate-400">Pontuou nesta rodada</span>
                    </button>
                  </div>

                  {/* Quantidade de Bochas Claras / Próximas (Pontos Máximo 4 por rodada normalmente) */}
                  <div>
                    <label className="block text-xs font-extrabold text-slate-500 mb-2 uppercase tracking-tight">
                      Quantas Bochas ficaram mais próximas (Pontos da rodada)?
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 4].map((pts) => (
                        <button
                          key={pts}
                          type="button"
                          onClick={() => setRoundPoints(pts)}
                          className={`py-3 text-sm font-extrabold rounded-lg border transition-all ${
                            roundPoints === pts
                              ? 'bg-slate-900 border-slate-950 text-white shadow-md scale-105'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-base">{pts}</span> {pts === 1 ? 'Ponto' : 'Pontos'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Botão de gravação da rodada */}
                  <div className="pt-2">
                    <button
                      type="button"
                      id="save-round-btn"
                      onClick={handleAddRound}
                      className={`w-full py-3.5 rounded-xl text-white font-extrabold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer ${
                        roundWinner === 'A' 
                          ? 'bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700' 
                          : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                      }`}
                    >
                      <UserCheck size={18} />
                      Gravar Pontuação: +{roundPoints} {roundPoints === 1 ? 'ponto' : 'pontos'} para {roundWinner === 'A' ? match.teamAName : match.teamBName}
                    </button>
                  </div>

                </div>
              ) : (
                <div className="bg-emerald-50 rounded-2xl border border-emerald-200/60 p-6 text-center space-y-4">
                  <div className="inline-flex p-3 bg-emerald-100 text-emerald-800 rounded-full">
                    <FileCheck size={28} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-emerald-950">Partida Oficial Apurada!</h3>
                    <p className="text-xs text-emerald-800 mt-1">
                      A pontuação oficial foi confirmada pelo juiz {match.referee}. A súmula está no formato padrão A4 para ser impressa e assinada pelos capitães na quadra.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
                    >
                      <Printer size={14} />
                      Imprimir Súmula Oficiada (A4)
                    </button>
                    <button
                      type="button"
                      onClick={() => enviarAtualizacaoWhatsApp(true)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
                    >
                      <Send size={14} className="text-emerald-400" />
                      Enviar Resultados via WhatsApp
                    </button>
                  </div>
                </div>
              )}

              {/* TABELA DE PARCIAIS (HISTÓRICO DE RODADAS DO JOGO ATUAL) */}
              <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={14} className="text-slate-400" />
                    Quadro de Parciais (Rodadas)
                  </h3>
                  {match.rounds.length > 0 && match.status === 'live' && (
                    <button
                      type="button"
                      onClick={handleUndoLastRound}
                      className="text-[11px] font-bold text-red-600 hover:text-red-700 flex items-center gap-0.5"
                    >
                      <RotateCcw size={12} />
                      Corrigir Última Rodada
                    </button>
                  )}
                </div>

                {match.rounds.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    Nenhuma rodada jogada nesta partida ainda. Use o painel acima para registrar.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-extrabold uppercase select-none">
                          <th className="px-4 py-2.5 text-center w-16">Rodada</th>
                          <th className="px-4 py-2.5 text-center text-red-600">Parcial {match.teamAName}</th>
                          <th className="px-4 py-2.5 text-center bg-red-50/20 text-red-700 w-28">Total {match.teamAName}</th>
                          <th className="px-4 py-2.5 text-center text-slate-400">Placar</th>
                          <th className="px-4 py-2.5 text-center bg-blue-50/20 text-blue-700 w-28">Total {match.teamBName}</th>
                          <th className="px-4 py-2.5 text-center text-blue-600">Parcial {match.teamBName}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-xs">
                        {match.rounds.map((rd, i) => (
                          <tr key={rd.id} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3 text-center text-slate-500 font-bold">
                              {rd.id}ª
                            </td>
                            <td className="px-4 py-3 text-center text-rose-600 font-bold">
                              {rd.pointsA > 0 ? `+${rd.pointsA}` : '-'}
                            </td>
                            <td className="px-4 py-3 text-center bg-red-50/20 text-red-700 font-extrabold">
                              {rd.scoreA} pts
                            </td>
                            <td className="px-4 py-3 text-center bg-slate-50/30 text-slate-600 font-bold">
                              {rd.scoreA} x {rd.scoreB}
                            </td>
                            <td className="px-4 py-3 text-center bg-blue-50/20 text-blue-700 font-extrabold">
                              {rd.scoreB} pts
                            </td>
                            <td className="px-4 py-3 text-center text-blue-600 font-bold">
                              {rd.pointsB > 0 ? `+${rd.pointsB}` : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* CAMPO DE NOTAS E OBSERVAÇÕES DO JUIZ */}
              <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-5 space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  👨‍⚖️ Relatório / Observações do Juiz da Partida
                </label>
                <textarea
                  value={match.refereeNotes || ''}
                  onChange={(e) => saveMatchState({ ...match, refereeNotes: e.target.value })}
                  placeholder="Escreva eventuais penalidades, interrupções por chuva, substituições efetuadas ou detalhes importantes para constarem impressos na súmula em A4."
                  rows={3}
                  className="w-full text-xs border border-slate-200 bg-slate-50 rounded-lg p-3 outline-none focus:ring-1 focus:ring-amber-500 focus:bg-white focus:border-amber-500 transition-all text-slate-800"
                />
              </div>

              {/* OPÇÕES ADICIONAIS DO PAINEL GERAIS */}
              <div className="flex flex-wrap justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetMatch}
                  className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-4 py-2.5 rounded-lg border border-red-200 flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw size={14} />
                  Reiniciar Placar / Cancelar Jogo
                </button>

                <div className="flex gap-2">
                  {match.status === 'live' && (
                    <>
                      <button
                        type="button"
                        onClick={() => enviarAtualizacaoWhatsApp(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-lg border border-slate-200 flex items-center gap-1.5"
                      >
                        <Share2 size={14} className="text-emerald-600" />
                        Avisar Placar Parcial no WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={handleForceFinishMatch}
                        className="bg-slate-900 border border-slate-950 text-white hover:bg-slate-800 text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1.5"
                      >
                        <CheckCircle size={14} className="text-amber-400" />
                        Encerrar Jogo Manualmente
                      </button>
                    </>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ABA 3: HISTÓRICO DE JOGOS ANTERIORES */}
          {activeTab === 'historico' && (
            <div id="history-panel" className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
              
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet size={20} className="text-amber-500" />
                  Histórico de Partidas Salvas
                </h2>
                <p className="text-xs text-slate-500">Recupere ou reimprima súmulas anteriores arquivadas em seu navegador local.</p>
              </div>

              {history.length === 0 ? (
                <div id="history-empty" className="py-12 text-center text-slate-400 text-sm space-y-3">
                  <p>Nenhuma partida terminada no histórico até o momento.</p>
                  <button 
                    onClick={handleLoadDemo} 
                    className="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-4 py-2 rounded-lg hover:bg-amber-100 transition-colors"
                  >
                    🚀 Carregar Exemplo Demonstrativo
                  </button>
                </div>
              ) : (
                <div id="history-list animate-fade-in" className="space-y-3">
                  {history.map((h) => {
                    const hA = getCurrentScore('A', h.rounds);
                    const hB = getCurrentScore('B', h.rounds);
                    const isWinA = hA >= h.maxPoints;
                    const isWinB = hB >= h.maxPoints;

                    return (
                      <div
                        key={h.id}
                        onClick={() => handleLoadFromHistory(h)}
                        className="p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md cursor-pointer transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-50/50"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded uppercase font-mono">
                              {h.modality}
                            </span>
                            <span className="text-slate-400 text-xs flex items-center gap-0.5">
                              <Calendar size={11} />
                              {h.createdAt}
                            </span>
                            <span className="text-slate-400 text-xs flex items-center gap-0.5" title="Horário">
                              <Clock size={11} />
                              {h.startTime} - {h.endTime}
                            </span>
                            {h.startTime && h.endTime && (
                              <span className="text-amber-800 bg-amber-50 border border-amber-200/50 text-[10px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm select-none" title="Duração total da partida">
                                ⏱️ {calculateMatchDuration(h.startTime, h.endTime)}
                              </span>
                            )}
                          </div>
                          
                          <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <span 
                              className={isWinA ? 'text-emerald-700 underline font-extrabold flex items-center gap-1' : 'text-slate-700 flex items-center gap-1'} 
                              title={isWinA ? "Vencedor do Jogo" : undefined}
                            >
                              {isWinA && <Trophy size={14} className="text-amber-500 fill-amber-400 shrink-0 animate-pulse" />}
                              {h.teamAName}
                            </span>
                            <span className="bg-slate-200/80 px-2 py-0.5 rounded text-xs select-none">
                              {hA} x {hB}
                            </span>
                            <span 
                              className={isWinB ? 'text-emerald-700 underline font-extrabold flex items-center gap-1' : 'text-slate-700 flex items-center gap-1'} 
                              title={isWinB ? "Vencedor do Jogo" : undefined}
                            >
                              {h.teamBName}
                              {isWinB && <Trophy size={14} className="text-amber-500 fill-amber-400 shrink-0 animate-pulse" />}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-500">
                            🏢 Cancha: <span className="font-medium">{h.location}</span> | 👨‍⚖️ Juiz: <span className="font-medium">{h.referee}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-auto select-none">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewMatchState(h);
                              setIsPreviewModalOpen(true);
                            }}
                            className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 p-2 rounded-lg text-xs font-bold flex items-center gap-1"
                            title="Visualizar e Exportar Súmula Oficial em A4"
                          >
                            <Printer size={13} />
                            Visualizar/Imprimir
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteFromHistory(h.id, e)}
                            className="text-red-500 border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 p-2 rounded-lg"
                            title="Remover do histórico"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

        </section>

        {/* PARTE DIREITA: A SÚMULA IMPRESSA OFICIAL EM A4 (PREVIEW INTERATIVO E IMPRESSÃO) */}
        <section id="print-sheet-section" className="xl:col-span-5 flex flex-col items-center bg-slate-100 p-4 sm:p-6 rounded-2xl border border-slate-200/80 gap-6 w-full xl:sticky xl:top-24">
          
          <div className="no-print w-full flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
                <Printer size={16} className="text-amber-600" />
                Visualização A4 da Súmula
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Súmula oficial pronta para verificação.</p>
            </div>
            
            <button
              onClick={() => {
                setPreviewMatchState(match);
                setIsPreviewModalOpen(true);
              }}
              type="button"
              className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={14} className="stroke-[2.5]" />
              Visualizar & Imprimir
            </button>
          </div>

          {/* O ENVOLTÓRIO DA SÚMULA EM FORMATO FOLHA A4 VERTICAL */}
          <div className="w-full flex justify-center overflow-x-auto p-1">
            <OfficialSumulaDocument matchState={match} isMounted={isMounted} forPrint={false} />
          </div>

        </section>

      </main>

      {/* FOOTER DO APP (Ocultado na impressão via no-print) */}
      <footer id="app-footer" className="no-print bg-slate-900 text-slate-400 border-t border-slate-800 py-6 text-xs text-center mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-1">
          <p>© 2026 BochaMaster. Desenvolvido para Clubes e Federações de Bocha.</p>
          <p className="text-[10px] text-slate-500">
            Imprima as súmulas geradas diretamente em papel A4 oficial. Compatível com envio de alerta e início de jogos pelo WhatsApp.
          </p>
        </div>
      </footer>

      {/* MODAL DE VISUALIZAÇÃO PRÉVIA E EXPORTAÇÃO A4 */}
      <AnimatePresence>
        {isPreviewModalOpen && (
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4 no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full flex flex-col h-[92vh] sm:h-[88vh] overflow-hidden"
            >
              {/* Cabeçalho do Modal */}
              <div className="border-b border-slate-800 p-4 flex items-center justify-between bg-slate-950/40">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                    <FileCheck size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      Visualização de Súmula Oficial
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Valide as informações calculadas antes da impressão.</p>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    setIsPreviewModalOpen(false);
                    setPreviewMatchState(null);
                  }}
                  type="button"
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
                  title="Fechar"
                >
                  <span className="sr-only">Fechar</span>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Barra de Ações Rápidas */}
              <div className="bg-slate-950/70 p-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                
                {/* Dica de Impressão */}
                <div className="text-slate-400 leading-relaxed max-w-md">
                  <span className="font-extrabold text-amber-500 flex items-center gap-1 uppercase tracking-wider text-[10px] mb-0.5">
                    💡 COMO OBTER TAMAÑO MÁXIMO EM PAPEL A4:
                  </span>
                  No seu navegador (Chrome/Edge/Safari), defina as margens como <strong className="text-slate-200">&quot;Nenhuma&quot; ou &quot;Zero&quot;</strong> e ative a opção <strong className="text-slate-200 font-bold">&quot;Gráficos de segundo plano&quot;</strong> para preservar os detalhes.
                </div>

                {/* Botões */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleExportPDF}
                    disabled={isExportingPDF}
                    type="button"
                    className="flex-1 md:flex-none uppercase font-black bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95 text-[11px]"
                  >
                    {isExportingPDF ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Exportando PDF...
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet size={15} />
                        Exportar PDF
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      // Dispara a impressão física nativa
                      window.print();
                    }}
                    type="button"
                    className="flex-1 md:flex-none uppercase font-black bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95 text-[11px]"
                  >
                    <Printer size={15} className="stroke-[2.5]" />
                    Imprimir Súmula (A4)
                  </button>
                </div>

              </div>

              {/* Área do Documento Scrollável */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-950 flex justify-center items-start">
                <div className="w-full max-w-[21cm] shadow-2xl relative select-text border border-slate-800 rounded bg-white">
                  <OfficialSumulaDocument matchState={previewMatchState || match} isMounted={isMounted} forPrint={true} />
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL DE CONFIRMAÇÃO PERSONALIZADA DE ENCERRAMENTO */}
      <AnimatePresence>
        {isConfirmFinishOpen && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 no-print">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-slate-900 border border-slate-800 rounded-2xl shadow-3xl max-w-lg w-full overflow-hidden"
            >
              {/* Cabeçalho */}
              <div className="p-5 border-b border-slate-800 flex items-center gap-3 bg-slate-950/20">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
                  <Flame size={20} className="animate-pulse text-amber-500 fill-amber-400" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white uppercase tracking-wider">
                    Confirmar Encerramento
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Evite encerramentos acidentais da partida oficial.</p>
                </div>
              </div>

              {/* Conteúdo com Resumo do Placar */}
              <div className="p-6 space-y-4">
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Você está prestes a encerrar esta partida manualmente. O placar atual será gravado de forma permanente no histórico e na súmula oficial de bocha.
                </p>

                {/* Bloco de Resumo do Jogo */}
                <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center border-b border-slate-800 pb-1.5 font-mono">
                    Resumo do Placar Atual
                  </div>

                  <div className="grid grid-cols-7 gap-1 items-center py-2">
                    {/* Equipe A */}
                    <div className="col-span-2 text-right space-y-1">
                      <span className="text-xs font-bold text-white block truncate">{match.teamAName}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">MANDANTE</span>
                    </div>

                    {/* Placar A */}
                    <div className="col-span-1 text-center font-mono text-xl font-black text-red-500 bg-red-500/10 py-1 px-1.5 rounded-lg ml-auto">
                      {scoreA}
                    </div>

                    {/* Versos */}
                    <div className="col-span-1 text-center text-xs text-slate-500 font-extrabold font-mono">
                      X
                    </div>

                    {/* Placar B */}
                    <div className="col-span-1 text-center font-mono text-xl font-black text-blue-500 bg-blue-500/10 py-1 px-1.5 rounded-lg mr-auto">
                      {scoreB}
                    </div>

                    {/* Equipe B */}
                    <div className="col-span-2 text-left space-y-1">
                      <span className="text-xs font-bold text-white block truncate">{match.teamBName}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">VISITANTE</span>
                    </div>
                  </div>

                  {/* Vencedor Indicado */}
                  <div className="text-center pt-2 border-t border-slate-800 flex justify-center items-center">
                    {scoreA > scoreB ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                        <Trophy size={12} className="text-amber-400 fill-amber-400 animate-bounce" /> Vencedor: {match.teamAName}
                      </span>
                    ) : scoreB > scoreA ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                        <Trophy size={12} className="text-amber-400 fill-amber-400 animate-bounce" /> Vencedor: {match.teamBName}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-slate-800 text-slate-400 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                        Partida empatada ({scoreA} a {scoreB})
                      </span>
                    )}
                  </div>
                </div>

                {/* Quadro de Informações do Jogo */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 font-mono bg-slate-950/20 p-2.5 rounded-lg border border-slate-800">
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase">Campeonato:</span>
                    <span className="font-bold text-slate-200 block truncate">{match.stage || 'Sem fase'}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-500 uppercase">Localização:</span>
                    <span className="font-bold text-slate-200 block truncate">{match.location || 'Não informada'}</span>
                  </div>
                  <div className="mt-1.5">
                    <span className="block text-[9px] text-slate-500 uppercase">Árbitro:</span>
                    <span className="font-bold text-slate-200 block truncate">{match.referee || 'Sem juiz'}</span>
                  </div>
                  <div className="mt-1.5">
                    <span className="block text-[9px] text-slate-500 uppercase">Parciais:</span>
                    <span className="font-bold text-slate-200 block truncate">{match.rounds.length} rodadas</span>
                  </div>
                </div>
              </div>

              {/* Rodapé de Ações */}
              <div className="p-4 bg-slate-950/40 border-t border-slate-800 flex gap-3">
                <button
                  onClick={() => setIsConfirmFinishOpen(false)}
                  type="button"
                  className="flex-1 font-bold text-xs uppercase bg-slate-800 hover:bg-slate-700 text-slate-300 py-3 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  Voltar ao Jogo
                </button>
                <button
                  onClick={handleConfirmFinishMatch}
                  type="button"
                  className="flex-1 font-black text-xs uppercase bg-amber-500 hover:bg-amber-600 text-slate-950 py-3 rounded-xl transition-all cursor-pointer shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle size={15} className="stroke-[2.5]" />
                  Sim, Encerrar Jogo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

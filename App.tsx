import React, { useState, useEffect } from 'react';
import { Plus, Share2, Lock } from 'lucide-react';
import Timeline from './components/Timeline';
import OperationForm from './components/OperationForm';
import SmartAdd from './components/SmartAdd';
import { Logo } from './components/Logo';
import { Operation, Berth, OperationStatus } from './types';
import { format } from 'date-fns';

// Mock Data for initial load (fallback)
const MOCK_OPS: Operation[] = [
  {
    id: '1',
    shipName: 'MV Genco Aquitaine',
    shipType: 'Handysize',
    berth: Berth.BERTH_SOUTH,
    status: OperationStatus.ALONGSIDE,
    eta: new Date(new Date().setHours(0, 0, 0, 0)).toISOString(),
    startTime: new Date(new Date().setHours(6, 0, 0, 0)).toISOString(),
    endTime: new Date(new Date().setDate(new Date().getDate() + 4)).toISOString(),
    quantity: '18.500',
    cargo: 'Ureia',
    draft: '11.40',
    consignee: 'Timac',
    agent: 'Fenix'
  },
  {
    id: '2',
    shipName: 'MV Ocean Scallion',
    shipType: 'Panamax',
    berth: Berth.BERTH_SOUTH,
    status: OperationStatus.EXPECTED,
    eta: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString(),
    startTime: new Date(new Date().setDate(new Date().getDate() + 12)).toISOString(),
    endTime: new Date(new Date().setDate(new Date().getDate() + 16)).toISOString(),
    quantity: '62.000',
    cargo: 'AS Standard',
    draft: '12.00',
    consignee: 'Fertimport',
    agent: 'Fertimport'
  },
  {
    id: '3',
    shipName: 'MV Royal',
    shipType: 'Handysize',
    berth: Berth.BERTH_NORTH,
    status: OperationStatus.EXPECTED,
    eta: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
    startTime: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
    endTime: new Date(new Date().setDate(new Date().getDate() + 8)).toISOString(),
    quantity: '28.000',
    cargo: 'Ureia',
    draft: '11.00',
    consignee: 'Tecnogram',
    agent: 'Zport'
  }
];

const App: React.FC = () => {
  const [currentDate] = useState(new Date()); // Date state kept static or updated via system time
  const [operations, setOperations] = useState<Operation[]>(MOCK_OPS);
  const [isReadOnly, setIsReadOnly] = useState(false);
  
  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOp, setEditingOp] = useState<Operation | null>(null);

  // Inicialização: Verifica URL para modo cliente e dados compartilhados
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    const dataParam = params.get('data');

    if (modeParam === 'client') {
      setIsReadOnly(true);
    }

    if (dataParam) {
      try {
        // Se houver dados na URL, usa eles (Snapshot compartilhado)
        const parsedData = JSON.parse(decodeURIComponent(dataParam));
        setOperations(parsedData);
        // Retornamos aqui para não carregar do localStorage e misturar dados
        return; 
      } catch (e) {
        console.error("Erro ao ler dados da URL:", e);
        alert("O link compartilhado parece estar corrompido. Carregando dados locais.");
      }
    }

    // Se não houver dados na URL, tenta carregar do LocalStorage
    const saved = localStorage.getItem('portOps_data');
    if (saved) {
      try {
        setOperations(JSON.parse(saved));
      } catch (e) {
        console.error("Erro ao ler LocalStorage:", e);
      }
    }
  }, []);

  // Persistência: Salva no localStorage APENAS se não estiver em modo leitura
  useEffect(() => {
    if (!isReadOnly) {
      localStorage.setItem('portOps_data', JSON.stringify(operations));
    }
  }, [operations, isReadOnly]);

  const handleSaveOperation = (op: Operation) => {
    if (isReadOnly) return; 

    setOperations(prev => {
      const exists = prev.find(p => p.id === op.id);
      if (exists) {
        return prev.map(p => p.id === op.id ? op : p);
      }
      return [...prev, op];
    });
    setIsFormOpen(false);
    setEditingOp(null);
  };

  const handleDeleteOperation = (id: string) => {
    if (isReadOnly) return; 

    setOperations(prev => prev.filter(p => p.id !== id));
    setIsFormOpen(false);
    setEditingOp(null);
  };

  const handleEditClick = (op: Operation) => {
    setEditingOp(op);
    setIsFormOpen(true);
  };

  const handleAddClick = () => {
    if (isReadOnly) return;
    setEditingOp(null);
    setIsFormOpen(true);
  };

  const handleSmartOpsParsed = (newOps: Operation[]) => {
    setOperations(prev => [...prev, ...newOps]);
  };

  const handleShareLink = () => {
    const dataString = encodeURIComponent(JSON.stringify(operations));
    
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'client');
    url.searchParams.set('data', dataString);
    
    const fullUrl = url.toString();

    navigator.clipboard.writeText(fullUrl)
      .then(() => {
        alert('Link copiado com sucesso! Ele contém uma cópia exata dos dados atuais.');
      })
      .catch((err) => {
        console.error('Erro ao copiar automaticamente:', err);
        const userCopy = window.prompt("Copie o link abaixo para compartilhar:", fullUrl);
      });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col">
      {/* Modern White Header with Shadow */}
      <header className="bg-white sticky top-0 z-30 shadow-sm border-b border-slate-200">
         <div className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            
            {/* Logo Area */}
            <div className="flex items-center gap-6">
               <Logo className="h-12 w-auto" />
               <div className="hidden md:block h-8 w-px bg-slate-200"></div>
               <div className="hidden md:block">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Porto Aratu</h2>
                  <span className="text-xs text-slate-500 font-medium">Gestão de Operações</span>
               </div>
            </div>

            {/* Info Area - Compact & Modern */}
            <div className="flex items-center gap-6 text-right">
               <div className="hidden sm:block">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Densidade</div>
                  <div className="text-sm font-bold text-slate-700">1,023</div>
               </div>
               <div className="text-right">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Última Atualização</div>
                  <div className="text-sm font-bold text-slate-800 font-mono">
                     {format(new Date(), "dd/MM HH:mm")}
                  </div>
               </div>
               
               {isReadOnly && (
                  <div className="ml-2 flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-200 text-orange-700 rounded-full text-xs font-bold uppercase tracking-wide">
                    <Lock size={12} /> Modo Leitura
                  </div>
               )}
            </div>
         </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8 max-w-[1600px] mx-auto w-full flex flex-col gap-6">
        
        {/* Navigation Toolbar (Simplified) */}
        <div className="flex flex-col md:flex-row md:items-center justify-end gap-4">
          
          {/* Actions Buttons */}
          <div className="flex gap-3">
             {!isReadOnly && (
               <>
                <button 
                  onClick={handleShareLink}
                  className="bg-white border border-slate-200 text-slate-600 hover:border-[#4F00BC] hover:text-[#4F00BC] px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 shadow-sm"
                >
                  <Share2 size={16} /> Compartilhar
                </button>
                <button 
                  onClick={handleAddClick}
                  className="bg-[#4F00BC] hover:bg-[#3e0094] text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-md shadow-indigo-200"
                >
                  <Plus size={18} /> Novo Navio
                </button>
               </>
             )}
          </div>
        </div>

        {/* AI Assistant - Hidden in Read Only Mode */}
        {!isReadOnly && (
          <SmartAdd currentDate={currentDate} onOperationsParsed={handleSmartOpsParsed} />
        )}

        {/* Visualization Area */}
        <div className="flex-grow animate-in fade-in duration-500">
            <Timeline 
              currentDate={currentDate} 
              operations={operations} 
              onOperationClick={handleEditClick}
            />
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <OperationForm 
          initialData={editingOp}
          selectedDate={currentDate}
          onSave={handleSaveOperation}
          onDelete={handleDeleteOperation}
          onClose={() => setIsFormOpen(false)}
          readOnly={isReadOnly}
        />
      )}
    </div>
  );
};

export default App;
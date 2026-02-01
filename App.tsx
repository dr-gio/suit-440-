
import React, { useState, useMemo } from 'react';
import { PROCEDURES, INITIAL_ADDITIONAL_SERVICES, INCLUDED_SERVICES, POLICIES } from './constants';
import { Procedure, QuoteItem, ClientInfo, Category, AdditionalService } from './types';
import { getGeminiConsultation } from './services/geminiService';
import { 
  ChevronRight, 
  Search, 
  CheckCircle, 
  Trash2,
  X,
  Sparkles,
  LayoutDashboard,
  FileDown,
  Loader2,
  Stethoscope,
  Activity,
  Plus
} from 'lucide-react';

declare var html2pdf: any;

const App: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [cart, setCart] = useState<QuoteItem[]>([]);
  const [additionalServices, setAdditionalServices] = useState<AdditionalService[]>(INITIAL_ADDITIONAL_SERVICES);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isConsulting, setIsConsulting] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [clientInfo, setClientInfo] = useState<ClientInfo>({ name: '', email: '', phone: '', city: 'Barranquilla', age: '' });
  const [step, setStep] = useState<'selection' | 'checkout' | 'success'>('selection');
  const [searchTerm, setSearchTerm] = useState('');
  const [manualDiscount, setManualDiscount] = useState<number>(0);
  const [prontoPagoPercentage, setProntoPagoPercentage] = useState<number>(10);

  const subtotalProcedures = useMemo(() => cart.reduce((acc, item) => acc + (item.isObsequio ? 0 : item.customPrice), 0), [cart]);
  const prontoPagoDiscount = useMemo(() => subtotalProcedures * (prontoPagoPercentage / 100), [subtotalProcedures, prontoPagoPercentage]);
  const totalSurgery = subtotalProcedures - prontoPagoDiscount;
  const selectedAdditional = useMemo(() => additionalServices.filter(s => s.selected), [additionalServices]);
  const subtotalAdditional = useMemo(() => selectedAdditional.reduce((acc, s) => acc + s.price, 0), [selectedAdditional]);
  const finalTotal = totalSurgery + subtotalAdditional - manualDiscount;

  const filteredProcedures = useMemo(() => {
    return PROCEDURES.filter(p => {
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchTerm]);

  const toggleCartItem = (procedure: Procedure) => {
    setCart(prev => {
      const existing = prev.find(item => item.procedure.id === procedure.id);
      if (existing) return prev.filter(item => item.procedure.id !== procedure.id);
      return [...prev, { procedure, customPrice: procedure.basePrice, isObsequio: procedure.isObsequio || false, note: '' }];
    });
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(item => item.procedure.id !== id));
  const updateItemPrice = (id: string, newPrice: number) => setCart(prev => prev.map(item => item.procedure.id === id ? { ...item, customPrice: newPrice } : item));
  const updateItemNote = (id: string, note: string) => setCart(prev => prev.map(item => item.procedure.id === id ? { ...item, note } : item));
  const toggleItemObsequio = (id: string) => setCart(prev => prev.map(item => item.procedure.id === id ? { ...item, isObsequio: !item.isObsequio, customPrice: !item.isObsequio ? 0 : item.procedure.basePrice } : item));
  const updateAdditionalPrice = (id: string, newPrice: number) => setAdditionalServices(prev => prev.map(s => s.id === id ? { ...s, price: newPrice } : s));
  const toggleAdditional = (id: string) => setAdditionalServices(prev => prev.map(s => s.id === id ? { ...s, selected: !s.selected } : s));

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;
    const userMsg = userInput;
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setUserInput('');
    setIsConsulting(true);
    const botResponse = await getGeminiConsultation(userMsg);
    setChatMessages(prev => [...prev, { role: 'bot', text: botResponse || 'Error.' }]);
    setIsConsulting(false);
  };

  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;
    setIsGeneratingPDF(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const element = document.getElementById('quote-document');
    if (!element) {
      setIsGeneratingPDF(false);
      return;
    }

    const opt = {
      margin: 0,
      filename: `440Clinic_${clientInfo.name.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        width: 800,
        windowWidth: 800,
        scrollX: 0,
        scrollY: 0
      },
      jsPDF: { unit: 'px', format: [800, element.offsetHeight], orientation: 'portrait' }
    };

    try {
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF Error:", error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-100 font-sans text-slate-900">
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col no-print hidden lg:flex">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-sky-500 rounded-xl flex items-center justify-center font-black shadow-lg shadow-sky-500/20">440</div>
            <span className="font-black tracking-tight text-xl uppercase italic">Clinic</span>
          </div>
        </div>
        <nav className="flex-grow p-4 space-y-2 mt-4">
          <button onClick={() => setStep('selection')} className={`w-full flex items-center space-x-3 px-4 py-4 rounded-2xl transition-all ${step === 'selection' ? 'bg-sky-500 shadow-lg shadow-sky-500/20' : 'hover:bg-white/5 text-slate-400'}`}>
            <Stethoscope className="w-5 h-5" />
            <span className="text-sm font-bold">Seleccionar Cirugías</span>
          </button>
        </nav>
      </aside>

      <main className="flex-grow flex flex-col min-h-screen">
        <header className="bg-white border-b border-slate-200 h-20 flex items-center justify-between px-10 no-print sticky top-0 z-40">
           <h2 className="font-black text-slate-800 text-lg uppercase tracking-tight">
             {step === 'selection' ? 'Procedimientos y Cirugías' : step === 'checkout' ? 'Personalización' : 'Vista Previa'}
           </h2>
           <div className="flex items-center space-x-4">
              {cart.length > 0 && step === 'selection' && (
                <button onClick={() => setStep('checkout')} className="bg-sky-600 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-sky-600/20 hover:bg-sky-700 transition-all flex items-center">
                  Proceder ({cart.length}) <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              )}
              {step !== 'selection' && (
                 <button onClick={() => setStep('selection')} className="text-slate-500 hover:text-slate-800 transition-colors text-xs font-bold uppercase tracking-widest px-5 py-2.5 border border-slate-300 rounded-xl">
                    Volver
                 </button>
              )}
           </div>
        </header>

        <div className="p-6 max-w-[1600px] mx-auto w-full">
          {step === 'selection' && (
            <div className="animate-fadeIn space-y-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex space-x-1.5 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
                  {['All', ...Object.values(Category)].map(cat => (
                    <button key={cat} onClick={() => setSelectedCategory(cat as any)} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all whitespace-nowrap uppercase tracking-widest ${selectedCategory === cat ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>
                      {cat === 'All' ? 'Ver Todos' : cat}
                    </button>
                  ))}
                </div>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input type="text" placeholder="Buscar cirugía..." className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-bold" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {filteredProcedures.map(proc => {
                  const isSelected = cart.some(item => item.procedure.id === proc.id);
                  return (
                    <div key={proc.id} onClick={() => toggleCartItem(proc)} className={`bg-white rounded-2xl p-4 border-2 transition-all cursor-pointer flex flex-col justify-between min-h-[110px] relative group ${isSelected ? 'border-sky-500 bg-sky-50/50 ring-2 ring-sky-500/10' : 'border-white hover:border-slate-200 shadow-sm'}`}>
                      <div>
                        <div className="flex justify-between items-start mb-2">
                           <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">{proc.category}</span>
                           {isSelected ? <CheckCircle className="w-4 h-4 text-sky-500" /> : <Plus className="w-4 h-4 text-slate-200 group-hover:text-slate-400" />}
                        </div>
                        <h3 className="font-black text-slate-900 text-xs uppercase tracking-tight line-clamp-2">{proc.name}</h3>
                      </div>
                      <div className="mt-2 flex justify-between items-center opacity-80">
                        <span className="text-[9px] font-black text-sky-700">$ {proc.basePrice.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'checkout' && (
            <div className="animate-fadeIn grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest">1. Detalles Quirúrgicos</h3>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {cart.map(item => (
                      <div key={item.procedure.id} className="p-6 flex flex-col space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                             <h4 className="font-black text-slate-900 text-sm uppercase">{item.procedure.name}</h4>
                             <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Base: ${item.procedure.basePrice.toLocaleString()}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                             <button onClick={() => toggleItemObsequio(item.procedure.id)} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase border transition-all ${item.isObsequio ? 'bg-amber-100 text-amber-700 border-amber-300' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>Regalo</button>
                             <div className="relative">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] font-bold">$</span>
                               <input type="number" disabled={item.isObsequio} className="pl-6 pr-3 py-2 w-32 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black outline-none" value={item.customPrice || ''} onChange={e => updateItemPrice(item.procedure.id, Number(e.target.value))} />
                             </div>
                             <button onClick={() => removeFromCart(item.procedure.id)} className="text-red-200 hover:text-red-400 p-1.5"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                        <textarea className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-medium text-slate-600 h-16 outline-none" placeholder="Anotación para el paciente..." value={item.note || ''} onChange={e => updateItemNote(item.procedure.id, e.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6">
                   <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-4">2. Gastos IPS / Post-Op</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {additionalServices.map(s => (
                        <div key={s.id} className={`p-4 rounded-xl border flex justify-between items-center transition-all ${s.selected ? 'border-sky-500 bg-sky-50/50' : 'border-slate-100 bg-white'}`}>
                           <div className="flex items-center space-x-3 cursor-pointer" onClick={() => toggleAdditional(s.id)}>
                              <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${s.selected ? 'bg-sky-600 border-sky-600' : 'bg-white border-slate-300'}`}>
                                 {s.selected && <CheckCircle className="w-2.5 h-2.5 text-white" />}
                              </div>
                              <span className="text-[10px] font-black text-slate-700 uppercase">{s.name}</span>
                           </div>
                           <input type="number" className="w-24 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-black" value={s.price} onChange={e => updateAdditionalPrice(s.id, Number(e.target.value))} />
                        </div>
                      ))}
                   </div>
                </div>

                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-6">
                   <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-4">3. Datos Paciente</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <input type="text" placeholder="Nombre completo" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" value={clientInfo.name} onChange={e => setClientInfo({...clientInfo, name: e.target.value})} />
                     <input type="number" placeholder="Edad" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs" value={clientInfo.age} onChange={e => setClientInfo({...clientInfo, age: e.target.value})} />
                   </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                 <div className="bg-[#0F172A] text-white p-8 rounded-[2.5rem] shadow-2xl sticky top-28 border-t-8 border-sky-500">
                    <h3 className="text-lg font-black mb-6 uppercase italic">Presupuesto</h3>
                    <div className="space-y-4 text-xs mb-8">
                       <div className="flex justify-between text-slate-400"><span>Cirugías</span><span className="font-black text-white">$ {subtotalProcedures.toLocaleString()}</span></div>
                       <div className="flex justify-between text-green-400 font-bold bg-green-950/20 p-2.5 rounded-xl"><span>Dcto. Pronto Pago ({prontoPagoPercentage}%)</span><span>- $ {prontoPagoDiscount.toLocaleString()}</span></div>
                       <div className="flex justify-between text-slate-400"><span>IPS / Insumos</span><span className="font-black text-white">$ {subtotalAdditional.toLocaleString()}</span></div>
                       <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                          <span className="text-[10px] uppercase font-black text-slate-500">Total Inversión</span>
                          <span className="text-3xl font-black text-sky-400">${finalTotal.toLocaleString()}</span>
                       </div>
                    </div>
                    <button onClick={() => setStep('success')} disabled={!clientInfo.name || cart.length === 0} className="w-full bg-sky-600 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-sky-500 disabled:opacity-20 transition-all">
                      GENERAR PDF FINAL
                    </button>
                 </div>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="animate-scaleIn flex flex-col items-center space-y-10 pb-20">
               {/* PDF DOCUMENT START */}
               <div id="quote-document" className="bg-white shadow-2xl" style={{ width: '800px', margin: '0 auto', boxSizing: 'border-box', border: '1px solid #e2e8f0' }}>
                  <div className="bg-[#1E293B] p-16 text-white flex justify-between items-end border-b-[10px] border-sky-600">
                     <div className="space-y-2">
                       <h1 className="text-5xl font-black tracking-tighter italic uppercase" style={{ fontFamily: 'Playfair Display' }}>440 Clinic</h1>
                       <p className="text-[12px] uppercase tracking-[0.5em] font-black text-sky-400">Propuesta Quirúrgica by Dr. Gio</p>
                     </div>
                     <div className="text-right text-[10px] font-black opacity-80 uppercase tracking-widest leading-relaxed">
                        <p>www.drgiovannifuentes.com</p>
                        <p>Cirujano Plástico Certificado SCCP</p>
                     </div>
                  </div>

                  <div className="p-16 space-y-12 bg-white">
                     <div className="grid grid-cols-2 gap-12">
                        <div className="border-l-4 border-slate-900 pl-8">
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">PACIENTE</span>
                             <p className="text-2xl font-black text-slate-900 uppercase mt-2 leading-none">{clientInfo.name}</p>
                             <p className="text-xs font-black text-slate-500 uppercase mt-1">Edad: {clientInfo.age || '--'} Años</p>
                        </div>
                        <div className="border-l-4 border-slate-100 pl-8">
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">FECHA DE EXPEDICIÓN</span>
                             <p className="text-lg font-black text-slate-800 mt-2 uppercase">{new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                             <p className="text-[10px] font-black text-sky-600 uppercase tracking-widest mt-1">Ubicación: {clientInfo.city}</p>
                        </div>
                     </div>

                     <div className="bg-slate-50 p-10 rounded-[2.5rem] text-center border border-slate-100">
                        <p className="text-slate-800 text-xl font-medium italic leading-snug" style={{ fontFamily: 'Playfair Display' }}>
                          "Diseñamos resultados naturales que resuenan con tu esencia. Tu cuerpo es el lienzo, nuestra técnica es el arte."
                        </p>
                     </div>

                     <div className="space-y-8">
                        <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter border-b-2 border-slate-100 pb-2">Plan Quirúrgico</h3>
                        <div className="space-y-6">
                          {cart.map(item => (
                            <div key={item.procedure.id} className="relative bg-white border border-slate-200 rounded-[2rem] p-10 shadow-sm" style={{ pageBreakInside: 'avoid' }}>
                               <div className="flex justify-between items-start mb-4">
                                 <h4 className="font-black text-2xl text-slate-900 uppercase tracking-tight">{item.procedure.name}</h4>
                                 <span className="text-xl font-black text-slate-900">
                                   {item.isObsequio ? '$ 0.00' : `$ ${item.customPrice.toLocaleString()}`}
                                 </span>
                               </div>
                               <p className="text-[14px] text-slate-600 leading-relaxed font-normal pdf-justify" style={{ textAlign: 'justify' }}>
                                 {item.procedure.description}
                               </p>
                               {item.note && (
                                 <div className="mt-6 p-6 bg-sky-50/50 rounded-2xl border-l-4 border-sky-400">
                                    <p className="text-[9px] font-black text-sky-600 uppercase tracking-widest mb-1">Notas Médicas Específicas:</p>
                                    <p className="text-xs text-slate-700 font-bold italic pdf-justify" style={{ textAlign: 'justify' }}>{item.note}</p>
                                 </div>
                               )}
                            </div>
                          ))}
                        </div>
                     </div>

                     {selectedAdditional.length > 0 && (
                       <div className="space-y-6">
                          <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter border-b-2 border-slate-100 pb-2">Gastos IPS y Servicios Post-Operatorios</h3>
                          <div className="bg-slate-50 rounded-[2rem] border border-slate-200 divide-y divide-slate-200 overflow-hidden">
                             {selectedAdditional.map(s => (
                               <div key={s.id} className="p-6 flex justify-between items-center px-8">
                                 <span className="text-xs font-black text-slate-700 uppercase">{s.name} {s.sessions ? `(${s.sessions} ses)` : ''}</span>
                                 <span className="text-xs font-black text-slate-900">$ {s.price.toLocaleString()}</span>
                               </div>
                             ))}
                             <div className="p-6 bg-slate-100 flex justify-between items-center px-8 border-t-2 border-slate-200">
                               <span className="text-[10px] font-black text-slate-500 uppercase">Subtotal Complementos</span>
                               <span className="text-lg font-black text-slate-900">$ {subtotalAdditional.toLocaleString()}</span>
                             </div>
                          </div>
                       </div>
                     )}

                     <div className="pt-8">
                        <div className="bg-[#1E293B] p-12 rounded-[3rem] text-white shadow-2xl flex justify-between items-center border-t-8 border-sky-500">
                           <div className="space-y-2">
                              <span className="text-sky-400 font-black tracking-[0.4em] uppercase text-[10px]">Inversión Final Sugerida</span>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Válido por 30 días</p>
                           </div>
                           <div className="text-right">
                              <span className="text-6xl font-black text-white">$ {finalTotal.toLocaleString()}</span>
                              <p className="text-xs font-black text-sky-500 mt-3 tracking-widest uppercase">COP</p>
                           </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-16 pt-10">
                        <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b border-slate-100 pb-1">Nuestra Promesa</h4>
                          <ul className="space-y-4">
                             {INCLUDED_SERVICES.map((item, i) => (
                               <li key={i} className="flex items-start">
                                 <div className="w-2 h-2 bg-sky-500 rounded-full mt-1.5 mr-4 flex-shrink-0" />
                                 <span className="text-[11px] text-slate-700 font-bold leading-relaxed pdf-justify" style={{ textAlign: 'justify' }}>{item}</span>
                               </li>
                             ))}
                          </ul>
                        </div>
                        <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b border-slate-100 pb-1">Políticas de Pago</h4>
                          <ul className="space-y-4">
                             {POLICIES.map((policy, i) => (
                               <li key={i} className="text-[11px] text-slate-800 font-bold leading-relaxed pdf-justify" style={{ textAlign: 'justify' }}>{policy}</li>
                             ))}
                          </ul>
                        </div>
                     </div>

                     <div className="pt-28 flex flex-col items-center">
                        <div className="w-64 h-[1px] bg-slate-200 mb-6" />
                        <p className="font-black text-slate-900 text-xl uppercase tracking-tighter">Dr. Giovanni A. Fuentes M.</p>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Cirujano Plástico Certificado SCCP</p>
                     </div>
                  </div>
               </div>
               {/* PDF DOCUMENT END */}

               <div className="flex flex-col sm:flex-row gap-4 no-print py-10">
                  <button onClick={handleDownloadPDF} disabled={isGeneratingPDF} className="flex items-center px-12 py-5 bg-sky-600 text-white rounded-full font-black uppercase tracking-widest text-[10px] hover:bg-sky-500 shadow-xl disabled:opacity-50 min-w-[300px] justify-center transition-all">
                    {isGeneratingPDF ? <Loader2 className="w-5 h-5 mr-3 animate-spin" /> : <FileDown className="w-5 h-5 mr-3" />}
                    {isGeneratingPDF ? 'Procesando...' : 'Descargar Propuesta PDF'}
                  </button>
                  <button onClick={() => setStep('selection')} className="px-12 py-5 bg-slate-900 text-white rounded-full font-black uppercase tracking-widest text-[10px] hover:bg-slate-800 border border-white/5 min-w-[300px] justify-center transition-all">
                    Cambiar Selección
                  </button>
               </div>
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-10 right-10 z-50 no-print">
        {!isChatOpen ? (
          <button onClick={() => setIsChatOpen(true)} className="w-14 h-14 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all border-4 border-sky-500/20 group">
            <Sparkles className="w-6 h-6 text-sky-400 group-hover:animate-pulse" />
          </button>
        ) : (
          <div className="w-80 h-[500px] bg-white rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-slideUp">
            <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
              <div className="flex items-center space-x-2">
                 <Activity className="w-4 h-4 text-sky-400" />
                 <span className="text-[9px] font-black tracking-widest uppercase">Asistente 440</span>
              </div>
              <button onClick={() => setIsChatOpen(false)}><X className="w-4 h-4 opacity-40 hover:opacity-100" /></button>
            </div>
            <div className="flex-grow overflow-y-auto p-6 bg-slate-50 space-y-4">
               {chatMessages.map((msg, i) => (
                 <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`p-4 rounded-2xl text-[10px] font-bold leading-relaxed max-w-[90%] shadow-sm ${msg.role === 'user' ? 'bg-sky-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'}`}>
                     {msg.text}
                   </div>
                 </div>
               ))}
               {isConsulting && <div className="p-3 bg-white border border-slate-200 rounded-2xl w-12 text-center text-[10px] animate-pulse">...</div>}
            </div>
            <div className="p-4 bg-white border-t border-slate-100 flex items-center space-x-3">
               <input type="text" className="flex-grow bg-slate-50 rounded-xl px-4 py-3 text-[10px] font-bold outline-none" placeholder="Pregunta..." value={userInput} onChange={e => setUserInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} />
               <button onClick={handleSendMessage} className="bg-sky-600 text-white p-3 rounded-xl"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        .animate-scaleIn { animation: scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .pdf-justify { 
           text-align: justify !important; 
           hyphens: auto;
           text-justify: inter-word !important;
           word-break: break-word;
           overflow-wrap: break-word;
        }
        @media print {
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default App;

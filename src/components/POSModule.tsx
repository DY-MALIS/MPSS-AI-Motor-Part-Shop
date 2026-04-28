/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  RefreshCw, 
  Check, 
  Search, 
  Package, 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingCart,
  X,
  CreditCard,
  QrCode,
  DollarSign,
  Printer,
  AlertCircle,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { identifyPart } from '../services/geminiService';
import { Part } from '../types';
import HistoryModule from './HistoryModule';

export default function POSModule() {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<{part: Part, qty: number}[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedProductForInfo, setSelectedProductForInfo] = useState<Part | null>(null);
  const [checkoutStatus, setCheckoutStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetch('/api/parts')
      .then(res => res.json())
      .then(data => {
        setParts(data);
        setLoading(false);
      });
  }, []);

  const addToCart = (part: Part) => {
    setCart(prev => {
      const existing = prev.find(item => item.part.id === part.id);
      if (existing) {
        return prev.map(item => item.part.id === part.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { part, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.part.id === id) {
        return { ...item, qty: Math.max(1, item.qty + delta) };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.part.id !== id));
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(err);
      alert("Camera access denied or not available.");
    }
  };

  const captureAndIdentify = async () => {
    if (!canvasRef.current || !videoRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0);
    
    const b64 = canvas.toDataURL('image/jpeg').split(',')[1];
    setIsSearching(true);
    
    // AI Identification
    const result = await identifyPart(b64);
    if (result) {
      console.log("AI Result:", result);
      // In a real app, we'd search the DB for result.name
      alert(`AI Suggestion: ${result.name} for ${result.models.join(', ')}`);
    }
    
    setIsSearching(false);
    setShowCamera(false);
    const stream = video.srcObject as MediaStream;
    stream.getTracks().forEach(t => t.stop());
  };

  const handleCheckout = async () => {
    setCheckoutStatus('processing');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(i => ({ 
            partId: i.part.id, 
            quantity: i.qty, 
            price: i.part.price 
          })),
          clerkId: 'user_admin'
        })
      });
      if (res.ok) {
        setCheckoutStatus('success');
        // Removed auto-close timeout as per user request to show log after pay
      }
    } catch (err) {
      console.error(err);
      setCheckoutStatus('idle');
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.part.price * item.qty), 0);
  const filteredParts = parts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Search & Entry Section */}
      <div className="xl:col-span-2 space-y-6">
        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-bold text-white mb-2 uppercase tracking-tighter">POS Terminal / ការលក់</h2>
            <p className="text-slate-500 mb-8 text-sm">Secure checkout system / ប្រព័ន្ធទូទាត់ប្រាក់</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={startCamera}
                className="group flex flex-col items-center justify-center gap-4 border-2 border-dashed border-slate-800 hover:border-sky-500/50 hover:bg-sky-500/5 p-12 rounded-2xl transition-all"
              >
                <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera className="w-8 h-8 text-sky-500" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-white uppercase tracking-tight">VISUAL PART ID</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-semibold">Gemini Multi-modal</p>
                </div>
              </button>

              <div className="flex flex-col items-center justify-center gap-4 border border-slate-800 bg-slate-950/20 p-12 rounded-2xl">
                <div className="w-full relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search by Name or SKU / ស្វែងរកតាមឈ្មោះ ឬ លេខកូដ"
                    className="w-full bg-slate-900 border border-slate-800 py-3 pl-10 pr-4 rounded-xl text-sm focus:border-sky-500 outline-none text-slate-200"
                  />
                </div>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Manual Node Entry</p>
              </div>
            </div>
          </div>

          {/* Camera Overlay */}
          {showCamera && (
            <div className="absolute inset-0 z-50 bg-[#020617] flex flex-col items-center justify-center p-8">
              <div className="w-full max-w-lg aspect-video bg-slate-900 rounded-2xl overflow-hidden relative shadow-2xl ring-1 ring-slate-800">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute inset-0 border-2 border-sky-500/30 pointer-events-none" />
                <div className="absolute top-4 left-4 flex gap-2">
                   <div className="bg-sky-600 text-slate-950 text-[10px] px-2 py-0.5 rounded font-bold uppercase animate-pulse">Scanning Channel 01</div>
                </div>
              </div>
              <div className="mt-8 flex gap-4">
                <button 
                  onClick={() => {
                    setShowCamera(false);
                    const stream = videoRef.current?.srcObject as MediaStream;
                    stream?.getTracks().forEach(t => t.stop());
                  }}
                  className="px-6 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-white transition-colors"
                >
                  Terminate
                </button>
                <button 
                   onClick={captureAndIdentify}
                   disabled={isSearching}
                   className="px-8 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-sky-500/40 disabled:opacity-50 active:scale-95 transition-all"
                >
                  {isSearching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {isSearching ? 'Analyzing...' : 'Execute Identify'}
                </button>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          )}
        </div>

        {/* Quick Pick - now in Sleek glass style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {loading ? (
             <div className="col-span-full py-12 text-center text-slate-600 italic text-xs uppercase tracking-widest">
               Syncing product registry...
             </div>
           ) : filteredParts.length === 0 ? (
             <div className="col-span-full py-12 text-center text-slate-600 italic text-xs uppercase tracking-widest">
               No matching entities found.
             </div>
           ) : filteredParts.map(part => (
             <div 
               key={part.id} 
               className="glass-panel p-4 rounded-2xl hover:border-sky-500/30 cursor-pointer group transition-all relative overflow-hidden"
             >
               <div className="flex justify-between items-start mb-2">
                 <span className="px-2 py-0.5 bg-sky-500/10 text-sky-400 text-[10px] font-black uppercase tracking-widest rounded-md">
                   {part.category}
                 </span>
                 <button 
                   onClick={(e) => {
                     e.stopPropagation();
                     setSelectedProductForInfo(part);
                   }}
                   className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-500 hover:text-white"
                 >
                   <Info className="w-3.5 h-3.5" />
                 </button>
               </div>
               <div>
                 <h4 className="text-xs font-bold text-white truncate">{part.name}</h4>
                 <p className="text-[9px] font-mono text-slate-500 mb-2 uppercase">{part.sku}</p>
                 <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-200">${part.price.toFixed(2)}</span>
                    <button 
                      onClick={() => addToCart(part)}
                      className="bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-slate-950 p-1 rounded-md transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                 </div>
               </div>
             </div>
           ))}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="glass-panel rounded-3xl flex flex-col h-full sticky top-24 max-h-[calc(100vh-140px)]">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
           <h3 className="text-sm font-bold text-white uppercase tracking-widest">Your Cart / កញ្ចប់ទំនិញ</h3>
           <span className="text-sky-400 text-[10px] font-mono tracking-tighter uppercase">{cart.length} Items</span>
        </div>
        
        <div className="flex-1 overflow-auto p-4 space-y-4 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <ShoppingCart className="w-8 h-8 text-slate-800 mb-2" />
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-700">Buffer Empty</p>
            </div>
          ) : (
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  key={item.part.id} 
                  className="flex gap-3 p-3 bg-slate-950/40 rounded-xl border border-slate-800/50"
                >
                   <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate uppercase">{item.part.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">${item.part.price.toFixed(2)}</p>
                   </div>
                   <div className="flex items-center gap-1.5">
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateQty(item.part.id, -1); }}
                        className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-500 hover:text-sky-400 transition-colors"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="text-[10px] font-mono font-bold w-4 text-center">{item.qty}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateQty(item.part.id, 1); }}
                        className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-500 hover:text-sky-400 transition-colors"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeFromCart(item.part.id); }}
                        className="p-1 text-slate-700 hover:text-rose-500 ml-1 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                   </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        <div className="p-6 bg-slate-950/20 border-t border-slate-800 space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] uppercase tracking-widest text-slate-500 font-bold">
              <span>Subtotal</span>
              <span className="font-mono">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800 mt-2">
              <span className="uppercase tracking-tighter italic">Total / សរុប</span>
              <span className="font-mono text-sky-400">${total.toFixed(2)}</span>
            </div>
          </div>
          
          <button 
            disabled={cart.length === 0}
            onClick={() => setShowCheckout(true)}
            className="w-full py-4 bg-sky-500 hover:bg-sky-600 text-slate-950 font-bold text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-sky-500/20 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50"
          >
            Go to Pay / ទៅកាន់កន្លែងបង់ប្រាក់
          </button>
        </div>
      </div>

      {/* Checkout Modal with KHQR */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ 
                opacity: 1, 
                scale: 1, 
                y: 0,
                maxWidth: checkoutStatus === 'success' ? '1000px' : '512px'
              }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-panel w-full rounded-[2.5rem] overflow-hidden flex flex-col transition-all duration-500"
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em] flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-sky-500" />
                  {checkoutStatus === 'success' ? 'Sale Summary & History' : 'Terminal Payment'}
                </h3>
                <button 
                  onClick={() => {
                    if (checkoutStatus === 'success') {
                      setCart([]);
                      setCheckoutStatus('idle');
                    }
                    setShowCheckout(false);
                  }} 
                  className="w-10 h-10 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all border border-slate-700/50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 space-y-8 flex-1 overflow-auto custom-scrollbar">
                {checkoutStatus === 'success' ? (
                  <div className="space-y-8">
                    <div className="flex flex-col md:flex-row items-center gap-8 bg-emerald-500/5 p-8 rounded-3xl border border-emerald-500/20">
                      <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Check className="w-10 h-10 text-emerald-500" />
                      </div>
                      <div className="text-center md:text-left flex-1">
                        <h4 className="text-2xl font-bold text-white uppercase tracking-tighter">Sale Completed</h4>
                        <p className="text-slate-500 text-sm italic mt-1">Transaction recorded and invoice generated.</p>
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => window.print()}
                          className="px-6 py-3 border border-slate-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-2"
                        >
                          <Printer className="w-4 h-4 text-sky-400" />
                          Print Invoice
                        </button>
                        <button 
                          onClick={() => {
                            setCart([]);
                            setCheckoutStatus('idle');
                            setShowCheckout(false);
                          }}
                          className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95"
                        >
                          New Order
                        </button>
                      </div>
                    </div>

                    {/* Digital Invoice Preview */}
                    <div className="bg-white rounded-[2rem] p-8 text-slate-900 shadow-2xl relative overflow-hidden print:shadow-none">
                      <div className="absolute top-0 left-0 w-full h-2 bg-sky-500" />
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <h2 className="text-2xl font-black italic tracking-tighter">POS INVOICE</h2>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Order #INV-{Date.now().toString().slice(-6)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black">MENGHORNG KIM</p>
                          <p className="text-[8px] text-slate-400 uppercase font-bold">Authorized Retailer</p>
                        </div>
                      </div>

                      <div className="space-y-4 mb-8">
                        {cart.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm">
                            <div className="flex flex-col">
                              <span className="font-bold">{item.name}</span>
                              <span className="text-[10px] text-slate-400">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                            </div>
                            <span className="font-black">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t-2 border-dashed border-slate-100 pt-6 space-y-2">
                        <div className="flex justify-between items-center text-xs text-slate-500 font-bold">
                          <span>Subtotal</span>
                          <span>${total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs text-slate-500 font-bold">
                          <span>Tax (0%)</span>
                          <span>$0.00</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <span className="text-sm font-black uppercase italic">Total Paid</span>
                          <span className="text-2xl font-black text-sky-600">${total.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="mt-10 pt-6 border-t border-slate-50 text-center">
                        <div className="inline-block px-4 py-1 rounded-full bg-emerald-50 text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-4">
                          Verified by KHQR
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase italic">Thank you for your business!</p>
                      </div>
                    </div>
                    
                    <div className="pt-12 border-t border-slate-800">
                      <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Recent Activity Log</h5>
                      <HistoryModule />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-2xl">
                        <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Items Registry</p>
                        <p className="text-lg font-bold text-white">{cart.reduce((s, i) => s + i.qty, 0)} Units</p>
                      </div>
                      <div className="p-4 bg-sky-500/5 border border-sky-500/20 rounded-2xl">
                        <p className="text-[10px] text-sky-500 uppercase font-bold mb-1">Total Payable</p>
                        <p className="text-lg font-bold text-sky-400">${total.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-500 tracking-widest px-2">
                        <QrCode className="w-3 h-3" />
                        Scan KHQR to Initiate Transfer
                      </div>
                      
                      <div className="aspect-[3/4] bg-white rounded-3xl p-6 relative group overflow-hidden shadow-2xl shadow-sky-500/5">
                        <button 
                          onClick={() => setShowCheckout(false)}
                          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all border border-slate-100 shadow-sm"
                          title="Dismiss Payment"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="w-full h-full bg-white rounded-3xl flex flex-col items-center justify-between py-8 px-4 relative shadow-sm border border-slate-100">
                           {/* ABA & KHQR Logos Header */}
                           <div className="w-full flex justify-between items-start px-2 mb-4">
                              <div className="flex flex-col">
                                 <div className="bg-[#E11F26] text-white text-[10px] font-black px-2 py-0.5 rounded leading-none italic uppercase">KHQR</div>
                                 <p className="text-[6px] text-slate-400 font-bold uppercase mt-0.5">Scan for payment</p>
                              </div>
                              <img src="https://mir-s3-cdn-cf.behance.net/projects/404/69595a101744215.Y3JvcCw4OTMsNjk5LDgyLDIx.png" className="h-4 object-contain" referrerPolicy="no-referrer" />
                           </div>

                           {/* QR Frame */}
                           <div className="relative p-1 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden group">
                              <img 
                                 src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=ABA_MENGHORNG_KIM_S$${total.toFixed(2)}`}
                                 alt="Payment QR" 
                                 className="w-48 h-48 object-contain rounded-lg"
                                 referrerPolicy="no-referrer"
                              />
                           </div>

                           {/* Merchant Info */}
                           <div className="text-center w-full mt-4">
                              <p className="text-slate-950 font-black text-sm tracking-tight text-center">MENGHORNG KIM</p>
                              <div className="flex items-center justify-center gap-4 mt-3">
                                 <div className="text-center">
                                    <div className="flex items-center justify-center gap-1 mb-0.5">
                                      <div className="w-3 h-3 rounded-full bg-[#E11F26] flex items-center justify-center text-[5px] text-white font-bold">៛</div>
                                      <p className="text-[6px] text-slate-400 font-black uppercase">KHR Account</p>
                                    </div>
                                    <p className="text-[10px] font-black text-slate-900 leading-none">012 135 379</p>
                                 </div>
                                 <div className="w-px h-6 bg-slate-200" />
                                 <div className="text-center">
                                    <div className="flex items-center justify-center gap-1 mb-0.5">
                                      <div className="w-3 h-3 rounded-full bg-[#005C92] flex items-center justify-center text-[5px] text-white font-bold">$</div>
                                      <p className="text-[6px] text-slate-400 font-black uppercase">USD Account</p>
                                    </div>
                                    <p className="text-[10px] font-black text-slate-900 leading-none">017 468 861</p>
                                 </div>
                              </div>
                           </div>
                        </div>

                        {/* Scan Effect */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-sky-500/40 blur-sm animate-[scan_3s_infinite_linear]" />
                        <style>{`
                          @keyframes scan {
                            0% { top: 0%; }
                            50% { top: 100%; }
                            100% { top: 0%; }
                          }
                        `}</style>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <button 
                        onClick={() => setShowCheckout(false)}
                        className="flex-1 py-5 border border-slate-800 text-slate-400 font-black text-sm uppercase tracking-widest rounded-2xl hover:text-white hover:bg-slate-900 transition-all active:scale-95"
                      >
                        Cancel
                      </button>
                      <button 
                        disabled={checkoutStatus !== 'idle'}
                        onClick={handleCheckout}
                        className="flex-1 py-5 bg-sky-500 hover:bg-sky-600 text-slate-950 font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl shadow-sky-500/20 transition-all flex items-center justify-center gap-4 active:scale-95 disabled:opacity-50"
                      >
                        {checkoutStatus === 'processing' ? (
                          <>
                            Syncing...
                          </>
                        ) : (
                          <>
                            Paid
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-center text-[10px] text-slate-600 mt-4 italic uppercase tracking-tighter">
                        Manual validation required by desk clerk
                      </p>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Detail / Info Modal */}
      <AnimatePresence>
        {selectedProductForInfo && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="glass-panel w-full max-w-lg rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl border border-white/5"
            >
              <div className="p-10 space-y-8 bg-slate-950">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-[10px] font-black text-sky-400 uppercase tracking-[0.3em] mb-1">{selectedProductForInfo.category}</p>
                    <h3 className="text-2xl font-bold text-white uppercase tracking-tighter leading-none">{selectedProductForInfo.name}</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedProductForInfo(null)}
                    className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white hover:bg-slate-800 border border-white/10 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-4 bg-white/5 p-6 rounded-3xl border border-white/5">
                    <div className="space-y-2">
                       <p className="text-[10px] font-black text-sky-500 uppercase tracking-[0.2em]">Product Explanation</p>
                       <p className="text-slate-200 text-base leading-relaxed font-semibold">
                          {selectedProductForInfo.description || 'No detailed information.'}
                       </p>
                    </div>
                    
                    <div className="pt-4 border-t border-white/5 space-y-2">
                       <p className="text-[10px] font-black text-sky-500 uppercase tracking-[0.2em]">ការពន្យល់ពីផលិតផល</p>
                       <p className="text-slate-300 text-base leading-relaxed font-medium">
                          {selectedProductForInfo.descriptionKh || 'មិនទាន់មានព័ត៌មានជាភាសាខ្មែរនៅឡើយទេ។'}
                       </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Stock Position / ចំនួនក្នុងស្តុក</p>
                    <p className="text-white font-mono font-bold">{selectedProductForInfo.stock} Units</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Unit Price / តម្លៃលក់</p>
                    <p className="text-sky-400 font-mono font-bold">${selectedProductForInfo.price.toFixed(2)}</p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    addToCart(selectedProductForInfo);
                    setSelectedProductForInfo(null);
                  }}
                  className="w-full py-5 bg-sky-500 hover:bg-sky-600 text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-sky-500/20 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

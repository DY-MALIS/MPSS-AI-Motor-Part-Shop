/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  History, 
  Receipt, 
  Search, 
  Calendar, 
  User, 
  ChevronRight,
  Printer,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Hash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Invoice } from '../types';

export default function HistoryModule() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchHistory = () => {
    setLoading(true);
    fetch('/api/invoices')
      .then(res => res.json())
      .then(data => {
        setInvoices(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredInvoices = invoices.filter(inv => 
    inv.id.toLowerCase().includes(search.toLowerCase()) ||
    inv.clerkId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Sales Ledger</h2>
          <p className="text-slate-500 text-sm italic">ប្រវត្តិការលក់ និងវិក្កយបត្រ (Invoice Registry)</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by Invoice ID / Clerk..."
              className="bg-slate-900 border border-slate-800 py-2.5 pl-10 pr-4 rounded-xl text-sm focus:border-sky-500 outline-none text-slate-200 w-64 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden min-h-[500px] flex flex-col">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/30">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-sky-500" />
            Active Sales Log
          </h3>
          <span className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">Secured Blockchain-ready Registry</span>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="text-[10px] text-slate-500 uppercase tracking-[0.2em] bg-slate-900/50">
              <tr className="border-b border-slate-800">
                <th className="px-6 py-4 font-semibold">Invoice ID</th>
                <th className="px-6 py-4 font-semibold">Terminal Data</th>
                <th className="px-6 py-4 font-semibold">Units</th>
                <th className="px-6 py-4 font-semibold">Total Amount</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">Decrypting transaction history...</td></tr>
              ) : filteredInvoices.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">No sales records detected in this node.</td></tr>
              ) : filteredInvoices.map((inv: Invoice) => (
                <InvoiceRow 
                  key={inv.id} 
                  invoice={inv} 
                  isExpanded={expandedId === inv.id}
                  onToggle={() => setExpandedId(expandedId === inv.id ? null : inv.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface InvoiceRowProps {
  key?: string;
  invoice: Invoice;
  isExpanded: boolean;
  onToggle: () => void;
}

function InvoiceRow({ invoice, isExpanded, onToggle }: InvoiceRowProps) {
  const [details, setDetails] = useState<Invoice | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (isExpanded && !details) {
      setLoadingDetails(true);
      fetch(`/api/invoices/${invoice.id}`)
        .then(res => res.json())
        .then(data => {
          setDetails(data);
          setLoadingDetails(false);
        });
    }
  }, [isExpanded, invoice.id, details]);

  return (
    <>
      <tr 
        onClick={onToggle}
        className={`border-b border-slate-800/50 transition-colors cursor-pointer group ${isExpanded ? 'bg-sky-500/5' : 'hover:bg-slate-800/30'}`}
      >
        <td className="px-6 py-5">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-700 group-hover:border-sky-500/30 transition-all">
                <Hash className="w-3.5 h-3.5 text-sky-500" />
             </div>
             <div>
                <p className="font-mono font-bold text-slate-200 tracking-tighter">{invoice.id}</p>
                <p className="text-[9px] text-slate-500 uppercase tracking-widest mt-0.5">MPSSNode-ALPHA</p>
             </div>
          </div>
        </td>
        <td className="px-6 py-5">
           <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Calendar className="w-3 h-3 text-slate-500" />
                <span>{new Date(invoice.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500 uppercase tracking-tight">
                <User className="w-3 h-3" />
                <span>{invoice.clerkId}</span>
              </div>
           </div>
        </td>
        <td className="px-6 py-5 font-mono text-slate-400">
          {invoice.itemCount} Items
        </td>
        <td className="px-6 py-5">
           <div className="font-mono text-base font-bold text-sky-400">
             ${invoice.totalAmount.toFixed(2)}
           </div>
        </td>
        <td className="px-6 py-5 text-right">
           <button className="p-2 text-slate-500 hover:text-white transition-colors">
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
           </button>
        </td>
      </tr>

      <AnimatePresence>
        {isExpanded && (
          <tr>
            <td colSpan={5} className="p-0 border-b border-slate-800">
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden bg-slate-950/40"
              >
                <div className="p-8 space-y-6">
                   <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                      <h4 className="text-[10px] font-bold text-sky-500 uppercase tracking-[0.3em]">Extended Transaction Digest</h4>
                      <button className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-500 hover:text-white transition-all bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg active:scale-95">
                        <Printer className="w-3 h-3" /> Print Invoice
                      </button>
                   </div>

                   {loadingDetails ? (
                      <div className="py-4 text-center text-slate-600 animate-pulse text-[10px] font-bold uppercase tracking-widest">Hydrating data stream...</div>
                   ) : details && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-4">
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Inventory Breakdown</p>
                            <div className="space-y-3">
                               {details.items?.map((item, idx) => (
                                 <div key={idx} className="flex justify-between items-center bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                                    <div>
                                       <p className="text-xs font-bold text-white uppercase">{item.partName}</p>
                                       <p className="text-[9px] text-slate-500 font-mono">ID: {item.partId} | qty: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-xs font-bold text-slate-300 font-mono">${(item.unitPrice * item.quantity).toFixed(2)}</p>
                                       <p className="text-[9px] text-slate-600 font-mono">${item.unitPrice.toFixed(2)} / unit</p>
                                    </div>
                                 </div>
                               ))}
                            </div>
                         </div>

                         <div className="glass-panel p-6 rounded-2xl border-sky-500/10 space-y-6 flex flex-col justify-between">
                            <div className="space-y-4">
                               <div className="flex justify-between items-center">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase">Payment Node</span>
                                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-500/20">KHQR VERIFIED</span>
                               </div>
                               <div className="flex justify-between items-center pt-2">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Transaction Ref</span>
                                  <span className="text-[10px] font-mono text-slate-400">{invoice.id}</span>
                               </div>
                            </div>

                            <div className="pt-4 border-t border-slate-800">
                               <div className="flex justify-between items-end">
                                  <div className="space-y-1">
                                     <p className="text-[9px] font-bold text-slate-600 uppercase">Total Payable</p>
                                     <h5 className="text-3xl font-black text-white tracking-tighter">${invoice.totalAmount.toFixed(2)}</h5>
                                  </div>
                                  <div className="text-right">
                                     <CreditCard className="w-10 h-10 text-sky-500/20 mb-2 ml-auto" />
                                     <p className="text-[8px] font-bold text-slate-500 italic">End-to-End Encrypted Transaction</p>
                                  </div>
                               </div>
                            </div>
                         </div>
                      </div>
                   )}
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}

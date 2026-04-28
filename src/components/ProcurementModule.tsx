/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  ExternalLink, 
  Globe, 
  Clock, 
  CheckCircle2,
  AlertCircle,
  Search,
  PackageSearch
} from 'lucide-react';
import { motion } from 'motion/react';
import { ProcurementRequest } from '../types';

export default function ProcurementModule() {
  const [requests, setRequests] = useState<ProcurementRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRequest, setNewRequest] = useState<Partial<ProcurementRequest>>({
    customerName: '',
    partName: '',
    description: '',
    estimatedDays: 14,
    source: 'international'
  });

  const fetchRequests = () => {
    setLoading(true);
    fetch('/api/procurement')
      .then(res => res.json())
      .then(data => {
        setRequests(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/procurement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRequest)
      });
      if (res.ok) {
        setShowAddModal(false);
        fetchRequests();
        setNewRequest({
          customerName: '',
          partName: '',
          description: '',
          estimatedDays: 14,
          source: 'international'
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/procurement/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 uppercase tracking-tighter">Order Request / ការស្នើសុំការបញ្ជាទិញ</h2>
          <p className="text-slate-500 text-sm italic">គ្រប់គ្រងការបញ្ជាទិញទំនិញដែលមិនមានក្នុងស្តុក (Special Orders)</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-sky-500 hover:bg-sky-600 text-slate-950 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-95 uppercase text-[10px] tracking-tight"
        >
          <Plus className="w-5 h-5 font-bold" />
          <span>New Request / បន្ថែមការស្នើសុំ</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl">
          <div className="text-sky-400 text-[10px] font-bold uppercase tracking-wider mb-1">Active Requests</div>
          <div className="text-2xl font-bold text-white">{requests.filter(r => r.status !== 'arrived').length}</div>
          <div className="text-[10px] mt-1 uppercase font-bold text-slate-500">Currently in-flight</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <div className="text-amber-400 text-[10px] font-bold uppercase tracking-wider mb-1">International Sourcing</div>
          <div className="text-2xl font-bold text-white">{requests.filter(r => r.source === 'international').length}</div>
          <div className="text-[10px] mt-1 uppercase font-bold text-slate-500">Parts ordered from abroad</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider mb-1">Successful Fulfilment</div>
          <div className="text-2xl font-bold text-white">{requests.filter(r => r.status === 'arrived').length}</div>
          <div className="text-[10px] mt-1 uppercase font-bold text-slate-500">Arrived this month</div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl flex-1 flex flex-col overflow-hidden min-h-[400px]">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PackageSearch className="w-4 h-4 text-sky-500" />
            Special Requests / បញ្ជីការស្នើសុំ
          </h3>
          <span className="text-[10px] font-mono text-slate-500 tracking-widest">REQUEST TRACKING / ការតាមដានការស្នើសុំ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="text-[10px] text-slate-500 uppercase tracking-wider bg-slate-900/50">
              <tr className="border-b border-slate-800">
                <th className="px-6 py-3 font-semibold">Customer / ឈ្មោះអ្នកទិញ</th>
                <th className="px-6 py-3 font-semibold">Source / ប្រភព</th>
                <th className="px-6 py-3 font-semibold">Days / រយៈពេល</th>
                <th className="px-6 py-3 font-semibold">Status / ស្ថានភាព</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">Syncing request registry...</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">No special orders found.</td></tr>
              ) : requests.map(req => (
                <tr key={req.id} className="border-b border-slate-800/50 hover:bg-sky-500/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-200 uppercase">{req.customerName}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{req.partName} - {req.description}</div>
                  </td>
                  <td className="px-6 py-4">
                    {req.source === 'international' ? (
                      <span className="flex items-center gap-1.5 text-amber-400 font-bold tracking-tight">
                        <Globe className="w-3 h-3" /> INTERNATIONAL
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-sky-400 font-bold tracking-tight">
                        <ShoppingBag className="w-3 h-3" /> LOCAL
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 font-mono text-slate-300">
                      <Clock className="w-3 h-3" /> {req.estimatedDays} Days
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {req.status === 'pending' && <span className="jit-critical">PENDING ORDER</span>}
                    {req.status === 'ordered' && <span className="text-sky-400 bg-sky-400/10 px-2 py-0.5 rounded text-[10px] font-bold border border-sky-500/20 uppercase">IN TRANSIT</span>}
                    {req.status === 'arrived' && <span className="jit-healthy">ARRIVED</span>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      {req.status === 'pending' && (
                        <button onClick={() => updateStatus(req.id, 'ordered')} className="p-1.5 bg-sky-500/10 text-sky-500 hover:bg-sky-500 hover:text-slate-950 rounded-lg transition-all">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {req.status === 'ordered' && (
                        <button onClick={() => updateStatus(req.id, 'arrived')} className="p-1.5 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-slate-950 rounded-lg transition-all">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Plus className="w-5 h-5 text-sky-500" />
                Special Procurement Order
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-white">
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 overflow-auto custom-scrollbar flex-1 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 space-y-1">
                   <div className="flex items-center gap-2 mb-2 text-sky-400">
                     <AlertCircle className="w-4 h-4" />
                     <p className="text-[10px] font-bold uppercase tracking-widest italic">Request for out-of-stock items</p>
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Customer Name / ឈ្មោះអតិថិជន</label>
                  <input 
                    required
                    value={newRequest.customerName}
                    onChange={e => setNewRequest({...newRequest, customerName: e.target.value})}
                    type="text" 
                    placeholder="e.g., Sok San"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Part Name / ឈ្មោះផលិតផល</label>
                  <input 
                    required
                    value={newRequest.partName}
                    onChange={e => setNewRequest({...newRequest, partName: e.target.value})}
                    type="text" 
                    placeholder="e.g., Motorcycle Stand / ជើងកង់ម៉ូតូ"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Description / លក្ខណៈបច្ចេកទេស</label>
                  <textarea 
                    value={newRequest.description}
                    onChange={e => setNewRequest({...newRequest, description: e.target.value})}
                    placeholder="Describe specific model, year, or color..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white h-24"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Est. Duration / រយៈពេល (Days)</label>
                  <input 
                    required
                    value={newRequest.estimatedDays}
                    onChange={e => setNewRequest({...newRequest, estimatedDays: parseInt(e.target.value) || 14})}
                    type="number" 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Source / ប្រភពទិញ</label>
                  <select 
                    value={newRequest.source}
                    onChange={e => setNewRequest({...newRequest, source: e.target.value as any})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                  >
                    <option value="local">Local Market / ក្នុងស្រុក</option>
                    <option value="international">International / ក្រៅស្រុក</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 rounded-2xl border border-slate-800 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-white transition-all"
                >
                  Terminate
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-sky-500 text-slate-950 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-sky-500/20 active:scale-95 transition-all"
                >
                  Submit Order Request
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

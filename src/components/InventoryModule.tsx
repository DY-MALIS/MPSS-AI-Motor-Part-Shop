/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { 
  Plus, 
  Filter, 
  Download, 
  MoreHorizontal, 
  Edit2, 
  Trash2,
  Package,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { Part } from '../types';

interface InventoryModuleProps {
  onUpdate?: () => void;
}

export default function InventoryModule({ onUpdate }: InventoryModuleProps) {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [editingPartId, setEditingPartId] = useState<string | null>(null);
  const [newPart, setNewPart] = useState<Partial<Part>>({
    name: '',
    sku: '',
    category: 'Engine',
    price: 0,
    cost: 0,
    stock: 0,
    rackNo: '',
    vendorId: 'v1',
    description: '',
    descriptionKh: '',
    avgWeeklySales: 0,
    procurementDays: 7,
    compatibleModels: []
  });

  const fetchParts = () => {
    setLoading(true);
    fetch('/api/parts')
      .then(res => res.json())
      .then(data => {
        setParts(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchParts();
  }, []);

  const [error, setError] = useState<string | null>(null);

  const handleSavePart = async (e: FormEvent) => {
    e.preventDefault();
    const isEditing = !!editingPartId;
    const url = isEditing ? `/api/parts/${editingPartId}` : '/api/parts';
    const method = isEditing ? 'PUT' : 'POST';
    
    const id = isEditing ? editingPartId : `part_${Date.now()}`;
    const payload = { ...newPart, id };

    try {
      setError(null);
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowAddModal(false);
        setEditingPartId(null);
        fetchParts();
        if (onUpdate) onUpdate();
        // Reset form
        setNewPart({
          name: '',
          sku: '',
          category: 'Engine',
          price: 0,
          cost: 0,
          stock: 0,
          rackNo: '',
          vendorId: 'v1',
          description: '',
          descriptionKh: '',
          avgWeeklySales: 0,
          procurementDays: 7,
          compatibleModels: []
        });
      } else {
        const errData = await res.json();
        setError(errData.error || 'Failed to save entity. Please check your data nodes.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Security node unreachable.');
    }
  };

  const handleEdit = (part: Part) => {
    setNewPart(part);
    setEditingPartId(part.id);
    setShowAddModal(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/parts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setShowDeleteConfirm(null);
        fetchParts();
        if (onUpdate) onUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredParts = parts.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-tighter">Inventory / កន្លែងផ្ទុកទំនិញ</h2>
          <p className="text-slate-500 text-sm">Manage stock levels / ការគ្រប់គ្រងស្តុក</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-slate-800 hover:bg-slate-700 text-white p-2.5 rounded-xl transition-all">
            <Download className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              setEditingPartId(null);
              setNewPart({
                name: '',
                sku: '',
                category: 'Engine',
                price: 0,
                cost: 0,
                stock: 0,
                rackNo: '',
                vendorId: 'v1',
                description: '',
                avgWeeklySales: 0,
                procurementDays: 7,
                descriptionKh: '',
                compatibleModels: []
              });
              setShowAddModal(true);
            }}
            className="bg-sky-500 hover:bg-sky-600 text-slate-950 px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-95 uppercase text-xs tracking-tight"
          >
            <Plus className="w-5 h-5 font-bold" />
            <span>Add New Product / បន្ថែមផលិតផលថ្មី</span>
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl flex-1 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-sky-500" />
            Active Products / ផលិតផលដែលមានក្នុងស្តុក
          </h3>
          <span className="text-[10px] font-mono text-slate-500">REAL-TIME DATA STREAM / ទិន្នន័យផ្ទាល់</span>
        </div>

        {/* Inventory Alert Explanation / ការពន្យល់ពីសារព្រមាន */}
        <div className="mx-6 mb-6 bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center flex-shrink-0 animate-pulse">
            <AlertCircle className="w-6 h-6 text-rose-500" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">Low Stock Alert Indicator / សារព្រមានអំពីទំនិញជិតអស់</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
              The red circular badge (e.g., <span className="text-rose-500 font-bold px-1 ring-1 ring-rose-500/30 rounded mx-0.5 bg-rose-500/10">3</span>) indicates the number of critical items that have fallen below safe thresholds. 
              Please reorder these items immediately to prevent service delays.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="text-[10px] text-slate-500 uppercase tracking-wider bg-slate-900/50">
              <tr className="border-b border-slate-800">
                <th className="px-6 py-3 font-semibold">Description / ផលិតផល</th>
                <th className="px-6 py-3 font-semibold">Location / ទីតាំង</th>
                <th className="px-6 py-3 font-semibold text-right">Qty / ចំនួន</th>
                <th className="px-6 py-3 font-semibold text-right">Price / តម្លៃ</th>
                <th className="px-6 py-3 font-semibold text-center">Status / ស្ថានភាព</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic">Synchronizing inventory records...</td>
                </tr>
              ) : filteredParts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic">No nodes matching registry query.</td>
                </tr>
              ) : filteredParts.map(part => {
                const threshold = Math.ceil(part.avgWeeklySales * (part.procurementDays / 7));
                const isLow = part.stock < threshold;

                return (
                  <tr key={part.id} className="border-b border-slate-800/50 hover:bg-sky-500/5 transition-colors group">
                    <td className="px-6 py-4">
                       <div>
                          <p className="font-medium text-slate-200 leading-tight">{part.name}</p>
                          <p className="text-[9px] font-mono text-slate-500 mt-0.5">{part.sku}</p>
                       </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400">{part.rackNo}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-200">{part.stock}</td>
                    <td className="px-6 py-4 text-right text-slate-200">${part.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      {isLow ? (
                        <span className="jit-critical">REORDER</span>
                      ) : (
                        <span className="jit-healthy">HEALTHY</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex gap-2 justify-end">
                        <button 
                          onClick={() => handleEdit(part)}
                          className="text-slate-500 hover:text-sky-400 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => setShowDeleteConfirm(part.id)}
                          className="text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Inventory Summary / ការបូកសរុបស្តុក */}
        <div className="p-6 bg-slate-900/50 border-t border-slate-800 flex justify-between items-center">
          <div className="flex gap-8">
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Total Items / ចំនួនមុខទំនិញសរុប</p>
              <p className="text-lg font-bold text-white font-mono">{parts.length}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Total Units / ចំនួនគ្រាប់សរុប</p>
              <p className="text-lg font-bold text-white font-mono">{parts.reduce((sum, p) => sum + p.stock, 0).toLocaleString()}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-emerald-500 uppercase font-bold tracking-widest mb-1">Total Asset Value / តម្លៃដើមសរុបក្នុងស្តុក</p>
            <p className="text-2xl font-bold text-emerald-400 font-mono">
              ${parts.reduce((sum, p) => sum + (p.stock * p.cost), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[9px] text-slate-500 italic mt-1">Calculated based on unit cost price / គណនាផ្អែកលើតម្លៃដើម</p>
          </div>
        </div>
      </div>
    </div>

      {/* Add Part Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                {editingPartId ? <Edit2 className="w-5 h-5 text-sky-500" /> : <Plus className="w-5 h-5 text-sky-500" />}
                {editingPartId ? 'Update Node Entity' : 'Registry New Node'}
              </h3>
              <button 
                onClick={() => {
                  setShowAddModal(false);
                  setEditingPartId(null);
                }} 
                className="text-slate-500 hover:text-white"
              >
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleSavePart} className="p-8 overflow-auto custom-scrollbar flex-1 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Part Name / ឈ្មោះផលិតផល</label>
                  <input 
                    required
                    value={newPart.name}
                    onChange={e => setNewPart({...newPart, name: e.target.value})}
                    type="text" 
                    placeholder="e.g., Brake Pad Set - Honda Dream 2024"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white placeholder:text-slate-600"
                  />
                </div>
                
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Product Explanation / ការពន្យល់ពីផលិតផល (EN)</label>
                  <textarea 
                    value={newPart.description}
                    onChange={e => setNewPart({...newPart, description: e.target.value})}
                    placeholder="Describe what this part does and how it helps the motorcycle..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white placeholder:text-slate-600 min-h-[80px] resize-none"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Product Explanation / ការពន្យល់ពីផលិតផល (KH)</label>
                  <textarea 
                    value={newPart.descriptionKh}
                    onChange={e => setNewPart({...newPart, descriptionKh: e.target.value})}
                    placeholder="ពណ៌នាអំពីតួនាទីរបស់គ្រឿងបន្លាស់នេះ និងរបៀបដែលវាជួយដល់ម៉ូតូ..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white placeholder:text-slate-600 min-h-[80px] resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">SKU / Serial No.</label>
                  <input 
                    required
                    value={newPart.sku}
                    onChange={e => setNewPart({...newPart, sku: e.target.value})}
                    type="text" 
                    placeholder="BP-TY-2022"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Rack No. / ទីតាំងដាក់អីវ៉ាន់</label>
                  <input 
                    required
                    value={newPart.rackNo}
                    onChange={e => setNewPart({...newPart, rackNo: e.target.value})}
                    type="text" 
                    placeholder="A-102-B"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Stock / ចំនួនក្នុងស្តុក</label>
                  <input 
                    required
                    value={newPart.stock}
                    onChange={e => setNewPart({...newPart, stock: parseInt(e.target.value) || 0})}
                    type="number" 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Cost Price / តម្លៃដើម ($)</label>
                  <input 
                    required
                    value={newPart.cost}
                    onChange={e => setNewPart({...newPart, cost: parseFloat(e.target.value) || 0})}
                    type="number" step="0.01"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white placeholder:text-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Selling Price / តម្លៃលក់ ($)</label>
                  <input 
                    required
                    value={newPart.price}
                    onChange={e => setNewPart({...newPart, price: parseFloat(e.target.value) || 0})}
                    type="number" step="0.01"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                  />
                </div>

                {error && (
                  <div className="col-span-2 bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                    <p className="text-xs font-bold text-rose-200">{error}</p>
                  </div>
                )}

                <div className="pt-4 col-span-2 border-t border-slate-800">
                   <div className="flex items-center gap-2 mb-4">
                     <AlertCircle className="w-4 h-4 text-sky-500" />
                     <h4 className="text-xs font-bold text-white uppercase tracking-widest italic">JIT Status Calculation (Automatic)</h4>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Avg Weekly Sales</label>
                        <input 
                          value={newPart.avgWeeklySales}
                          onChange={e => setNewPart({...newPart, avgWeeklySales: parseFloat(e.target.value) || 0})}
                          type="number" 
                          className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Procurement Days</label>
                        <input 
                          value={newPart.procurementDays}
                          onChange={e => setNewPart({...newPart, procurementDays: parseInt(e.target.value) || 7})}
                          type="number" 
                          className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 px-4 text-sm focus:border-sky-500 outline-none transition-all text-white"
                        />
                      </div>
                   </div>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 rounded-2xl border border-slate-800 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-sky-500 text-slate-950 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-sky-500/20 active:scale-95 transition-all"
                >
                  {editingPartId ? 'Finalize Updates' : 'Save Entity'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel w-full max-w-sm rounded-3xl p-8 text-center space-y-6"
          >
            <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-10 h-10 text-rose-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white uppercase tracking-wider">Confirm Deletion?</h3>
              <p className="text-slate-400 text-sm italic">តើអ្នកពិតជាចង់លុបផលិតផលនេះមែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-3 rounded-xl border border-slate-800 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-white transition-all"
              >
                Go Back
              </button>
              <button 
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-rose-600/20 active:scale-95 transition-all"
              >
                Delete Now
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

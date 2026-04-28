/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  History,
  Package, 
  BrainCircuit, 
  Settings,
  Bell,
  Search,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DashboardModule from './components/DashboardModule';
import POSModule from './components/POSModule';
import InventoryModule from './components/InventoryModule';
import ProcurementModule from './components/ProcurementModule';
import HistoryModule from './components/HistoryModule';
import AIInsights from './components/AIInsights';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState(0);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard / ផ្ទាំងគ្រប់គ្រង', icon: LayoutDashboard },
    { id: 'pos', label: 'POS / ការលក់', icon: ShoppingCart },
    { id: 'history', label: 'History / ប្រវត្តិនៃការលក់', icon: History },
    { id: 'inventory', label: 'Inventory / ស្តុកទំនិញ', icon: Package },
    { id: 'procurement', label: 'Procurement / ការបញ្ជាទិញ', icon: Bell },
    { id: 'insights', label: 'Insights / ការវិភាគ', icon: BrainCircuit },
  ];

  useEffect(() => {
    // Check for low stock items for notifications
    fetch('/api/reorder-list')
      .then(res => res.json())
      .then(data => setNotifications(data.length));
  }, []);

  return (
    <div className="flex h-screen bg-bg-dark text-slate-200 font-sans selection:bg-sky-500/30">
      {/* Sidebar */}
      <aside className="w-64 h-full bg-slate-950 border-r border-slate-800 flex flex-col p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center font-bold text-slate-950">M</div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">MPSS<span className="text-sky-500">+</span></h1>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4">Main Command / ម៉ឺនុយមេ</div>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                activeTab === tab.id 
                  ? 'bg-sky-500/10 text-sky-400 font-medium accent-glow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <tab.icon className={`w-5 h-5 flex-shrink-0 ${activeTab === tab.id ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
              <span className="text-[11px] whitespace-nowrap overflow-hidden text-ellipsis">{tab.label}</span>
              {tab.id === 'inventory' && notifications > 0 && (
                <span className="ml-auto bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                  {notifications}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700"></div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-white truncate">System Admin</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-tighter">Master Node</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Natural Language Search / ស្វែងរកតាមតម្រូវការ (e.g., 'What are my best-selling Honda parts?')"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-sky-500 transition-colors placeholder:text-[10px] placeholder:md:text-sm"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="bg-sky-500 hover:bg-sky-600 text-slate-950 text-[10px] font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-sky-500/20 uppercase tracking-tight">
              <Camera className="w-4 h-4" />
              <span>Visual Part ID / ស្វែងរកតាមរូបភាព</span>
            </button>
            <div className="h-8 w-px bg-slate-800" />
            <div className="text-sky-400 flex items-center gap-2 text-[10px] font-mono tracking-tighter">
              <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
              GEMINI 1.5 PRO CONNECTED
            </div>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-auto custom-scrollbar bg-slate-950/30">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <DashboardModule />}
              {activeTab === 'pos' && <POSModule />}
              {activeTab === 'history' && <HistoryModule />}
              {activeTab === 'inventory' && <InventoryModule onUpdate={() => setNotifications(prev => prev)} />}
              {activeTab === 'procurement' && <ProcurementModule />}
              {activeTab === 'insights' && <AIInsights />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}


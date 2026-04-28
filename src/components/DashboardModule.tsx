/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Package, 
  DollarSign,
  ArrowUpRight,
  X,
  History,
  Activity
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area 
} from 'recharts';

export default function DashboardModule() {
  const [stats, setStats] = useState<any>(null);
  const [reorderList, setReorderList] = useState<any[]>([]);
  const [selectedDetail, setSelectedDetail] = useState<string | null>(null);

  const [salesData, setSalesData] = useState([
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ]);

  useEffect(() => {
    fetch('/api/dashboard-stats')
      .then(res => res.json())
      .then(data => setStats(data));

    fetch('/api/reorder-list')
      .then(res => res.json())
      .then(data => setReorderList(data));
  }, []);

  if (!stats) return <div className="h-full flex items-center justify-center text-slate-500 font-mono text-xs animate-pulse">LOADING JIT INTELLIGENCE...</div>;

  const cards = [
    { 
      id: 'health',
      label: 'Inventory Health / សុខភាពស្តុក', 
      value: `${stats.inventoryHealth}%`, 
      progress: parseFloat(stats.inventoryHealth), 
      color: 'text-sky-500', 
      isProgress: true 
    },
    { 
      id: 'reorders',
      label: 'Critical Reorders / ទំនិញជិតអស់', 
      value: `${stats.lowStockCount} Items`, 
      sub: 'Action required / ត្រូវការទិញចូល', 
      color: 'text-rose-400', 
      border: 'border-rose-500/30' 
    },
    { 
      id: 'velocity',
      label: 'Sales Velocity / ល្បឿនលក់', 
      value: `$${stats.dailySalesVelocity.toFixed(0)}`, 
      sub: `${stats.thisMonthSales > stats.lastMonthSales ? '+' : '-'}${Math.abs(((stats.thisMonthSales - stats.lastMonthSales) / (stats.lastMonthSales || 1) * 100)).toFixed(1)}% vs last month`, 
      color: stats.thisMonthSales >= stats.lastMonthSales ? 'text-emerald-400' : 'text-rose-400', 
      border: stats.thisMonthSales >= stats.lastMonthSales ? 'border-emerald-500/30' : 'border-rose-500/30' 
    },
    { 
      id: 'value',
      label: 'Inventory Value / តម្លៃសរុប', 
      value: `$${stats.inventoryValue.toLocaleString()}`, 
      sub: 'Managed Assets / ទ្រព្យសម្បត្តិ', 
      color: 'text-slate-400', 
      border: 'border-slate-800' 
    },
  ];

  return (
    <div className="space-y-8 relative">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <button 
            key={card.id} 
            onClick={() => setSelectedDetail(card.id)}
            className={`glass-panel p-5 rounded-2xl text-left transition-all hover:scale-[1.02] active:scale-[0.98] group relative ${card.border || 'border-slate-800'}`}
          >
            <div className={`${card.color} text-[10px] font-bold uppercase tracking-wider mb-1 flex justify-between items-center`}>
              {card.label}
              <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-2xl font-bold text-white">{card.value}</div>
            {card.isProgress ? (
               <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-sky-500" style={{ width: `${card.progress}%` }}></div>
               </div>
            ) : (
              <div className={`text-[10px] mt-1 uppercase font-bold ${card.color}`}>{card.sub}</div>
            )}
          </button>
        ))}
      </div>

      {/* Detail Modals */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl max-h-[80vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl border-slate-700">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-tighter">
                  {cards.find(c => c.id === selectedDetail)?.label}
                </h3>
                <p className="text-xs text-slate-500 italic">Detailed Analytics / របាយការណ៍លម្អិត</p>
              </div>
              <button 
                onClick={() => setSelectedDetail(null)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 custom-scrollbar">
              {selectedDetail === 'health' || selectedDetail === 'reorders' ? (
                <div className="space-y-4">
                  <div className="bg-sky-500/10 border border-sky-500/20 p-4 rounded-xl mb-6">
                    <p className="text-xs text-sky-400 font-medium leading-relaxed">
                      JIT Algorithms detected {reorderList.length} items falling below safe operational thresholds. 
                      Immediate restocking is recommended to avoid service disruption.
                    </p>
                  </div>
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] uppercase tracking-widest text-slate-500 border-b border-slate-800">
                        <th className="pb-3 px-2 font-bold">Item / ទំនិញ</th>
                        <th className="pb-3 px-2 font-bold">Stock</th>
                        <th className="pb-3 px-2 font-bold">Threshold</th>
                        <th className="pb-3 px-2 font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs divide-y divide-slate-800/50">
                      {reorderList.map(item => {
                        const threshold = Math.ceil(item.avgWeeklySales * (item.procurementDays / 7.0));
                        return (
                          <tr key={item.id} className="group hover:bg-white/5">
                            <td className="py-3 px-2">
                              <p className="font-bold text-white">{item.name}</p>
                              <p className="text-[10px] text-slate-500">{item.sku}</p>
                            </td>
                            <td className="py-3 px-2 text-rose-400 font-mono">{item.stock}</td>
                            <td className="py-3 px-2 text-slate-400 font-mono">{threshold}</td>
                            <td className="py-3 px-2">
                              <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[10px] font-bold uppercase">Critical</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : selectedDetail === 'velocity' ? (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass-panel p-4 rounded-2xl bg-white/5">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">This Month / ខែនេះ</p>
                      <p className="text-2xl font-bold text-white">${stats.thisMonthSales.toLocaleString()}</p>
                      <p className="text-[10px] text-emerald-500 font-bold mt-1">Profit: ${stats.thisMonthProfit.toLocaleString()}</p>
                    </div>
                    <div className="glass-panel p-4 rounded-2xl bg-white/5">
                      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Last Month / ខែមុន</p>
                      <p className="text-2xl font-bold text-slate-400">${stats.lastMonthSales.toLocaleString()}</p>
                      <p className="text-[10px] text-slate-500 font-bold mt-1">Profit: ${stats.lastMonthProfit.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                    <h4 className="text-xs font-bold text-white mb-4 flex items-center gap-2">
                       <History className="w-3.5 h-3.5 text-sky-500" />
                       Performance Delta / ភាពខុសគ្នានៃការលក់
                    </h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-slate-400">Revenue Growth</span>
                        <span className={`text-xs font-bold ${stats.thisMonthSales >= stats.lastMonthSales ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {((stats.thisMonthSales - stats.lastMonthSales) / (stats.lastMonthSales || 1) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${stats.thisMonthSales >= stats.lastMonthSales ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                          style={{ width: `${Math.min(100, Math.abs(((stats.thisMonthSales - stats.lastMonthSales) / (stats.lastMonthSales || 1) * 100)))}%` }}
                        ></div>
                      </div>

                      <div className="flex justify-between items-center mt-6">
                        <span className="text-xs text-slate-400">Profitability Margin</span>
                        <span className={`text-xs font-bold ${stats.thisMonthProfit >= stats.lastMonthProfit ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {((stats.thisMonthProfit - stats.lastMonthProfit) / (stats.lastMonthProfit || 1) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${stats.thisMonthProfit >= stats.lastMonthProfit ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                          style={{ width: `${Math.min(100, Math.abs(((stats.thisMonthProfit - stats.lastMonthProfit) / (stats.lastMonthProfit || 1) * 100)))}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center text-slate-500 text-xs italic">
                  Advanced analytics for this metric are being synchronized...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-sky-500 rounded-full"></span>
              JIT Stock Intelligence / ប្រព័ន្ធគ្រប់គ្រងស្តុកឆ្លាតវៃ
            </h3>
            <span className="text-[10px] font-mono text-slate-500">ALGORITHM: (AVG WEEKLY) × (PROCURE DAYS)</span>
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '10px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#16191e] border border-slate-800 p-6 rounded-2xl flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6">Recent Activity / សកម្មភាពចុងក្រោយ</h3>
          <div className="space-y-6 flex-1 overflow-auto pr-2 custom-scrollbar">
            {[
              { type: 'Sale', desc: 'Brake Pad (Honda C125)', amount: '+$145.00', time: '2 mins ago' },
              { type: 'Stock', desc: 'Spark Plugs low threshold', amount: 'Alert', time: '15 mins ago' },
              { type: 'Sale', desc: 'Air Filter (Honda)', amount: '+$32.50', time: '1 hour ago' },
              { type: 'Vendor', desc: 'New quote from J-Moto', amount: 'Info', time: '3 hours ago' },
              { type: 'Sale', desc: 'Oil Filter (Naza)', amount: '+$12.00', time: '5 hours ago' },
            ].map((activity, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  activity.type === 'Sale' ? 'bg-emerald-500/10 text-emerald-500' : 
                  activity.type === 'Stock' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                }`}>
                  {activity.type[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{activity.desc}</p>
                  <p className="text-[10px] text-slate-500">{activity.time}</p>
                </div>
                <p className={`text-xs font-bold ${activity.amount.startsWith('+') ? 'text-emerald-500' : 'text-slate-400'}`}>
                  {activity.amount}
                </p>
              </div>
            ))}
          </div>
          <button className="mt-8 w-full py-2 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-semibold text-slate-400 hover:text-white hover:border-slate-700 transition-all flex items-center justify-center gap-2 uppercase tracking-widest">
            View All Reports / មើលរបាយការណ៍ទាំងអស់ <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}


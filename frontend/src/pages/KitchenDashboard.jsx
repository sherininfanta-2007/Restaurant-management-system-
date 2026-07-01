import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../context/AuthContext';
import { ChefHat, Clock, AlertTriangle, Check, Play, RefreshCw } from 'lucide-react';

const KitchenDashboard = () => {
  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const fetchKitchenQueue = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/orders/kitchen`);
      setActiveOrders(response.data);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Error loading kitchen queue:', err);
    } finally {
      setLoading(false);
    }
  };

  // Poll kitchen orders every 10 seconds
  useEffect(() => {
    fetchKitchenQueue();
    const interval = setInterval(fetchKitchenQueue, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, { status: newStatus });
      fetchKitchenQueue();
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  const getElapsedTime = (createdAtString) => {
    const elapsedMs = new Date() - new Date(createdAtString);
    const elapsedMin = Math.floor(elapsedMs / 1000 / 60);
    return elapsedMin;
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto bg-slate-900 text-slate-100 min-h-screen">
      {/* Kitchen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <ChefHat className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Kitchen Order Display (KDS)</h2>
          </div>
          <p className="text-sm text-slate-400">
            Real-time active order queue. Auto-refreshing every 10s (Last updated: {lastRefreshed.toLocaleTimeString()})
          </p>
        </div>
        <button
          onClick={fetchKitchenQueue}
          className="mt-3 sm:mt-0 flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-700 transition border border-slate-700"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {activeOrders.map((order) => {
          const minutesElapsed = getElapsedTime(order.createdAt);
          const isLate = minutesElapsed > 15 && order.status !== 'served';
          
          return (
            <div 
              key={order._id} 
              className={`flex flex-col justify-between rounded-2xl bg-slate-800 border overflow-hidden shadow-xl ${
                isLate 
                  ? 'border-rose-500/50 ring-2 ring-rose-500/10' 
                  : order.status === 'preparing' 
                  ? 'border-amber-500/30' 
                  : 'border-slate-700'
              }`}
            >
              {/* Order Card Header */}
              <div className={`p-4 flex justify-between items-center ${
                order.status === 'preparing' ? 'bg-amber-500/10' : 'bg-slate-700/50'
              }`}>
                <div>
                  <h3 className="text-lg font-black text-white">Table {order.table?.tableNumber || '?'}</h3>
                  <div className="flex items-center gap-1 mt-0.5 text-xs font-semibold text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{minutesElapsed} min ago</span>
                    {isLate && (
                      <span className="flex items-center gap-0.5 text-rose-400 font-bold ml-1 animate-pulse">
                        <AlertTriangle className="h-3.5 w-3.5" /> LATE
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <span className={`inline-block rounded-lg px-2.5 py-1 text-2xs font-extrabold uppercase tracking-wider ${
                    order.status === 'preparing' 
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' 
                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/20 animate-pulse'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-4 flex-1 divide-y divide-slate-750">
                {order.items.map((item) => (
                  <div key={item._id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-2">
                        <span className="font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-lg text-sm shrink-0">
                          {item.quantity}x
                        </span>
                        <span className="font-bold text-white text-sm">{item.menuItem?.name || 'Unknown dish'}</span>
                      </div>
                    </div>
                    {item.notes && (
                      <div className="mt-1 ml-9 rounded-lg bg-slate-900/60 p-2 text-xs font-bold text-amber-400 border border-amber-950/30">
                        * Note: {item.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-slate-850/50 border-t border-slate-750 flex gap-2">
                {order.status === 'pending' ? (
                  <button
                    onClick={() => updateOrderStatus(order._id, 'preparing')}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 py-3 text-xs font-bold text-white transition-all shadow-lg shadow-amber-950/20"
                  >
                    <Play className="h-4 w-4" /> Start Preparing
                  </button>
                ) : (
                  <button
                    onClick={() => updateOrderStatus(order._id, 'served')}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-xs font-bold text-white transition-all shadow-lg shadow-emerald-950/20"
                  >
                    <Check className="h-4.5 w-4.5" /> Serve Order
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {activeOrders.length === 0 && (
          <div className="col-span-full py-16 text-center bg-slate-850 rounded-2xl border border-slate-800 text-slate-500 font-semibold">
            <ChefHat className="h-12 w-12 mx-auto text-slate-700 mb-3" />
            <p className="text-base text-slate-400">Kitchen Queue is Clear!</p>
            <p className="text-xs text-slate-500 mt-1">Pending and preparing orders will appear here automatically.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default KitchenDashboard;

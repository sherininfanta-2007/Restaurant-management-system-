import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { 
  Table2, Users, Plus, ShoppingCart, 
  Trash2, ClipboardList, CheckCircle, RefreshCw, X
} from 'lucide-react';

const StaffDashboard = () => {
  const [tables, setTables] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTable, setActiveTable] = useState(null); // Selected table for order placement
  const [orderBasket, setOrderBasket] = useState([]); // Selected items
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');
  const [feedback, setFeedback] = useState('');

  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    try {
      const [tablesRes, menuRes] = await Promise.all([
        axios.get(`${API_URL}/tables`),
        axios.get(`${API_URL}/menu`),
      ]);
      setTables(tablesRes.data);
      setMenuItems(menuRes.data);
    } catch (err) {
      console.error(err);
      setFeedback('Failed to sync tables database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openOrderFlow = (table) => {
    if (table.status === 'occupied' && table.currentOrder) {
      // If table occupied, redirect to billing or view order detail
      navigate(`/billing/${table.currentOrder._id || table.currentOrder}`);
    } else {
      setActiveTable(table);
      setOrderBasket([]);
      setIsOrderModalOpen(true);
    }
  };

  const addToBasket = (item) => {
    const existing = orderBasket.find(b => b.menuItem === item._id);
    if (existing) {
      setOrderBasket(orderBasket.map(b => 
        b.menuItem === item._id ? { ...b, quantity: b.quantity + 1 } : b
      ));
    } else {
      setOrderBasket([...orderBasket, {
        menuItem: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
        notes: ''
      }]);
    }
  };

  const removeFromBasket = (itemId) => {
    setOrderBasket(orderBasket.filter(b => b.menuItem !== itemId));
  };

  const updateBasketQuantity = (itemId, amount) => {
    setOrderBasket(orderBasket.map(b => {
      if (b.menuItem === itemId) {
        const q = b.quantity + amount;
        return { ...b, quantity: q < 1 ? 1 : q };
      }
      return b;
    }));
  };

  const updateBasketNotes = (itemId, notes) => {
    setOrderBasket(orderBasket.map(b => 
      b.menuItem === itemId ? { ...b, notes } : b
    ));
  };

  const submitOrder = async () => {
    if (orderBasket.length === 0) return;
    try {
      const itemsPayload = orderBasket.map(b => ({
        menuItem: b.menuItem,
        quantity: b.quantity,
        notes: b.notes
      }));
      
      const payload = {
        tableId: activeTable._id,
        items: itemsPayload,
        orderSource: 'staff'
      };

      await axios.post(`${API_URL}/orders`, payload);
      setIsOrderModalOpen(false);
      setActiveTable(null);
      setOrderBasket([]);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating order');
    }
  };

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];
  
  const filteredMenuItems = filterCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === filterCategory);

  const basketTotal = orderBasket.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Restaurant Floor View</h2>
          <p className="text-sm text-slate-500">Track active tables, place orders, and manage checkout requests</p>
        </div>
        <button
          onClick={loadData}
          className="mt-3 sm:mt-0 flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Floor
        </button>
      </div>

      {feedback && (
        <div className="mb-6 rounded-xl bg-rose-50 border border-rose-100 p-4 text-sm font-semibold text-rose-600">
          {feedback}
        </div>
      )}

      {/* Grid of Tables */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {tables.map((table) => {
          const isOccupied = table.status === 'occupied';
          return (
            <button
              key={table._id}
              onClick={() => openOrderFlow(table)}
              className={`flex flex-col justify-between border rounded-2xl p-5 h-44 text-left transition-all duration-200 hover:shadow-md hover:translate-y-[-2px] ${
                isOccupied
                  ? 'bg-amber-50/70 border-amber-200/80 shadow-sm shadow-amber-500/5'
                  : table.status === 'reserved'
                  ? 'bg-indigo-50/70 border-indigo-200/80'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex justify-between w-full">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm border border-slate-100">
                  <Table2 className={`h-5 w-5 ${isOccupied ? 'text-amber-600' : 'text-slate-400'}`} />
                </div>
                <div className="text-right">
                  <h4 className="text-xl font-bold text-slate-800">T-{table.tableNumber}</h4>
                  <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider">{table.capacity} Seats</p>
                </div>
              </div>

              <div>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-2xs font-extrabold uppercase tracking-wide ${
                  isOccupied ? 'bg-amber-100 text-amber-800' :
                  table.status === 'reserved' ? 'bg-indigo-100 text-indigo-800' :
                  'bg-emerald-100 text-emerald-800'
                }`}>
                  {table.status}
                </span>

                <div className="mt-3 text-xs font-semibold text-slate-500">
                  {isOccupied ? (
                    <span className="text-amber-700 flex items-center gap-1 font-bold">
                      <ClipboardList className="h-3.5 w-3.5" /> View Order / Checkout
                    </span>
                  ) : (
                    <span className="text-slate-400 hover:text-slate-600">
                      + Place Order
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* NEW ORDER MODAL */}
      {isOrderModalOpen && activeTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-5xl h-[85vh] flex flex-col md:flex-row shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Left Side: Menu Selector */}
            <div className="flex-1 p-6 flex flex-col min-h-0 border-r border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">New Order: Table {activeTable.tableNumber}</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tap items to add to card</p>
                </div>
                
                {/* Category Filters */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-[50%] md:max-w-none">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setFilterCategory(cat)}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition shrink-0 ${
                        filterCategory === cat
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Grid */}
              <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pr-2">
                {filteredMenuItems.map(item => (
                  <button
                    key={item._id}
                    disabled={!item.isAvailable}
                    onClick={() => addToBasket(item)}
                    className="flex gap-3 border border-slate-100 rounded-2xl p-2.5 items-center hover:bg-white text-left transition hover:shadow-md disabled:opacity-50 bg-white"
                  >
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl object-cover shrink-0" />
                    ) : (
                      <div className="h-14 w-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <Table2 className="h-5 w-5" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-slate-800 truncate">{item.name}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.description}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs font-bold text-slate-700">${item.price.toFixed(2)}</span>
                        <span className={`text-[10px] font-bold ${item.isAvailable ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Side: Order Cart Summary */}
            <div className="w-full md:w-96 p-6 flex flex-col min-h-0 bg-white shadow-l">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-amber-600" />
                  <h3 className="text-lg font-bold text-slate-800">Basket</h3>
                </div>
                <button
                  onClick={() => {
                    setIsOrderModalOpen(false);
                    setActiveTable(null);
                  }}
                  className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Basket list */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4">
                {orderBasket.map(basketItem => (
                  <div key={basketItem.menuItem} className="border-b border-slate-50 pb-3 space-y-1.5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{basketItem.name}</h4>
                        <span className="text-xs font-semibold text-slate-400">${basketItem.price.toFixed(2)} each</span>
                      </div>
                      <button
                        onClick={() => removeFromBasket(basketItem.menuItem)}
                        className="text-slate-300 hover:text-rose-600 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                        <button
                          onClick={() => updateBasketQuantity(basketItem.menuItem, -1)}
                          className="px-2 py-1 text-slate-500 hover:bg-slate-200 transition text-xs font-bold"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-bold text-slate-800">{basketItem.quantity}</span>
                        <button
                          onClick={() => updateBasketQuantity(basketItem.menuItem, 1)}
                          className="px-2 py-1 text-slate-500 hover:bg-slate-200 transition text-xs font-bold"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-slate-800">
                        ${(basketItem.price * basketItem.quantity).toFixed(2)}
                      </span>
                    </div>

                    {/* Special instruction notes input */}
                    <input
                      type="text"
                      value={basketItem.notes}
                      onChange={(e) => updateBasketNotes(basketItem.menuItem, e.target.value)}
                      placeholder="Special request notes (e.g. no spice)"
                      className="w-full text-xs bg-slate-50 text-slate-700 outline-none border border-slate-100 rounded-lg py-1.5 px-2 focus:bg-white focus:border-amber-500"
                    />
                  </div>
                ))}

                {orderBasket.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
                    <ShoppingCart className="h-10 w-10 text-slate-200 mb-2 animate-pulse" />
                    <p className="font-semibold text-sm">Basket is empty</p>
                    <p className="text-xs">Add menu items from the left side panel.</p>
                  </div>
                )}
              </div>

              {/* Total & Submit */}
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-400">Total Subtotal</span>
                  <span className="text-lg font-black text-slate-800">${basketTotal.toFixed(2)}</span>
                </div>

                <button
                  onClick={submitOrder}
                  disabled={orderBasket.length === 0}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-600 py-3 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50 transition shadow-md shadow-amber-500/10"
                >
                  <CheckCircle className="h-4.5 w-4.5" /> Confirm & Place Order
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default StaffDashboard;

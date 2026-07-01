import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { 
  ChefHat, ShoppingBag, Plus, Minus, 
  CheckCircle, ArrowRight, ClipboardList, Clock 
} from 'lucide-react';

const CustomerMenu = () => {
  const [searchParams] = useSearchParams();
  const tableNumberStr = searchParams.get('table');

  const [table, setTable] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [basket, setBasket] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [orderStatus, setOrderStatus] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Initialize and validate table
  useEffect(() => {
    const initializePage = async () => {
      if (!tableNumberStr) {
        setError('Invalid QR Code. Please scan the QR code located on your dining table.');
        setLoading(false);
        return;
      }

      try {
        // Fetch Table details by table number
        const tableRes = await axios.get(`${API_URL}/tables/number/${tableNumberStr}`);
        setTable(tableRes.data);

        // Fetch Menu items
        const menuRes = await axios.get(`${API_URL}/menu`);
        setMenuItems(menuRes.data);

        // If table already has an active order, let customer track it
        if (tableRes.data.status === 'occupied' && tableRes.data.currentOrder) {
          const ordId = tableRes.data.currentOrder._id || tableRes.data.currentOrder;
          const orderRes = await axios.get(`${API_URL}/orders/${ordId}`);
          setSubmittedOrder(orderRes.data);
          setOrderStatus(orderRes.data.status);
        }
      } catch (err) {
        console.error(err);
        setError('Table verification failed. Please contact restaurant waitstaff.');
      } finally {
        setLoading(false);
      }
    };

    initializePage();
  }, [tableNumberStr]);

  // Poll active order status if customer has submitted order
  useEffect(() => {
    if (!submittedOrder) return;

    const pollStatus = setInterval(async () => {
      try {
        const res = await axios.get(`${API_URL}/orders/${submittedOrder._id}`);
        setOrderStatus(res.data.status);
        
        // If paid, clear the customer session order tracker
        if (res.data.status === 'paid') {
          setSubmittedOrder(null);
          setTable(prev => ({ ...prev, status: 'available', currentOrder: null }));
          setBasket([]);
        }
      } catch (err) {
        console.error('Polling status failed:', err);
      }
    }, 8000);

    return () => clearInterval(pollStatus);
  }, [submittedOrder]);

  const addToBasket = (item) => {
    const existing = basket.find(b => b.menuItem === item._id);
    if (existing) {
      setBasket(basket.map(b =>
        b.menuItem === item._id ? { ...b, quantity: b.quantity + 1 } : b
      ));
    } else {
      setBasket([...basket, {
        menuItem: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
        notes: ''
      }]);
    }
  };

  const updateQuantity = (itemId, amount) => {
    setBasket(basket.map(b => {
      if (b.menuItem === itemId) {
        const q = b.quantity + amount;
        return { ...b, quantity: q < 1 ? 1 : q };
      }
      return b;
    }).filter(b => b.quantity > 0));
  };

  const removeFromBasket = (itemId) => {
    setBasket(basket.filter(b => b.menuItem !== itemId));
  };

  const updateNotes = (itemId, notes) => {
    setBasket(basket.map(b => 
      b.menuItem === itemId ? { ...b, notes } : b
    ));
  };

  const placeOrder = async () => {
    if (basket.length === 0) return;
    setSubmittingOrder(true);
    try {
      const itemsPayload = basket.map(b => ({
        menuItem: b.menuItem,
        quantity: b.quantity,
        notes: b.notes
      }));

      const payload = {
        tableId: table._id,
        items: itemsPayload,
        orderSource: 'customer'
      };

      const res = await axios.post(`${API_URL}/orders`, payload);
      setSubmittedOrder(res.data);
      setOrderStatus(res.data.status);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order. Try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
        <p className="mt-4 text-sm font-bold text-slate-500">Loading menu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
        <div className="rounded-full bg-rose-50 p-4 text-rose-500 mb-4 border border-rose-100">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h3 className="text-xl font-bold text-slate-800">Registration Error</h3>
        <p className="mt-2 text-sm text-slate-500 max-w-sm">{error}</p>
      </div>
    );
  }

  // Display Order Status Tracking Screen
  if (submittedOrder) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-100 space-y-6">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 mb-3 animate-pulse">
              <ChefHat className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-black text-slate-800">Order Placed Successfully!</h3>
            <p className="text-xs text-slate-400 font-semibold mt-1">Table {table?.tableNumber} • Order #{submittedOrder._id.substring(18)}</p>
          </div>

          {/* Status Tracker */}
          <div className="bg-slate-50 rounded-2xl p-4 space-y-4 border border-slate-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 font-bold">Kitchen Status</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-black uppercase tracking-wider ${
                orderStatus === 'served' ? 'bg-blue-50 text-blue-600' :
                orderStatus === 'preparing' ? 'bg-amber-50 text-amber-600 animate-pulse' :
                'bg-slate-100 text-slate-500'
              }`}>
                {orderStatus === 'pending' ? 'Waiting in Queue' : orderStatus}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full bg-amber-600 rounded-full transition-all duration-500 ${
                  orderStatus === 'pending' ? 'w-1/3' : 
                  orderStatus === 'preparing' ? 'w-2/3' : 
                  'w-full'
                }`} />
              </div>
            </div>

            <p className="text-xs text-slate-400 font-semibold text-center italic">
              {orderStatus === 'pending' && '🧑‍🍳 The kitchen is reviewing your order items...'}
              {orderStatus === 'preparing' && '🔥 Chef is preparing your hot meals right now!'}
              {orderStatus === 'served' && '🍽️ Your dishes have been served. Enjoy your meal!'}
            </p>
          </div>

          {/* Order Details Summary */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Order Items</h4>
            <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto pr-1">
              {submittedOrder.items.map((item) => (
                <div key={item._id} className="py-2 flex justify-between text-sm">
                  <span className="text-slate-600 font-medium">{item.quantity}x {item.menuItem?.name}</span>
                  <span className="text-slate-800 font-bold">${(item.priceAtOrder * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
            <span className="text-sm font-bold text-slate-400">Total Bill (GST Incl.)</span>
            <span className="text-lg font-black text-slate-800">${submittedOrder.totalAmount.toFixed(2)}</span>
          </div>

          <p className="text-[10px] text-center text-slate-400 font-semibold leading-relaxed">
            Please request checkout billing from your waitstaff when you are finished. Thank you for dining with us!
          </p>
        </div>
      </div>
    );
  }

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];
  const filteredItems = activeCategory === 'All'
    ? menuItems.filter(item => item.isAvailable)
    : menuItems.filter(item => item.category === activeCategory && item.isAvailable);

  const basketSubtotal = basket.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between pb-24">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-white">
            <ChefHat className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800">Gusto Digital Menu</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Table {table?.tableNumber}</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 px-2.5 py-0.5 text-2xs font-extrabold uppercase">
          Online
        </span>
      </header>

      {/* Main Content: Categories & Items */}
      <main className="flex-1 p-4 space-y-4">
        {/* Categories Bar */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-xl shrink-0 transition ${
                activeCategory === cat
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/10'
                  : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Items List */}
        <div className="space-y-3">
          {filteredItems.map(item => (
            <div key={item._id} className="bg-white rounded-2xl p-3 border border-slate-100 flex gap-4 hover:shadow-md transition">
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-20 w-20 rounded-xl object-cover shrink-0" />
              ) : (
                <div className="h-20 w-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                  <ChefHat className="h-6 w-6" />
                </div>
              )}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-800">{item.name}</h3>
                  <p className="text-2xs text-slate-400 font-medium line-clamp-2 mt-0.5">{item.description}</p>
                </div>
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-50">
                  <span className="text-sm font-bold text-slate-700">${item.price.toFixed(2)}</span>
                  <button
                    onClick={() => addToBasket(item)}
                    className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg px-2.5 py-1 text-2xs font-extrabold transition"
                  >
                    <Plus className="h-3 w-3" /> ADD
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Sticky Basket drawer trigger */}
      {basket.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 p-4 shadow-xl animate-in slide-in-from-bottom duration-250">
          <div className="max-w-md mx-auto space-y-4">
            
            {/* Basket Items Summary */}
            <div className="max-h-36 overflow-y-auto space-y-2 divider-y divide-slate-100 pr-1">
              {basket.map(bItem => (
                <div key={bItem.menuItem} className="flex justify-between items-center text-xs font-semibold py-1">
                  <div className="flex-1 min-w-0 pr-4">
                    <span className="font-bold text-slate-800">{bItem.name}</span>
                    <input
                      type="text"
                      value={bItem.notes}
                      onChange={(e) => updateNotes(bItem.menuItem, e.target.value)}
                      placeholder="Add note (spicy, no sauce)"
                      className="block mt-0.5 text-[10px] w-full text-amber-600 bg-slate-50 border border-slate-100 rounded-sm px-1.5 py-0.5"
                    />
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center border border-slate-200 rounded-lg">
                      <button onClick={() => updateQuantity(bItem.menuItem, -1)} className="px-1.5 py-0.5 hover:bg-slate-100">-</button>
                      <span className="px-1 text-slate-700">{bItem.quantity}</span>
                      <button onClick={() => updateQuantity(bItem.menuItem, 1)} className="px-1.5 py-0.5 hover:bg-slate-100">+</button>
                    </div>
                    <span className="text-slate-800 font-bold">${(bItem.price * bItem.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center border-t border-slate-150 pt-3">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Subtotal</p>
                <p className="text-lg font-black text-slate-800">${basketSubtotal.toFixed(2)}</p>
              </div>
              <button
                onClick={placeOrder}
                disabled={submittingOrder}
                className="flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-3 px-6 transition shadow-md shadow-amber-500/10"
              >
                {submittingOrder ? 'Submitting...' : 'Place Table Order'} <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;

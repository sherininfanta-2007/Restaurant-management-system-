import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Plus, Edit, Trash, Users, Utensils, 
  Table2, DollarSign, TrendingUp, RefreshCw, 
  UserPlus, ShoppingBag, Eye 
} from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [staff, setStaff] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [menuForm, setMenuForm] = useState({ name: '', description: '', price: '', category: 'Main Course', image: '', isAvailable: true });
  const [editingMenuItemId, setEditingMenuItemId] = useState(null);
  
  const [tableForm, setTableForm] = useState({ tableNumber: '', capacity: 4 });
  const [staffForm, setStaffForm] = useState({ name: '', username: '', password: '', role: 'staff' });
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [menuRes, tablesRes, staffRes, ordersRes] = await Promise.all([
        axios.get(`${API_URL}/menu`),
        axios.get(`${API_URL}/tables`),
        axios.get(`${API_URL}/auth/users`),
        axios.get(`${API_URL}/orders`)
      ]);
      setMenuItems(menuRes.data);
      setTables(tablesRes.data);
      setStaff(staffRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
      showFeedback('error', 'Failed to load dashboard data. Check backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
  };

  // MENU ACTIONS
  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMenuItemId) {
        await axios.put(`${API_URL}/menu/${editingMenuItemId}`, menuForm);
        showFeedback('success', 'Menu item updated successfully!');
      } else {
        await axios.post(`${API_URL}/menu`, menuForm);
        showFeedback('success', 'Menu item created successfully!');
      }
      setMenuForm({ name: '', description: '', price: '', category: 'Main Course', image: '', isAvailable: true });
      setEditingMenuItemId(null);
      fetchData();
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to save menu item');
    }
  };

  const handleEditMenu = (item) => {
    setEditingMenuItemId(item._id);
    setMenuForm({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      image: item.image,
      isAvailable: item.isAvailable,
    });
  };

  const handleDeleteMenu = async (id) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await axios.delete(`${API_URL}/menu/${id}`);
      showFeedback('success', 'Menu item deleted');
      fetchData();
    } catch (err) {
      showFeedback('error', 'Failed to delete menu item');
    }
  };

  // TABLE ACTIONS
  const handleTableSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/tables`, tableForm);
      showFeedback('success', `Table ${tableForm.tableNumber} added!`);
      setTableForm({ tableNumber: '', capacity: 4 });
      fetchData();
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to create table');
    }
  };

  const handleDeleteTable = async (id) => {
    if (!window.confirm('Are you sure you want to delete this table?')) return;
    try {
      await axios.delete(`${API_URL}/tables/${id}`);
      showFeedback('success', 'Table removed');
      fetchData();
    } catch (err) {
      showFeedback('error', 'Failed to remove table');
    }
  };

  // STAFF ACTIONS
  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/auth/register`, staffForm);
      showFeedback('success', `Staff member ${staffForm.name} registered!`);
      setStaffForm({ name: '', username: '', password: '', role: 'staff' });
      fetchData();
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to register staff');
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await axios.delete(`${API_URL}/auth/users/${id}`);
      showFeedback('success', 'Staff user removed');
      fetchData();
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to delete staff user');
    }
  };

  // ANALYTICS CALCULATIONS
  const totalRevenue = orders
    .filter(o => o.status === 'paid')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  const activeOrdersCount = orders.filter(o => ['pending', 'preparing', 'served'].includes(o.status)).length;
  const completedOrdersCount = orders.filter(o => o.status === 'paid').length;

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Admin Control Panel</h2>
          <p className="text-sm text-slate-500">Configure catalog, manage users, and review financial overview</p>
        </div>
        <button
          onClick={fetchData}
          className="mt-3 sm:mt-0 flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-all"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div className={`mb-6 rounded-xl p-4 text-sm font-semibold border ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
        }`}>
          {feedback.message}
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex gap-2 border-b border-slate-200 mb-6 overflow-x-auto">
        {['overview', 'menu', 'tables', 'staff'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-4 text-sm font-bold border-b-2 capitalize transition-all shrink-0 ${
              activeTab === tab
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sales</p>
                <h4 className="text-xl font-bold text-slate-800">${totalRevenue.toFixed(2)}</h4>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Bills</p>
                <h4 className="text-xl font-bold text-slate-800">{activeOrdersCount}</h4>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed Orders</p>
                <h4 className="text-xl font-bold text-slate-800">{completedOrdersCount}</h4>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <Table2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Tables</p>
                <h4 className="text-xl font-bold text-slate-800">
                  {tables.filter(t => t.status === 'occupied').length} / {tables.length}
                </h4>
              </div>
            </div>
          </div>

          {/* Recent Orders List */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Latest Orders</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Table</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm font-semibold text-slate-600">
                  {orders.slice(0, 8).map((order) => (
                    <tr key={order._id} className="hover:bg-slate-55/20 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-400">{order._id.substring(18)}</td>
                      <td className="py-3 px-4">Table {order.table?.tableNumber || 'Unknown'}</td>
                      <td className="py-3 px-4">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">${order.totalAmount.toFixed(2)}</td>
                      <td className="py-3 px-4 capitalize">{order.orderSource}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          order.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                          order.status === 'served' ? 'bg-blue-50 text-blue-600' :
                          order.status === 'preparing' ? 'bg-amber-50 text-amber-600' :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400 font-semibold">No orders recorded yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: MENU */}
      {activeTab === 'menu' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Add / Edit Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-fit">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              {editingMenuItemId ? 'Edit Menu Item' : 'Add Menu Item'}
            </h3>
            <form onSubmit={handleMenuSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Item Name</label>
                <input
                  type="text"
                  required
                  value={menuForm.name}
                  onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="e.g. Margherita Pizza"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <textarea
                  required
                  rows="2"
                  value={menuForm.description}
                  onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="Details of ingredients..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                    placeholder="9.99"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <select
                    value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                    className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold outline-none focus:border-amber-500 focus:bg-white"
                  >
                    <option>Starters</option>
                    <option>Main Course</option>
                    <option>Desserts</option>
                    <option>Beverages</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Image URL (Unsplash/Web)</label>
                <input
                  type="url"
                  value={menuForm.image}
                  onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="https://..."
                />
              </div>

              <div className="flex items-center">
                <input
                  id="isAvailable"
                  type="checkbox"
                  checked={menuForm.isAvailable}
                  onChange={(e) => setMenuForm({ ...menuForm, isAvailable: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <label htmlFor="isAvailable" className="ml-2 text-sm font-bold text-slate-600">
                  Available in Catalog
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-amber-600 py-2.5 text-sm font-bold text-white hover:bg-amber-700 transition"
                >
                  {editingMenuItemId ? 'Update Item' : 'Create Item'}
                </button>
                {editingMenuItemId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMenuItemId(null);
                      setMenuForm({ name: '', description: '', price: '', category: 'Main Course', image: '', isAvailable: true });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List Display */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Current Menu Catalog</h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {menuItems.map((item) => (
                <div key={item._id} className="flex gap-4 border border-slate-100 rounded-xl p-3 items-center hover:shadow-sm transition">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div className="h-16 w-16 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                      <Utensils className="h-6 w-6" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-800 truncate">{item.name}</h4>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-2xs font-bold text-slate-500 uppercase">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.description}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-sm font-bold text-slate-700">${item.price.toFixed(2)}</span>
                      <span className={`text-2xs font-bold uppercase ${item.isAvailable ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {item.isAvailable ? 'Available' : 'Out of stock'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => handleEditMenu(item)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                    >
                      <Edit className="h-4.5 w-4.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteMenu(item._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              ))}
              {menuItems.length === 0 && (
                <div className="text-center text-slate-400 py-12 font-semibold">No items in the menu yet. Add one!</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: TABLES */}
      {activeTab === 'tables' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Add Table Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-fit">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Add Table</h3>
            <form onSubmit={handleTableSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Table Number</label>
                <input
                  type="number"
                  required
                  value={tableForm.tableNumber}
                  onChange={(e) => setTableForm({ ...tableForm, tableNumber: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="e.g. 5"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Capacity (Seats)</label>
                <input
                  type="number"
                  required
                  value={tableForm.capacity}
                  onChange={(e) => setTableForm({ ...tableForm, capacity: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="4"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-amber-600 py-2.5 text-sm font-bold text-white hover:bg-amber-700 transition"
              >
                Create Table
              </button>
            </form>
          </div>

          {/* Tables Listing & QR Codes */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Dining Tables Database</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
              {tables.map((table) => {
                const customerURL = `http://localhost:5173/menu?table=${table.tableNumber}`;
                return (
                  <div key={table._id} className="border border-slate-100 rounded-2xl p-4 flex flex-col justify-between hover:shadow-sm transition bg-slate-50/50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-800 text-lg">Table {table.tableNumber}</h4>
                        <p className="text-xs text-slate-400 font-semibold">{table.capacity} Seater</p>
                        <span className={`inline-block mt-2 rounded-full px-2 py-0.5 text-2xs font-bold capitalize ${
                          table.status === 'occupied' ? 'bg-amber-50 text-amber-600' :
                          table.status === 'reserved' ? 'bg-indigo-50 text-indigo-600' :
                          'bg-emerald-50 text-emerald-600'
                        }`}>
                          {table.status}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteTable(table._id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customer QR</p>
                        <a 
                          href={customerURL} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[11px] font-bold text-amber-600 hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Menu Link
                        </a>
                      </div>
                      <div className="bg-white p-1 rounded-lg border border-slate-200">
                        <QRCodeSVG value={customerURL} size={50} />
                      </div>
                    </div>
                  </div>
                );
              })}
              {tables.length === 0 && (
                <div className="text-center text-slate-400 py-12 font-semibold col-span-2">No tables created yet.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STAFF */}
      {activeTab === 'staff' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Register User Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-fit">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-amber-600" />
              Register Staff User
            </h3>
            <form onSubmit={handleStaffSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Username</label>
                <input
                  type="text"
                  required
                  value={staffForm.username}
                  onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="johndoe"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                <input
                  type="password"
                  required
                  value={staffForm.password}
                  onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500 focus:bg-white"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Role Type</label>
                <select
                  value={staffForm.role}
                  onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                  className="mt-1 block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold outline-none focus:border-amber-500 focus:bg-white"
                >
                  <option value="staff">Waitstaff (Server)</option>
                  <option value="kitchen">Kitchen Crew</option>
                  <option value="admin">System Admin</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-amber-600 py-2.5 text-sm font-bold text-white hover:bg-amber-700 transition"
              >
                Register Account
              </button>
            </form>
          </div>

          {/* Staff List */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-2">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Active Roster & Workforce</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Username</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm font-semibold text-slate-600">
                  {staff.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-800">{user.name}</td>
                      <td className="py-3 px-4 font-mono text-xs">{user.username}</td>
                      <td className="py-3 px-4 capitalize">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          user.role === 'admin' ? 'bg-amber-50 text-amber-600' :
                          user.role === 'kitchen' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-blue-50 text-blue-600'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteStaff(user._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

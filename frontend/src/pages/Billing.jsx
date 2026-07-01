import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { 
  Receipt, ClipboardCheck, ArrowLeft, Percent, 
  Printer, CreditCard, ChevronRight, CheckCircle 
} from 'lucide-react';

const Billing = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [updatingBill, setUpdatingBill] = useState(false);
  const [completingPayment, setCompletingPayment] = useState(false);
  const [invoiceFinished, setInvoiceFinished] = useState(false);

  const fetchOrderDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders/${orderId}`);
      setOrder(response.data);
      setDiscountPercent(response.data.discountPercent || 0);
    } catch (err) {
      console.error(err);
      alert('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const applyDiscount = async (percent) => {
    setUpdatingBill(true);
    try {
      const response = await axios.put(`${API_URL}/orders/${orderId}/bill`, {
        discountPercent: Number(percent)
      });
      setOrder(response.data);
    } catch (err) {
      console.error(err);
      alert('Failed to apply discount');
    } finally {
      setUpdatingBill(false);
    }
  };

  const finalizeCheckout = async () => {
    setCompletingPayment(true);
    try {
      await axios.put(`${API_URL}/orders/${orderId}/status`, {
        status: 'paid'
      });
      setInvoiceFinished(true);
    } catch (err) {
      console.error(err);
      alert('Checkout transaction failed.');
    } finally {
      setCompletingPayment(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
        <p className="mt-4 text-xs font-bold text-slate-500">Compiling invoice...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50 text-slate-500">
        <p>Order not found</p>
        <button onClick={() => navigate('/staff')} className="mt-4 text-amber-600 font-bold hover:underline">
          Return to Floor View
        </button>
      </div>
    );
  }

  if (invoiceFinished) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-100 text-center space-y-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-800">Checkout Complete!</h3>
            <p className="text-xs text-slate-400 font-semibold mt-1">Table {order.table?.tableNumber} is now marked as Available</p>
          </div>

          <div className="border border-dashed border-slate-200 rounded-2xl p-4 bg-slate-50 text-left text-xs font-semibold text-slate-500 space-y-2">
            <div className="flex justify-between">
              <span>Invoice ID:</span>
              <span className="font-mono text-slate-700">{order._id}</span>
            </div>
            <div className="flex justify-between">
              <span>Transaction Type:</span>
              <span className="text-slate-700 font-bold uppercase">Cash/Card POS</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-sm">
              <span className="font-bold text-slate-800">Paid Total:</span>
              <span className="font-black text-emerald-600">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <Printer className="h-4 w-4" /> Print Receipt
            </button>
            <button
              onClick={() => navigate('/staff')}
              className="flex-1 flex items-center justify-center gap-1 bg-amber-600 hover:bg-amber-700 text-white py-3 text-xs font-bold rounded-xl transition shadow-md shadow-amber-500/10"
            >
              Back to Floor
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto max-w-4xl mx-auto print:bg-white print:p-0">
      {/* Back link */}
      <button 
        onClick={() => navigate('/staff')}
        className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-600 mb-6 print:hidden"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Floor view
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Left Side: Invoice Items */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:col-span-2 print:border-none print:shadow-none">
          <div className="border-b border-slate-100 pb-4 mb-4 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
                <Receipt className="h-5.5 w-5.5 text-amber-600" />
                Table {order.table?.tableNumber} Invoice
              </h2>
              <p className="text-2xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Order ID: {order._id}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-2xs font-black uppercase tracking-wider ${
              order.status === 'served' ? 'bg-blue-50 text-blue-600' :
              order.status === 'preparing' ? 'bg-amber-50 text-amber-600' :
              'bg-slate-100 text-slate-500'
            }`}>
              {order.status}
            </span>
          </div>

          {/* Items Table */}
          <div className="space-y-4">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-2xs tracking-wider">
                  <th className="py-2 pr-4">Dish</th>
                  <th className="py-2 px-4 text-center">Qty</th>
                  <th className="py-2 px-4 text-right">Price</th>
                  <th className="py-2 pl-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-750 font-semibold">
                {order.items.map((item) => (
                  <tr key={item._id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-slate-800">{item.menuItem?.name || 'Deleted Menu Item'}</p>
                      {item.notes && <p className="text-2xs text-amber-600 font-semibold">* Note: {item.notes}</p>}
                    </td>
                    <td className="py-3 px-4 text-center">{item.quantity}</td>
                    <td className="py-3 px-4 text-right">${item.priceAtOrder.toFixed(2)}</td>
                    <td className="py-3 pl-4 text-right font-bold text-slate-800">${(item.priceAtOrder * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Totals & Payments */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 space-y-6 print:hidden">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Payment Breakdown</h3>

          {/* Quick Discounts list */}
          <div>
            <label className="text-2xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Apply Discount (%)</label>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 10, 15, 20].map((pct) => (
                <button
                  key={pct}
                  onClick={() => applyDiscount(pct)}
                  disabled={updatingBill}
                  className={`py-1.5 text-xs font-black rounded-lg border transition ${
                    discountPercent === pct
                      ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Detailed Calculations */}
          <div className="space-y-2 text-xs font-semibold text-slate-500 border-t border-slate-100 pt-4">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="text-slate-850 font-bold">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-rose-600 font-bold">
              <span>Discount ({order.discountPercent}%):</span>
              <span>-${order.discountAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST Tax (5%):</span>
              <span className="text-slate-850 font-bold">${order.taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold">
              <span className="text-slate-800">Grand Total:</span>
              <span className="text-lg font-black text-slate-850">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Complete Billing Buttons */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <button
              onClick={finalizeCheckout}
              disabled={completingPayment}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3.5 text-xs font-bold text-white transition shadow-md shadow-emerald-500/10"
            >
              <CreditCard className="h-4 w-4" /> Collect POS Payment
            </button>
            <button
              onClick={handlePrint}
              className="w-full flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 py-2.5 text-xs font-bold text-slate-700 transition"
            >
              <Printer className="h-4 w-4" /> Print Estimate Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;

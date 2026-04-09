"use client";

import { useEffect, useState } from "react";
import { getOrdersHistory } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Download, ChevronDown, ChevronUp, Package, Navigation } from "lucide-react";
import { generateInvoicePDF } from "@/lib/invoice";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  pending:          "bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-900/30",
  confirmed:        "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/30",
  processing:       "bg-indigo-100 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/30",
  shipped:          "bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-900/30",
  out_for_delivery: "bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900/30",
  delivered:        "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/30",
  cancelled:        "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/30",
  returned:         "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-slate-700",
};

interface OrderItem { id: number; name: string; quantity: number; price: number; total: number; image_main?: string; }
interface Order {
  id: number; order_number: string; created_at: string; total: number;
  subtotal: number; shipping_amount: number; discount_amount?: number;
  order_status: string; payment_status: string; payment_method: string;
  coupon_code?: string; razorpay_payment_id?: string;
  shipping_name?: string; shipping_phone?: string; shipping_address?: string;
  shipping_city?: string; shipping_state?: string; shipping_pincode?: string;
  items?: OrderItem[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    getOrdersHistory()
      .then((d) => setOrders(Array.isArray(d) ? d : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl h-20 animate-pulse border dark:border-slate-800" />)}</div>;

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-gray-800 dark:text-gray-100 text-lg">Order History</h2>
      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm p-12 text-center text-gray-400 dark:text-gray-600">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-25" />
          <p className="font-medium">No orders yet</p>
          <p className="text-sm mt-1">Start shopping to see your orders here.</p>
        </div>
      ) : orders.map((order) => (
        <div key={order.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
          {/* Order header */}
          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-gray-900 dark:text-gray-100">#{order.order_number}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[order.order_status] ?? "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"}`}>
                {order.order_status.replace(/_/g, " ")}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${order.payment_status === "paid" ? "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/30" : "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30"}`}>
                {order.payment_status}
              </span>
              <span className="font-bold text-gray-900 dark:text-gray-100 text-sm">{formatPrice(order.total)}</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Link
                href={`/profile/orders/${order.id}`}
                className="flex items-center gap-1 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
              >
                <Navigation className="w-3 h-3" /> Track
              </Link>
              {order.order_status === "delivered" && (
                <button
                  onClick={() => generateInvoicePDF(order)}
                  className="flex items-center gap-1 text-xs border border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/20 px-3 py-1.5 rounded-lg font-medium transition-colors"
                >
                  <Download className="w-3 h-3" /> Invoice
                </button>
              )}
              <button
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                className="flex items-center gap-1 text-xs border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg font-medium text-gray-600 dark:text-gray-400 transition-colors"
              >
                {expanded === order.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {expanded === order.id ? "Hide" : "Details"}
              </button>
            </div>
          </div>

          {/* Expandable details */}
          {expanded === order.id && (
            <div className="border-t dark:border-slate-800 px-5 py-4 bg-muted dark:bg-slate-900/50">
              {/* Items */}
              {order.items && order.items.length > 0 ? (
                <div className="space-y-2 mb-4">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-2">Items Ordered</p>
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 dark:bg-green-950/30 rounded-lg flex items-center justify-center text-sm shrink-0">🍎</div>
                        <span className="text-gray-700 dark:text-gray-300">{item.name}</span>
                        <span className="text-gray-400 dark:text-gray-500">× {item.quantity}</span>
                      </div>
                      <span className="font-medium text-gray-800 dark:text-gray-200">{formatPrice(item.total)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 mb-4">No item details available.</p>
              )}

              {/* Totals */}
              <div className="border-t dark:border-slate-800 pt-3 space-y-1 text-xs text-gray-500 dark:text-gray-500">
                <div className="flex justify-between"><span>Subtotal</span><span className="text-gray-900 dark:text-gray-100">{formatPrice(order.subtotal)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span className="text-gray-900 dark:text-gray-100">{Number(order.shipping_amount) === 0 ? "FREE" : formatPrice(order.shipping_amount)}</span></div>
                {Number(order.discount_amount) > 0 && <div className="flex justify-between text-green-600 dark:text-green-400"><span>Discount</span><span>-{formatPrice(order.discount_amount!)}</span></div>}
                <div className="flex justify-between font-bold text-gray-900 dark:text-gray-100 text-sm pt-1 border-t dark:border-slate-800"><span>Total</span><span>{formatPrice(order.total)}</span></div>
              </div>

              {/* Delivery address */}
              {order.shipping_name && (
                <div className="mt-3 pt-3 border-t dark:border-slate-800 text-xs text-gray-500 dark:text-gray-500">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Delivery: </span>
                  {order.shipping_name} · {order.shipping_phone} · {order.shipping_address}, {order.shipping_city} {order.shipping_pincode}
                </div>
              )}

              {order.razorpay_payment_id && (
                <p className="mt-1 text-xs text-gray-400 dark:text-gray-600">Payment ID: {order.razorpay_payment_id}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

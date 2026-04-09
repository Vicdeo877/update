"use client";

import Link from "next/link";
import { Mail, ArrowRight, Leaf } from "lucide-react";
import { motion } from "framer-motion";

export default function VerifyEmailPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 p-8 md:p-12 max-w-lg w-full text-center transition-colors"
      >
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center text-green-600 dark:text-green-500">
            <Mail className="w-10 h-10" />
          </div>
        </div>
        
        <h1 className="text-3xl font-black text-gray-900 dark:text-gray-100 mb-4 tracking-tight">
          Check your inbox
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
          We've sent a verification link to your email address. 
          Please click the link to activate your account and start shopping.
        </p>

        <div className="space-y-4">
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-green-600/20 active:scale-95"
          >
            Go to Login <ArrowRight className="w-5 h-5" />
          </Link>
          
          <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
            <p className="text-sm text-gray-500 dark:text-gray-500">
              Didn't receive the email? Check your spam folder or contact support.
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-green-600 font-bold opacity-50">
          <Leaf className="w-5 h-5" /> BlissFruitz
        </div>
      </motion.div>
    </div>
  );
}

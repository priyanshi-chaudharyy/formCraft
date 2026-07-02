import React from "react";
import { Sparkles, Check, X, CreditCard } from "lucide-react";
import { Button } from "../ui/button";
import api from "../../lib/api";

export default function UpgradeModal({ isOpen, onClose, currentPlan, onUpgradeSuccess }) {
  if (!isOpen) return null;

  const handleUpgrade = async () => {
    try {
      const { data } = await api.put("/auth/upgrade", { plan: "PRO" });
      onUpgradeSuccess(data.plan);
      onClose();
    } catch (error) {
      alert("Upgrade failed. Please try again.");
    }
  };

  const handleDowngrade = async () => {
    try {
      const { data } = await api.put("/auth/upgrade", { plan: "FREE" });
      onUpgradeSuccess(data.plan);
      onClose();
    } catch (error) {
      alert("Downgrade failed. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden animate-scale-in flex flex-col md:flex-row">
        
        {/* Left Side: Free Plan */}
        <div className="flex-1 p-8 border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/50">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Free</h3>
              <p className="text-sm text-slate-500 mt-1">For individuals just getting started.</p>
            </div>
            {currentPlan === "FREE" && (
              <span className="text-xs font-bold px-2.5 py-1 bg-slate-200 text-slate-700 rounded-full">Current</span>
            )}
          </div>
          <div className="mb-6">
            <span className="text-4xl font-bold text-slate-900">$0</span>
            <span className="text-slate-500">/month</span>
          </div>
          <ul className="space-y-3 mb-8">
            {["Up to 3 Forms", "100 Responses / month", "Basic Analytics", "Standard Support"].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-slate-600">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                {feature}
              </li>
            ))}
            <li className="flex items-center gap-3 text-sm text-slate-400 line-through">
              <X className="w-4 h-4 shrink-0" /> AI Form Generation
            </li>
            <li className="flex items-center gap-3 text-sm text-slate-400 line-through">
              <X className="w-4 h-4 shrink-0" /> CSV Export
            </li>
          </ul>

          {currentPlan === "PRO" && (
            <Button 
              variant="outline"
              className="w-full text-slate-600 border-slate-300 hover:bg-slate-100 font-bold py-6 mt-4"
              onClick={handleDowngrade}
            >
              Downgrade to Free
            </Button>
          )}
        </div>

        {/* Right Side: Pro Plan */}
        <div className="flex-1 p-8 bg-gradient-to-br from-indigo-500 to-purple-700 text-white relative">
          <div className="absolute top-0 right-0 p-4">
            <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="flex justify-between items-start mb-6 mt-4 md:mt-0">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold">Pro</h3>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <p className="text-sm text-indigo-100 mt-1">For professionals and growing teams.</p>
            </div>
            {currentPlan === "PRO" && (
              <span className="text-xs font-bold px-2.5 py-1 bg-white/20 text-white rounded-full">Current</span>
            )}
          </div>
          <div className="mb-6">
            <span className="text-4xl font-bold">$12</span>
            <span className="text-indigo-200">/month</span>
          </div>
          <ul className="space-y-3 mb-8">
            {["Unlimited Forms", "Unlimited Responses", "Advanced Analytics", "Priority Support", "AI Form Generation", "CSV Data Export"].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-indigo-50">
                <Check className="w-4 h-4 text-indigo-200 shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
          
          <Button 
            className="w-full bg-white text-indigo-600 hover:bg-slate-50 font-bold py-6 shadow-xl shadow-indigo-900/20 gap-2"
            onClick={handleUpgrade}
            disabled={currentPlan === "PRO"}
          >
            {currentPlan === "PRO" ? "You are on Pro!" : (
              <>
                <CreditCard className="w-5 h-5" />
                Upgrade Now
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FormInput, BarChart3, Settings, LogOut, Menu, X, Sparkles } from "lucide-react";
import UpgradeModal from "./UpgradeModal";
import api from "../../lib/api";
import FormCraftLogo from "../FormCraftLogo";

export default function DashboardLayout({ children }) {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [user, setUser] = useState({ name: "User", email: "user@email.com", plan: "FREE" });

  useEffect(() => {
    // Fetch user data
    api.get("/auth/me").then(res => {
      if (res.data) {
        setUser(res.data);
      }
    }).catch(err => console.error("Failed to fetch user data"));
  }, []);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Forms", href: "/forms", icon: FormInput },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-[#f5f6fa] overflow-hidden">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-white rounded-lg shadow-md text-slate-600"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 fixed lg:relative z-40 w-64 h-full bg-white border-r border-slate-200/60 transition-transform duration-300 ease-in-out flex flex-col`}
      >
        <div className="p-6">
          <Link to="/dashboard" className="flex items-center gap-3 pl-1">
            <FormCraftLogo size={32} />
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 block leading-none" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                FormCraft
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-1.5">
                Workspace
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-3 mt-4">Main Menu</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-indigo-50/80 text-indigo-600"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                  {item.name}
                </div>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 pb-4">
          {/* Upgrade Card */}
          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/60 relative overflow-hidden group mb-4">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-slate-900/5 rounded-full blur-2xl group-hover:bg-slate-900/10 transition-all duration-500" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-slate-700" />
                <span className="text-sm font-bold text-slate-700">Upgrade to Pro</span>
              </div>
              <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                Unlock unlimited forms, advanced analytics & more.
              </p>
              <button 
                onClick={() => setIsUpgradeModalOpen(true)}
                className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all flex items-center justify-center gap-1.5 group-hover:-translate-y-0.5"
              >
                {user.plan === "PRO" ? "Manage Subscription" : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Upgrade Now <span className="ml-1">›</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-3 p-2 pt-4 border-t border-slate-100/80">
            <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded-lg shrink-0">
              {user.plan}
            </span>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 mt-2 w-full rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full">
        {children}
      </main>

      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={isUpgradeModalOpen} 
        onClose={() => setIsUpgradeModalOpen(false)} 
        currentPlan={user.plan}
        onUpgradeSuccess={(newPlan) => setUser({ ...user, plan: newPlan })}
      />
    </div>
  );
}

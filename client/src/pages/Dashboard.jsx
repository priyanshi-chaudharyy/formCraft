import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import AIGenerateModal from "../components/AIGenerateModal";
import api from "../lib/api";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  FileText,
  Users,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Sparkles,
  MoreHorizontal,
  Edit3,
  BarChart3,
  Eye,
  Trash2,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalForms: 0,
    totalResponses: 0,
    completionRate: 0,
    avgTime: "0m 0s",
  });
  const [recentForms, setRecentForms] = useState([]);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [formsRes, statsRes] = await Promise.all([
          api.get("/forms"),
          api.get("/forms/stats")
        ]);
        
        const data = formsRes.data;
        if (data.length > 0) {
          const workspace = data[0];
          const forms = workspace.forms || [];
          setRecentForms(forms.slice(0, 3));
        }

        setStats({
          totalForms: statsRes.data.totalForms,
          totalResponses: statsRes.data.totalResponses,
          completionRate: statsRes.data.completionRate,
          avgTime: statsRes.data.avgTime,
        });
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [navigate]);

  const handleCreateForm = async () => {
    try {
      const { data: workspaces } = await api.get("/forms");
      const workspaceId = workspaces[0].id;
      const { data: newForm } = await api.post("/forms", {
        title: "Untitled Form",
        description: "",
        workspaceId
      });
      navigate(`/forms/${newForm.id}/edit`);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create form");
    }
  };

  const handleAIConfirm = async (data, prompt) => {
    try {
      const generatedQuestions = Array.isArray(data) ? data : (data.questions || []);
      // 1. Get workspace
      const { data: workspaces } = await api.get("/forms");
      const workspaceId = workspaces[0].id;
      
      // 2. Create the form with a relevant title
      const title = data.title || (prompt.length > 30 ? prompt.substring(0, 30) + "..." : prompt);
      const description = data.description || `Generated from prompt: "${prompt}"`;
      
      const { data: newForm } = await api.post("/forms", {
        title: title || "AI Generated Form",
        description: description,
        workspaceId
      });

      // 3. Save all the generated questions to this form
      await api.post(`/forms/${newForm.id}/questions/bulk`, { questions: generatedQuestions });

      // 4. Navigate to builder
      setIsAIModalOpen(false);
      navigate(`/forms/${newForm.id}/edit`);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to save AI generated form.");
    }
  };

  const displayStats = [
    { label: "Total Forms", value: stats.totalForms, icon: FileText, change: "+12% this week", gradient: "stat-gradient-1", iconColor: "text-indigo-500", limit: "" },
    { label: "Total Responses", value: stats.totalResponses, icon: Users, change: "+34% this week", gradient: "stat-gradient-2", iconColor: "text-emerald-500" },
    { label: "Completion Rate", value: `${stats.completionRate}%`, icon: TrendingUp, change: "+5% vs last week", gradient: "stat-gradient-3", iconColor: "text-amber-500" },
    { label: "Avg. Response Time", value: stats.avgTime || "N/A", icon: Clock, change: "-12s vs last week", gradient: "stat-gradient-4", iconColor: "text-pink-500" },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#f5f6fa]">
        {/* Top Header */}
        <div className="border-b border-slate-200/60 bg-white/70 backdrop-blur-sm sticky top-0 z-10">
          <div className="px-8 py-5 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>
                Dashboard
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Welcome back! Here's an overview of your workspace.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsAIModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-indigo-500 rounded-lg border border-slate-200 hover:border-indigo-200 bg-white transition-all"
              >
                <Sparkles className="w-4 h-4" />
                AI Generate
              </button>
              <button onClick={handleCreateForm} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                <Plus className="w-4 h-4" />
                New Form
              </button>
            </div>
          </div>
        </div>

        <div className="px-8 py-8 animate-fade-in">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {displayStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className={`${stat.gradient} rounded-2xl p-5 border border-slate-100 dark:border-white/[0.04] card-hover animate-slide-up`}
                  style={{ animationDelay: `${index * 80}ms`, animationFillMode: "backwards" }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-white/10 shadow-sm`}
                    >
                      <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                    </div>
                    {stat.limit && (
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 bg-white/60 dark:bg-white/5 px-2 py-0.5 rounded-md">
                        {stat.limit}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                    {stat.label}
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-2 flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3" />
                    {stat.change}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Recent Forms Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Recent Forms
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Your recently created and updated forms.
                </p>
              </div>
              <Link to="/forms" className="text-sm text-indigo-500 hover:text-indigo-600 font-medium flex items-center gap-1 transition-colors">
                View all <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recentForms.map((form, index) => (
                <div
                  key={form.id}
                  className="group bg-white dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06] rounded-2xl overflow-hidden card-hover cursor-pointer animate-slide-up"
                  style={{ animationDelay: `${(index + 4) * 80}ms`, animationFillMode: "backwards" }}
                >
                  {/* Theme Bar */}
                  <div
                    className="h-1.5"
                    style={{ background: `linear-gradient(90deg, ${form.theme}, ${form.theme}88)` }}
                  />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-slate-900 dark:text-white text-[15px] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {form.title}
                      </h3>
                      <div className="relative" ref={openMenuId === form.id ? menuRef : null}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === form.id ? null : form.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 dark:hover:bg-white/10 rounded-md"
                        >
                          <MoreHorizontal className="w-4 h-4 text-slate-400" />
                        </button>
                        {openMenuId === form.id && (
                          <div className="absolute right-0 top-8 w-44 bg-white rounded-xl border border-slate-200 shadow-xl z-20 py-1 animate-scale-in">
                            <Link
                              to={`/forms/${form.id}/edit`}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit Form
                            </Link>
                            <Link
                              to={`/forms/${form.id}/responses`}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-emerald-600 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> View Responses
                            </Link>
                            <Link
                              to={`/forms/${form.id}/analytics`}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-purple-600 transition-colors"
                            >
                              <BarChart3 className="w-3.5 h-3.5" /> Analytics
                            </Link>
                            <div className="border-t border-slate-100 my-1" />
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (!window.confirm(`Delete "${form.title}"? This cannot be undone.`)) return;
                                try {
                                  await api.delete(`/forms/${form.id}`);
                                  setRecentForms(recentForms.filter(f => f.id !== form.id));
                                  setOpenMenuId(null);
                                } catch (err) {
                                  alert("Failed to delete form.");
                                }
                              }}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors w-full text-left"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        {form._count?.responses || 0} responses
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(form.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                          form.isOpen
                            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-500"
                        }`}
                      >
                        {form.isOpen ? "open" : "closed"}
                      </span>
                      <Link 
                        to={`/forms/${form.id}/edit`}
                        className="text-xs text-indigo-500 hover:text-indigo-600 font-medium opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1"
                      >
                        Open <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              {/* Create New Form Card */}
              <div
                onClick={handleCreateForm}
                className="group border-2 border-dashed border-slate-200 dark:border-white/[0.08] rounded-2xl flex flex-col items-center justify-center p-8 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500/30 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-all animate-slide-up"
                style={{ animationDelay: `${7 * 80}ms`, animationFillMode: "backwards" }}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6 text-indigo-500" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Create New Form
                </p>
                <p className="text-xs text-slate-400">
                  Start from scratch or use AI
                </p>
              </div>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 dark:from-indigo-500/10 dark:via-purple-500/5 dark:to-pink-500/5 border border-indigo-100 dark:border-indigo-500/10 rounded-2xl p-6 animate-slide-up" style={{ animationDelay: "700ms", animationFillMode: "backwards" }}>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-indigo-500" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-1">
                  Pro Tip: Try AI Form Generation
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Describe your form in plain English and our AI will generate the
                  perfect set of questions for you. Try something like{" "}
                  <span className="text-indigo-500 font-medium">
                    "Create a customer satisfaction survey for a restaurant"
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <AIGenerateModal 
        isOpen={isAIModalOpen} 
        onClose={() => setIsAIModalOpen(false)} 
        onConfirm={handleAIConfirm} 
      />
    </DashboardLayout>
  );
}

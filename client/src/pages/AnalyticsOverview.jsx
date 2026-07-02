import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart3, Users, TrendingUp, ArrowUpRight, FileText, Clock } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import api from "../lib/api";

export default function AnalyticsOverview() {
  const navigate = useNavigate();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const { data } = await api.get("/forms");
        if (data.length > 0) {
          const workspace = data[0];
          setForms(workspace.forms || []);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchForms();
  }, [navigate]);

  const totalForms = forms.length;
  const totalResponses = forms.reduce((sum, f) => sum + (f._count?.responses || 0), 0);
  const activeForms = forms.filter(f => f.isOpen).length;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto shadow-lg shadow-indigo-200 animate-pulse mb-4">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <p className="text-sm font-medium text-slate-500">Loading analytics...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#f5f6fa]">
        {/* Header */}
        <div className="border-b border-slate-200/60 bg-white/70 backdrop-blur-sm sticky top-0 z-10">
          <div className="px-8 py-5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Select a form to view detailed analytics and insights.
            </p>
          </div>
        </div>

        <div className="px-8 py-8 animate-fade-in">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
            <div
              className="bg-gradient-to-br from-indigo-500/10 to-indigo-500/5 rounded-2xl p-5 border border-indigo-100 animate-slide-up"
              style={{ animationDelay: "0ms", animationFillMode: "backwards" }}
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shadow-sm mb-3">
                <FileText className="w-5 h-5 text-indigo-500" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{totalForms}</p>
              <p className="text-xs text-slate-500 mt-1">Total Forms</p>
            </div>
            <div
              className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 rounded-2xl p-5 border border-emerald-100 animate-slide-up"
              style={{ animationDelay: "80ms", animationFillMode: "backwards" }}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shadow-sm mb-3">
                <Users className="w-5 h-5 text-emerald-500" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{totalResponses}</p>
              <p className="text-xs text-slate-500 mt-1">Total Responses</p>
            </div>
            <div
              className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 rounded-2xl p-5 border border-amber-100 animate-slide-up"
              style={{ animationDelay: "160ms", animationFillMode: "backwards" }}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shadow-sm mb-3">
                <TrendingUp className="w-5 h-5 text-amber-500" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{activeForms}</p>
              <p className="text-xs text-slate-500 mt-1">Active Forms</p>
            </div>
          </div>

          {/* Form List */}
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Your Forms</h2>

          {forms.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-sm font-medium text-slate-500 mb-1">No forms yet</p>
              <p className="text-xs text-slate-400">Create a form to start seeing analytics.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {forms.map((form, index) => {
                const responseCount = form._count?.responses || 0;
                return (
                  <Link
                    key={form.id}
                    to={`/forms/${form.id}/analytics`}
                    className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-indigo-100/50 hover:border-indigo-200 transition-all duration-300 animate-slide-up"
                    style={{ animationDelay: `${240 + index * 80}ms`, animationFillMode: "backwards" }}
                  >
                    {/* Theme Bar */}
                    <div
                      className="h-1.5"
                      style={{ background: `linear-gradient(90deg, ${form.theme}, ${form.theme}88)` }}
                    />
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-slate-800 text-[15px] group-hover:text-indigo-600 transition-colors truncate pr-2">
                          {form.title}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {responseCount} responses
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(form.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Mini response indicator */}
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-500 transition-all duration-500"
                          style={{ width: `${Math.min((responseCount / Math.max(totalResponses, 1)) * 100, 100)}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        {responseCount > 0 ? `${Math.round((responseCount / totalResponses) * 100)}% of total responses` : "No responses yet"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { ArrowLeft, Users, Clock, TrendingUp, CheckCircle2, BarChart3, Star, MessageSquare, Calendar, FileText } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import api from "../lib/api";

const CHART_COLORS = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#818cf8", "#7c3aed", "#6d28d9", "#5b21b6", "#4f46e5", "#4338ca"];
const QUESTION_TYPE_ICONS = { MULTIPLE_CHOICE: BarChart3, CHECKBOX: CheckCircle2, DROPDOWN: BarChart3, RATING: Star, SHORT_TEXT: MessageSquare, LONG_TEXT: MessageSquare, DATE: Calendar, FILE_UPLOAD: FileText };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (<div className="bg-white/95 backdrop-blur-md rounded-xl border border-slate-200 shadow-xl px-4 py-3"><p className="text-xs font-semibold text-slate-500 mb-1">{label}</p><p className="text-sm font-bold text-slate-800">{payload[0].value} {payload[0].value === 1 ? "response" : "responses"}</p></div>);
  }
  return null;
};
const BarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (<div className="bg-white/95 backdrop-blur-md rounded-xl border border-slate-200 shadow-xl px-4 py-3"><p className="text-xs font-semibold text-slate-800 mb-0.5">{payload[0].payload.value}</p><p className="text-sm font-bold text-indigo-600">{payload[0].value} {payload[0].value === 1 ? "response" : "responses"}</p></div>);
  }
  return null;
};
function formatDuration(seconds) { if (seconds === null || seconds === undefined || seconds < 0) return "N/A"; if (seconds === 0) return "0s"; const m = Math.floor(seconds / 60); const s = seconds % 60; return m > 0 ? `${m}m ${s}s` : `${s}s`; }

export default function Analytics() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { const fetchAnalytics = async () => { try { const { data: analytics } = await api.get(`/forms/${formId}/analytics`); setData(analytics); } catch (err) { setError(err.response?.data?.message || "Failed to load analytics"); } finally { setLoading(false); } }; fetchAnalytics(); }, [formId]);

  if (loading) return (<DashboardLayout><div className="flex items-center justify-center h-screen"><div className="text-center"><div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center mx-auto shadow-lg shadow-purple-200 animate-pulse mb-4"><BarChart3 className="w-6 h-6 text-white" /></div><p className="text-sm font-medium text-slate-500">Loading analytics...</p></div></div></DashboardLayout>);
  if (error) return (<DashboardLayout><div className="flex items-center justify-center h-screen"><div className="text-center"><p className="text-red-500 font-medium">{error}</p><Link to="/" className="text-indigo-500 text-sm mt-2 inline-block">← Back to Dashboard</Link></div></div></DashboardLayout>);

  const stats = [
    { label: "Total Responses", value: data.totalResponses, icon: Users, gradient: "from-indigo-500/10 to-indigo-500/5", iconBg: "bg-indigo-50", iconColor: "text-indigo-500", border: "border-indigo-100" },
    { label: "Completion Rate", value: `${data.completionRate}%`, icon: TrendingUp, gradient: "from-emerald-500/10 to-emerald-500/5", iconBg: "bg-emerald-50", iconColor: "text-emerald-500", border: "border-emerald-100" },
    { label: "Avg. Completion Time", value: formatDuration(data.avgCompletionTime), icon: Clock, gradient: "from-amber-500/10 to-amber-500/5", iconBg: "bg-amber-50", iconColor: "text-amber-500", border: "border-amber-100" },
    { label: "Questions", value: data.questionBreakdowns.length, icon: FileText, gradient: "from-pink-500/10 to-pink-500/5", iconBg: "bg-pink-50", iconColor: "text-pink-500", border: "border-pink-100" },
  ];
  const formattedTrend = data.responseTrend.map(item => ({ ...item, label: new Date(item.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) }));
  const chartQuestions = data.questionBreakdowns.filter(q => ["MULTIPLE_CHOICE", "CHECKBOX", "DROPDOWN", "RATING"].includes(q.type) && q.data.length > 0);
  const textQuestions = data.questionBreakdowns.filter(q => ["SHORT_TEXT", "LONG_TEXT", "DATE", "FILE_UPLOAD"].includes(q.type));

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#f5f6fa]">
        <div className="border-b border-slate-200/60 bg-white/70 backdrop-blur-sm sticky top-0 z-10">
          <div className="px-8 py-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"><ArrowLeft className="w-4 h-4 text-slate-600" /></button>
              <div><h1 className="text-2xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: "'Bricolage Grotesque',sans-serif" }}>Analytics</h1><p className="text-sm text-slate-500 mt-0.5">{data.formTitle}</p></div>
            </div>
            <Link to={`/forms/${formId}/responses`} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 rounded-lg border border-slate-200 hover:border-indigo-200 bg-white transition-all"><Users className="w-4 h-4" />View Responses</Link>
          </div>
        </div>

        <div className="px-8 py-8">
          {data.totalResponses === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mb-6"><BarChart3 className="w-10 h-10 text-indigo-400" /></div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">No responses yet</h2>
              <p className="text-sm text-slate-500 text-center max-w-md mb-6">Share your form to start collecting responses.</p>
              <Link to={`/forms/${formId}/edit`} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.12)]">Go to Form Builder</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {stats.map((stat, index) => { const Icon = stat.icon; return (
                  <div key={stat.label} className={`bg-gradient-to-br ${stat.gradient} rounded-2xl p-5 border ${stat.border} animate-slide-up`} style={{ animationDelay: `${index * 80}ms`, animationFillMode: "backwards" }}>
                    <div className="flex items-start justify-between mb-3"><div className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center shadow-sm`}><Icon className={`w-5 h-5 ${stat.iconColor}`} /></div></div>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p><p className="text-xs text-slate-500 mt-1">{stat.label}</p>
                  </div>
                ); })}
              </div>

              {/* Response Trend */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-8 shadow-sm animate-slide-up" style={{ animationDelay: "350ms", animationFillMode: "backwards" }}>
                <div className="flex items-center justify-between mb-6"><div><h3 className="text-base font-bold text-slate-800">Response Trend</h3><p className="text-xs text-slate-400 mt-0.5">Last 30 days</p></div><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-indigo-500" /><span className="text-xs text-slate-500">Responses</span></div></div>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={formattedTrend}>
                    <defs><linearGradient id="colorResponses" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} interval={Math.floor(formattedTrend.length / 7)} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorResponses)" dot={false} activeDot={{ r: 5, stroke: "#6366f1", strokeWidth: 2, fill: "#fff" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Day of Week */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-8 shadow-sm animate-slide-up" style={{ animationDelay: "450ms", animationFillMode: "backwards" }}>
                <div className="mb-6"><h3 className="text-base font-bold text-slate-800">Responses by Day of Week</h3><p className="text-xs text-slate-400 mt-0.5">When your audience submits</p></div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.responsesByDayOfWeek} barCategoryGap="25%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<BarTooltip />} cursor={{ fill: "#f1f5f9", radius: 8 }} />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>{data.responsesByDayOfWeek.map((_, i) => (<Cell key={`cell-${i}`} fill={CHART_COLORS[i % CHART_COLORS.length]} />))}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Question Breakdowns */}
              {chartQuestions.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-800 mb-5">Question Breakdowns</h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {chartQuestions.map((question, qIndex) => {
                      const Icon = QUESTION_TYPE_ICONS[question.type] || BarChart3;
                      const isRating = question.type === "RATING";
                      return (
                        <div key={question.id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm animate-slide-up" style={{ animationDelay: `${600 + qIndex * 100}ms`, animationFillMode: "backwards" }}>
                          <div className="flex items-start gap-3 mb-5">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0"><Icon className="w-4 h-4 text-indigo-500" /></div>
                            <div className="min-w-0"><h4 className="text-sm font-semibold text-slate-800 truncate">{question.label}</h4><p className="text-[11px] text-slate-400 mt-0.5">{question.totalAnswered} responses · {question.type.replace(/_/g, " ")}</p></div>
                          </div>
                          {isRating ? (
                            <div className="space-y-2.5">{question.data.map((item) => { const maxCount = Math.max(...question.data.map(d => d.count), 1); const pct = Math.round((item.count / maxCount) * 100); return (<div key={item.value} className="flex items-center gap-3"><span className="text-xs font-semibold text-slate-500 w-8 text-right flex items-center justify-end gap-0.5">{item.value} <Star className="w-3 h-3 text-amber-400 fill-amber-400" /></span><div className="flex-1 h-7 bg-slate-50 rounded-lg overflow-hidden"><div className="h-full rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-700 ease-out" style={{ width: `${pct}%` }} /></div><span className="text-xs font-bold text-slate-600 w-8">{item.count}</span></div>); })}</div>
                          ) : (
                            <ResponsiveContainer width="100%" height={Math.max(question.data.length * 40, 120)}>
                              <BarChart data={question.data} layout="vertical" barCategoryGap="20%">
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                                <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} allowDecimals={false} />
                                <YAxis type="category" dataKey="value" tick={{ fontSize: 12, fill: "#475569" }} tickLine={false} axisLine={false} width={120} />
                                <Tooltip content={<BarTooltip />} cursor={{ fill: "#f8fafc", radius: 4 }} />
                                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={24}>{question.data.map((_, i) => (<Cell key={`cell-${i}`} fill={CHART_COLORS[i % CHART_COLORS.length]} />))}</Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Text Responses */}
              {textQuestions.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-slate-800 mb-5">Text Responses</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {textQuestions.map((question) => {
                      const Icon = QUESTION_TYPE_ICONS[question.type] || MessageSquare;
                      return (
                        <div key={question.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                          <div className="flex items-center gap-3 mb-3"><div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center"><Icon className="w-4 h-4 text-purple-500" /></div><h4 className="text-sm font-semibold text-slate-800 truncate flex-1">{question.label}</h4></div>
                          <div className="flex items-baseline gap-2"><span className="text-3xl font-bold text-slate-800">{question.totalAnswered}</span><span className="text-xs text-slate-400">{question.totalAnswered === 1 ? "response" : "responses"} collected</span></div>
                          <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-purple-400 to-indigo-500 transition-all duration-700" style={{ width: `${data.totalResponses > 0 ? (question.totalAnswered / data.totalResponses) * 100 : 0}%` }} /></div>
                          <p className="text-[11px] text-slate-400 mt-1.5">{data.totalResponses > 0 ? Math.round((question.totalAnswered / data.totalResponses) * 100) : 0}% answer rate</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

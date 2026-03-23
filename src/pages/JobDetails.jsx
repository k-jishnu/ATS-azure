import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, MapPin, Briefcase, Calendar, Users, CheckCircle, Clock, Copy, Building2, BarChart2, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const JobDetails = () => {
    const { jobId } = useParams();
    const { jobs, applications, candidates, updateJobStatus, analyzeWithAI, openChatWithContext } = useApp();
    const [copied, setCopied] = useState(false);

    const job = jobs.find(j => j.id === jobId);
    const jobApplications = applications.filter(app => app.jobId === jobId);

    if (!job) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center text-gray-400">
                <div className="bg-gray-100 p-6 rounded-full mb-6">
                    <Briefcase size={32} className="text-gray-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Job not found</h2>
                <Link to="/jobs" className="text-blue-600 font-bold hover:text-blue-700 hover:underline">Return to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto py-6 animate-fade-in">
            <Link
                to="/jobs"
                className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-8 transition-colors text-sm font-bold tracking-wide uppercase"
            >
                <ArrowLeft size={16} />
                Back to Dashboard
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Job Info & Applicants */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Hero Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-10 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                <Building2 size={240} />
                            </div>

                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/20 text-white text-xs font-bold border border-white/20 uppercase tracking-widest shadow-sm backdrop-blur-sm">
                                        {job.department}
                                    </div>
                                    <button
                                        onClick={() => updateJobStatus(job.id, job.status === 'Open' ? 'Closed' : 'Open')}
                                        className={clsx(
                                            "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm border transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 group/status",
                                            job.status === 'Open' ? 'bg-green-400/20 text-green-50 border-green-400/30 hover:bg-green-400/30' : 'bg-red-500/20 text-red-50 border-red-500/30 hover:bg-red-500/30'
                                        )}>
                                        {job.status}
                                        <span className="opacity-0 group-hover/status:opacity-100 transition-opacity text-[10px] normal-case tracking-normal ml-1">
                                            (Click to Toggle)
                                        </span>
                                    </button>
                                </div>

                                <h1 className="text-4xl font-extrabold mb-8 tracking-tight text-white">{job.title}</h1>

                                <div className="flex flex-wrap gap-6 text-blue-50 text-sm font-bold">
                                    <div className="flex items-center gap-2.5 bg-white/10 px-4 py-2 rounded-lg border border-white/10 backdrop-blur-sm">
                                        <Briefcase size={16} className="text-white" />
                                        {job.type}
                                    </div>
                                    <div className="flex items-center gap-2.5 bg-white/10 px-4 py-2 rounded-lg border border-white/10 backdrop-blur-sm">
                                        <MapPin size={16} className="text-white" />
                                        {job.location}
                                    </div>
                                    <div className="flex items-center gap-2.5 bg-white/10 px-4 py-2 rounded-lg border border-white/10 backdrop-blur-sm">
                                        <Clock size={16} className="text-white" />
                                        {job.experience} Yrs Exp.
                                    </div>
                                    <div className="flex items-center gap-2.5 bg-white/10 px-4 py-2 rounded-lg border border-white/10 backdrop-blur-sm">
                                        <Calendar size={16} className="text-white" />
                                        Posted {new Date(job.postedDate).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-10 border-t border-gray-50">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 uppercase tracking-wide opacity-80">Job Description</h3>
                            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed mb-10 text-[15px] font-medium">
                                {job.description}
                            </p>

                            <h3 className="text-lg font-bold text-gray-900 mb-4 uppercase tracking-wide opacity-80">Required Skills</h3>
                            <div className="flex flex-wrap gap-2">
                                {job.skills.split(',').map((skill, i) => (
                                    <span key={i} className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-bold border border-blue-100 shadow-sm">
                                        {skill.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Applicants Table */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                                <Users size={22} className="text-blue-600" />
                                Recent Applicants
                            </h2>
                            <span className="bg-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-600 border border-gray-200">
                                {jobApplications.length} Total
                            </span>
                        </div>

                        {jobApplications.length === 0 ? (
                            <div className="py-16 text-center">
                                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                                    <Users size={28} className="text-gray-400" />
                                </div>
                                <p className="text-gray-500 font-bold text-lg">No applications received yet.</p>
                                <p className="text-gray-400 text-sm mt-1 font-medium">Share the job link to get started!</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50/50 text-gray-500 font-bold border-b border-gray-100 uppercase text-xs tracking-wider">
                                        <tr>
                                            <th className="p-5 pl-8">Candidate</th>
                                            <th className="p-5">AI Score</th>
                                            <th className="p-5">Status</th>
                                            <th className="p-5 text-right pr-8">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {jobApplications.map(app => {
                                            const candidate = candidates.find(c => c.id === app.candidateId);
                                            return (
                                                <tr key={app.id} className="hover:bg-blue-50/30 transition-colors group">
                                                    <td className="p-5 pl-8">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-sm font-bold text-gray-600 border border-gray-200">
                                                                {candidate?.name?.charAt(0) || 'U'}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-gray-900 text-base flex items-center gap-2">
                                                                    {candidate?.name || 'Unknown'}
                                                                    {app.aiAnalysis && (
                                                                        <span className="bg-purple-100 text-purple-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest border border-purple-200 flex items-center gap-1">
                                                                            <Sparkles size={10} /> AI Analyzed
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-gray-500 mt-1">{candidate?.email}</div>
                                                            </div>
                                                        </div>
                                                        {app.aiAnalysis && (
                                                            <div className="mt-3 bg-purple-50/50 p-3 rounded-lg border border-purple-100">
                                                                <p className="text-xs text-purple-900 leading-relaxed font-medium">
                                                                    <span className="font-bold">AI Insight:</span> {app.aiAnalysis.reasoning}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="p-5 align-top pt-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-24 bg-gray-100 rounded-full h-2 overflow-hidden shadow-inner">
                                                                <div
                                                                    className={clsx("h-full rounded-full transition-all shadow-sm", app.score >= 70 ? "bg-green-500" : app.score >= 40 ? "bg-yellow-500" : "bg-red-500")}
                                                                    style={{ width: `${app.score}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className={clsx("text-xs font-bold", app.score >= 70 ? "text-green-600" : "text-gray-500")}>
                                                                {app.score}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="p-5 align-top pt-6">
                                                        <span className={clsx(
                                                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                                                            app.status === 'Shortlisted' ? 'bg-green-50 text-green-700 border-green-200' :
                                                                app.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                                                    'bg-gray-100 text-gray-600 border-gray-200'
                                                        )}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-5 text-right pr-8 align-top pt-6 space-y-2">
                                                        <Link to={`/candidates/${app.id}`} className="block text-blue-600 font-bold text-xs hover:text-blue-800 transition-colors uppercase tracking-wider hover:underline">
                                                            View Profile
                                                        </Link>

                                                        {/* AI Button */}
                                                        <button
                                                            onClick={async () => {
                                                                const btn = document.getElementById(`ai-btn-${app.id}`);
                                                                if (btn) {
                                                                    btn.innerText = "Analyzing...";
                                                                    btn.disabled = true;
                                                                }
                                                                try {
                                                                    const result = await analyzeWithAI(job.id, candidate.id);
                                                                    const summary = `I've analyzed **${candidate.name}** for the **${job.title}** position.\n\n` +
                                                                        `**Score:** ${result.score}%\n` +
                                                                        `**Reasoning:** ${result.reasoning}\n\n` +
                                                                        `**Key Strengths:** ${result.key_strengths?.join(', ') || 'N/A'}\n` +
                                                                        `**Missing Skills:** ${result.missing_skills?.join(', ') || 'N/A'}\n\n` +
                                                                        `How would you like to proceed with this candidate?`;

                                                                    // Open Chat with this summary
                                                                    openChatWithContext(summary);
                                                                } catch (e) {
                                                                    console.error(e);
                                                                    alert(`AI Error: ${e.message}`);
                                                                } finally {
                                                                    if (btn) {
                                                                        btn.innerText = "Re-Analyze AI";
                                                                        btn.disabled = false;
                                                                    }
                                                                }
                                                            }}
                                                            id={`ai-btn-${app.id}`}
                                                            className="inline-flex items-center gap-1.5 text-purple-600 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors border border-purple-200 shadow-sm"
                                                        >
                                                            <Sparkles size={12} />
                                                            {app.aiAnalysis ? "Re-Analyze Analysis" : "Analyze with AI"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Sidebar Stats & Share */}
                <div className="space-y-6">
                    {/* Pipeline Health */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <BarChart2 size={20} className="text-blue-600" />
                            Pipeline Stats
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <span className="text-gray-500 text-sm font-bold">Total Applicants</span>
                                <span className="font-bold text-gray-900">{jobApplications.length}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 border border-green-100 bg-green-50 rounded-xl">
                                <span className="text-green-700 text-sm font-bold">Shortlisted</span>
                                <span className="font-bold text-green-700">
                                    {jobApplications.filter(a => a.status === 'Shortlisted').length}
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-4 border border-red-100 bg-red-50 rounded-xl">
                                <span className="text-red-700 text-sm font-bold">Rejected</span>
                                <span className="font-bold text-red-700">
                                    {jobApplications.filter(a => a.status === 'Rejected').length}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Share Card - Light Theme */}
                    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 relative overflow-hidden group">

                        <h3 className="font-bold text-xl mb-2 text-gray-900">Share this Job</h3>
                        <p className="text-gray-500 text-sm mb-6 leading-relaxed font-medium">
                            Boost your reach by sharing this public link with potential candidates.
                        </p>

                        <div className="relative mb-6 group/input">
                            <div className="bg-gray-50 p-4 rounded-xl text-xs font-mono text-gray-600 border border-gray-200 truncate pr-10 group-hover/input:border-blue-400 group-hover/input:bg-white transition-colors">
                                {window.location.origin}/apply/{job.id}
                            </div>
                            <Copy size={16} className="absolute right-4 top-4 text-gray-400" />
                        </div>

                        <motion.button
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/apply/${job.id}`);
                                setCopied(true);
                                setTimeout(() => setCopied(false), 2000);
                            }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                        >
                            <AnimatePresence mode='wait'>
                                {copied ? (
                                    <motion.span
                                        key="copied"
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                        className="flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle size={18} /> Link Copied
                                    </motion.span>
                                ) : (
                                    <motion.span
                                        key="copy"
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -20, opacity: 0 }}
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                        className="flex items-center justify-center gap-2"
                                    >
                                        Copy Sharing Link
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetails;

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Filter, ArrowRight, Download, SlidersHorizontal, ChevronDown, User, Mail, Star, Briefcase, Trash2, AlertTriangle, X } from 'lucide-react';
import { getStatusColor } from '../utils/scoringEngine';
import { Link, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const Candidates = () => {
    const { candidates, applications, jobs, deleteCandidate } = useApp();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [minScore, setMinScore] = useState(0);

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [candidateToDelete, setCandidateToDelete] = useState(null);

    const filteredCandidates = candidates.filter(candidate => {
        const app = applications.find(a => a.candidateId === candidate.id);
        const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            candidate.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'All' || app?.status === filterStatus;
        const matchesScore = (app?.score || 0) >= minScore;

        return matchesSearch && matchesStatus && matchesScore;
    });

    const stats = {
        total: candidates.length,
        shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
        avgScore: Math.round(applications.reduce((acc, curr) => acc + curr.score, 0) / (applications.length || 1))
    };

    const confirmDelete = (e, candidate) => {
        e.stopPropagation(); // Prevent row click
        setCandidateToDelete(candidate);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = () => {
        if (candidateToDelete) {
            deleteCandidate(candidateToDelete.id);
            setIsDeleteModalOpen(false);
            setCandidateToDelete(null);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isDeleteModalOpen && e.key === 'Enter') {
                handleDelete();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isDeleteModalOpen, candidateToDelete]);

    return (
        <>
            <div className="space-y-6 animate-fade-in relative">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Candidates</h1>
                    <p className="text-gray-500 mt-2 text-lg">Screen and manage your talent pool.</p>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm font-bold uppercase">Total Candidates</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
                        </div>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><User size={24} /></div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm font-bold uppercase">Shortlisted</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">{stats.shortlisted}</p>
                        </div>
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl"><Star size={24} /></div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm font-bold uppercase">Avg. AI Score</p>
                            <p className="text-3xl font-bold text-gray-900 mt-1">{stats.avgScore}%</p>
                        </div>
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Briefcase size={24} /></div>
                    </div>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                    {/* Advanced Filter Bar */}
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col xl:flex-row gap-6 items-center justify-between">
                        <div className="relative w-full xl:w-96 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium text-gray-900 placeholder-gray-400"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
                            <div className="flex items-center gap-3 bg-white px-4 py-3 border border-gray-200 rounded-xl shadow-sm w-full md:w-auto">
                                <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">Min Score:</span>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={minScore}
                                    onChange={(e) => setMinScore(Number(e.target.value))}
                                    className="w-32 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                                <span className="text-sm font-bold text-blue-600 min-w-[30px]">{minScore}%</span>
                            </div>

                            <div className="relative group w-full md:w-auto">
                                <select
                                    className="w-full md:w-48 appearance-none bg-white border border-gray-200 px-4 py-3 pr-10 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-medium cursor-pointer text-gray-700"
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                >
                                    <option value="All">All Statuses</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Shortlisted">Shortlisted</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                            </div>
                        </div>
                    </div>

                    {/* Candidates Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50 border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-500">
                                    <th className="p-6 pl-8">Candidate Name</th>
                                    <th className="p-6">Applied For</th>
                                    <th className="p-6">Experience</th>
                                    <th className="p-6">AI Score</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right pr-8">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredCandidates.length > 0 ? (
                                    filteredCandidates.map(candidate => {
                                        const app = applications.find(a => a.candidateId === candidate.id);
                                        const job = jobs.find(j => j.id === app?.jobId);
                                        const scoreClass = app?.score >= 70 ? 'bg-green-500' : app?.score >= 40 ? 'bg-yellow-500' : 'bg-red-500';
                                        const scoreText = app?.score >= 70 ? 'text-green-600' : app?.score >= 40 ? 'text-yellow-600' : 'text-red-600';

                                        return (
                                            <tr
                                                key={candidate.id}
                                                onClick={() => app && navigate(`/candidates/${app.id}`)}
                                                className="hover:bg-blue-50/30 transition-colors group cursor-pointer"
                                            >
                                                <td className="p-6 pl-8">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-600 font-bold border border-gray-200 shadow-sm">
                                                            {candidate.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{candidate.name}</div>
                                                            <div className="text-xs text-gray-500 mt-0.5">{candidate.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-6 text-sm font-medium text-gray-700">
                                                    {job?.title || <span className="text-gray-400 italic">Position Closed</span>}
                                                </td>
                                                <td className="p-6 text-sm font-medium text-gray-700">
                                                    {candidate.experience} Years
                                                </td>
                                                <td className="p-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${scoreClass}`}
                                                                style={{ width: `${app?.score}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className={`text-xs font-bold ${scoreText}`}>{app?.score}%</span>
                                                    </div>
                                                </td>
                                                <td className="p-6">
                                                    <span className={clsx(
                                                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
                                                        app?.status === 'Shortlisted' ? 'bg-green-50 text-green-700 border-green-200' :
                                                            app?.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                                                'bg-gray-100 text-gray-600 border-gray-200'
                                                    )}>
                                                        {app?.status}
                                                    </span>
                                                </td>
                                                <td className="p-6 text-right pr-8">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link
                                                            to={`/candidates/${app?.id}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-blue-600 hover:border-blue-200 hover:shadow-md hover:shadow-blue-600/10 transition-all"
                                                            title="View Profile"
                                                        >
                                                            <ArrowRight size={16} />
                                                        </Link>
                                                        <button
                                                            onClick={(e) => confirmDelete(e, candidate)}
                                                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all"
                                                            title="Delete Candidate"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="p-16 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-400">
                                                <div className="bg-gray-50 p-6 rounded-full mb-4">
                                                    <Search size={32} className="opacity-50" />
                                                </div>
                                                <p className="font-bold text-gray-900 text-lg">No candidates found</p>
                                                <p className="text-sm mt-1 max-w-xs mx-auto">Try adjusting your filters or search terms.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer / Pagination (Mock) */}
                    <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-end">
                        <button className="text-xs font-bold text-blue-600 hover:underline uppercase tracking-wider flex items-center gap-1">
                            Export List <Download size={14} />
                        </button>
                    </div>
                </div>

            </div>
            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {isDeleteModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
                        ></motion.div>

                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative z-10 border border-gray-100"
                        >
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="flex flex-col items-center text-center">
                                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4 border border-red-100">
                                    <AlertTriangle size={32} />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Candidate?</h2>
                                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                                    Are you sure you want to delete <span className="font-bold text-gray-900">{candidateToDelete?.name}</span>?
                                    This will remove their profile and application data permanently. This action cannot be undone.
                                </p>

                                <div className="flex items-center gap-3 w-full">
                                    <button
                                        onClick={() => setIsDeleteModalOpen(false)}
                                        className="flex-1 py-3 text-gray-600 font-bold bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        className="flex-1 py-3 text-white font-bold bg-red-600 hover:bg-red-700 rounded-xl shadow-lg shadow-red-600/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Trash2 size={18} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Candidates;

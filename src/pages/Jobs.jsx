import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Plus, Search, MapPin, Briefcase, Users, MoreHorizontal, ArrowRight, Building, Trash2, AlertTriangle, X } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const Jobs = () => {
    const { jobs, applications, deleteJob } = useApp();
    const navigate = useNavigate();

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [jobToDelete, setJobToDelete] = useState(null);

    const confirmDelete = (e, job) => {
        e.stopPropagation();
        setJobToDelete(job);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = () => {
        if (jobToDelete) {
            deleteJob(jobToDelete.id);
            setIsDeleteModalOpen(false);
            setJobToDelete(null);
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
    }, [isDeleteModalOpen, jobToDelete]);


    return (
        <>
            <div className="space-y-6 animate-fade-in relative">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Jobs</h1>
                        <p className="text-gray-500 mt-2 text-lg">Manage openings and track candidates.</p>
                    </div>

                </div>

                {/* Content Area */}
                {jobs.length === 0 ? (
                    <div className="bg-white rounded-2xl p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center">
                        <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mb-6">
                            <Building size={32} className="text-blue-500" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No jobs posted yet</h3>
                        <p className="text-gray-500 mb-8 max-w-md">
                            Your job board is empty. Start by creating your first job opening to attract top talent.
                        </p>
                        <Link
                            to="/jobs/new"
                            className="inline-flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 hover:underline"
                        >
                            Create your first job <ArrowRight size={16} />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Add New Card (Always visible at start) */}
                        <Link
                            to="/jobs/new"
                            className="group flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all min-h-[250px]"
                        >
                            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-gray-400 group-hover:text-blue-500 shadow-sm border border-gray-100">
                                <Plus size={32} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">Post New Job</h3>
                            <p className="text-sm text-gray-500 text-center font-medium">Create a new opening</p>
                        </Link>

                        {jobs.map((job) => (
                            <div
                                key={job.id}
                                onClick={() => navigate(`/jobs/${job.id}`)}
                                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group relative"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                                        <Briefcase size={24} className="text-blue-600" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={clsx(
                                            "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                                            job.status === 'Open' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                                        )}>
                                            {job.status}
                                        </span>
                                        {/* Delete Button */}
                                        <button
                                            onClick={(e) => confirmDelete(e, job)}
                                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete Job"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
                                    {job.title}
                                </h3>
                                <p className="text-sm text-gray-500 font-medium mb-6">
                                    {job.department} • {job.type}
                                </p>

                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                                        <MapPin size={16} className="text-gray-400" />
                                        {job.location}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                                        <Users size={16} className="text-gray-400" />
                                        <span className="font-bold text-gray-900">{job.applicantsCount || 0}</span> Applicants
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-50 flex items-center justify-between mt-auto">
                                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                                        {new Date(job.postedDate).toLocaleDateString()}
                                    </span>
                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                        <ArrowRight size={16} />
                                    </div>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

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
                                <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Job Opening?</h2>
                                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                                    Are you sure you want to delete <span className="font-bold text-gray-900">{jobToDelete?.title}</span>?
                                    This will remove the job posting and all associated applications. This action cannot be undone.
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
                                        Delete Job
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )
                }
            </AnimatePresence>
        </>
    );
};

export default Jobs;

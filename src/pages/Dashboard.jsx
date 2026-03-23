import React from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Users, Briefcase, UserCheck, UserX, Clock, ArrowRight, Plus, Activity, TrendingUp } from 'lucide-react';
import { clsx } from 'clsx';
import { getStatusColor } from '../utils/scoringEngine';

const StatCard = ({ title, value, icon: Icon, color, bg }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between hover:shadow-md transition-shadow duration-300">
        <div>
            <h3 className="text-gray-500 text-sm font-semibold tracking-wide uppercase">{title}</h3>
            <p className="text-4xl font-extrabold text-gray-900 mt-3">{value}</p>
        </div>
        <div className={clsx("p-4 rounded-xl shadow-inner", bg, color)}>
            <Icon size={28} />
        </div>
    </div>
);

const ProgressBar = ({ label, value, total, colorClass, bgClass }) => {
    const percentage = total ? Math.round((value / total) * 100) : 0;
    return (
        <div>
            <div className="flex justify-between text-sm mb-2 font-medium">
                <span className="text-gray-600">{label}</span>
                <span className="text-gray-900">{percentage}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                <div
                    className={clsx("h-2.5 rounded-full transition-all duration-500 ease-out", colorClass)}
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
}

const Dashboard = () => {
    const { user } = useAuth();
    const { jobs, applications, candidates } = useApp();

    const stats = {
        totalJobs: jobs.length,
        totalApplications: applications.length,
        shortlisted: applications.filter(app => app.status === 'Shortlisted').length,
        rejected: applications.filter(app => app.status === 'Rejected').length,
        pending: applications.filter(app => app.status === 'Pending').length,
    };

    const recentapps = [...applications]
        .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
        .slice(0, 5);

    return (
        <div className="p-2 space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-2">
                        Welcome back, {user?.fullName?.split(' ')[0] || 'JH'} <span className="animate-wave text-2xl">👋</span>
                    </h1>
                    <p className="text-gray-500 mt-2 text-lg">Here's your hiring pipeline overview for today.</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/jobs/new" className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95">
                        <Plus size={18} /> Post Job
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Jobs"
                    value={stats.totalJobs}
                    icon={Briefcase}
                    color="text-blue-600"
                    bg="bg-blue-50"
                />
                <StatCard
                    title="Applications"
                    value={stats.totalApplications}
                    icon={Users}
                    color="text-indigo-600"
                    bg="bg-indigo-50"
                />
                <StatCard
                    title="Shortlisted"
                    value={stats.shortlisted}
                    icon={UserCheck}
                    color="text-green-600"
                    bg="bg-green-50"
                />
                <StatCard
                    title="Rejected"
                    value={stats.rejected}
                    icon={UserX}
                    color="text-red-600"
                    bg="bg-red-50"
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Recent Applications Table */}
                <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <Activity size={20} className="text-blue-500" /> Recent Applications
                        </h2>
                        <Link to="/candidates" className="text-blue-600 text-sm font-bold hover:text-blue-700 hover:underline flex items-center gap-1 transition-colors">
                            View All <ArrowRight size={16} strokeWidth={3} />
                        </Link>
                    </div>

                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400 font-semibold bg-gray-50/50">
                                    <th className="p-5 pl-8">Candidate</th>
                                    <th className="p-5">Job Role</th>
                                    <th className="p-5">ATS Score</th>
                                    <th className="p-5">Status</th>
                                    <th className="p-5 text-right pr-8">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {recentapps.length > 0 ? (
                                    recentapps.map(app => {
                                        const candidate = candidates.find(c => c.id === app.candidateId);
                                        const job = jobs.find(j => j.id === app.jobId);
                                        const scoreColor = app.score >= 70 ? 'text-green-600 bg-green-50' : app.score >= 40 ? 'text-yellow-600 bg-yellow-50' : 'text-red-600 bg-red-50';

                                        return (
                                            <tr key={app.id} className="hover:bg-blue-50/30 transition-colors group">
                                                <td className="p-5 pl-8">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-gray-900 text-base">{candidate?.name || 'Unknown Candidate'}</span>
                                                        <span className="text-xs text-gray-400 mt-1">{new Date(app.appliedDate).toLocaleDateString()}</span>
                                                    </div>
                                                </td>
                                                <td className="p-5">
                                                    <span className="text-gray-700 font-medium">{job?.title}</span>
                                                </td>
                                                <td className="p-5">
                                                    <span className={clsx("px-3 py-1 rounded-full text-sm font-bold", scoreColor)}>
                                                        {app.score}%
                                                    </span>
                                                </td>
                                                <td className="p-5">
                                                    <span className={clsx("px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide", getStatusColor(app.status))}>
                                                        {app.status}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-right pr-8">
                                                    <Link to={`/candidates/${candidate?.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-blue-100 hover:text-blue-600 transition-colors">
                                                        <ArrowRight size={16} />
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="p-12 text-center text-gray-400">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="p-4 bg-gray-50 rounded-full">
                                                    <Clock size={32} className="opacity-50" />
                                                </div>
                                                <p className="text-sm font-medium">No applications received yet.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Column: Actions & Health */}
                <div className="space-y-6">
                    {/* Quick Actions Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <TrendingUp size={20} className="text-blue-500" /> Pipeline Health
                        </h2>

                        <div className="space-y-6">
                            <ProgressBar
                                label="Shortlist Rate"
                                value={stats.shortlisted}
                                total={stats.totalApplications}
                                colorClass="bg-green-500"
                            />
                            <ProgressBar
                                label="Pending Rate"
                                value={stats.pending}
                                total={stats.totalApplications}
                                colorClass="bg-yellow-500"
                            />
                            <ProgressBar
                                label="Rejection Rate"
                                value={stats.rejected}
                                total={stats.totalApplications}
                                colorClass="bg-red-500"
                            />
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Quick Actions</h3>
                            <div className="grid grid-cols-1 gap-3">
                                <Link to="/jobs/new" className="block w-full text-center py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 active:scale-95">
                                    Post New Job
                                </Link>
                                <Link to="/candidates" className="block w-full text-center py-3 bg-white text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors border border-gray-200">
                                    Browse Candidates
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

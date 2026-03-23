import React, { useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Mail, Phone, Briefcase, MapPin, Download, CheckCircle, XCircle, Clock } from 'lucide-react';
import { clsx } from 'clsx';
import { getStatusColor } from '../utils/scoringEngine';

const CandidateProfile = () => {
    const { applicationId } = useParams(); // Note: We linked to this using application ID
    const navigate = useNavigate();
    const { applications, candidates, jobs, updateApplicationStatus } = useApp();

    const appData = useMemo(() => {
        console.log("DEBUG: CandidateProfile Params:", applicationId);
        console.log("DEBUG: Applications Available:", applications.length);
        console.log("DEBUG: Application IDs:", applications.map(a => a.id));

        const app = applications.find(a => a.id === applicationId);
        if (!app) {
            console.error("DEBUG: App lookup failed for ID:", applicationId);
            return null;
        }
        const candidate = candidates.find(c => c.id === app.candidateId);
        const job = jobs.find(j => j.id === app.jobId);
        return { app, candidate, job };
    }, [applicationId, applications, candidates, jobs]);

    if (!appData) {
        return <div className="p-8 text-center text-red-600">Application not found</div>;
    }

    const { app, candidate, job } = appData;

    const handleStatusUpdate = (status) => {
        updateApplicationStatus(app.id, status);
    };

    // Skill Matching Analysis
    const skillAnalysis = useMemo(() => {
        if (!job?.skills || !candidate?.skills) return { matched: [], missing: [] };

        const jobSkills = job.skills.toLowerCase().split(',').map(s => s.trim());
        const candSkills = candidate.skills.toLowerCase().split(',').map(s => s.trim());

        const matched = jobSkills.filter(js => candSkills.some(cs => cs.includes(js) || js.includes(cs)));
        const missing = jobSkills.filter(js => !candSkills.some(cs => cs.includes(js) || js.includes(cs)));

        return { matched, missing };
    }, [job, candidate]);

    return (
        <div className="max-w-5xl mx-auto">
            <Link
                to="/candidates"
                className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors"
            >
                <ArrowLeft size={18} />
                Back to Screening
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Profile Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6 border-b border-gray-100 items-start">
                            <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-bold flex-shrink-0">
                                {candidate.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900">{candidate.name}</h1>
                                        <p className="text-gray-500 mt-1">Applied for <Link to={`/jobs/${job.id}`} className="text-blue-600 hover:underline">{job.title}</Link></p>
                                    </div>
                                    <div className={clsx("px-3 py-1 rounded-full text-sm font-medium", getStatusColor(app.status))}>
                                        {app.status}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Mail size={16} />
                                        <a href={`mailto:${candidate.email}`} className="hover:text-blue-600">{candidate.email}</a>
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Phone size={16} />
                                        {candidate.phone}
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Briefcase size={16} />
                                        {candidate.experience} Years Experience
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Clock size={16} />
                                        Applied on {new Date(app.appliedDate).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 md:p-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-900">Resume Preview</h3>
                                <button className="text-blue-600 text-sm font-medium flex items-center gap-1 hover:underline">
                                    <Download size={16} /> Download PDF
                                </button>
                            </div>
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
                                <div className="w-16 h-16 bg-white rounded-lg shadow-sm mx-auto mb-4 flex items-center justify-center border border-gray-100">
                                    <span className="text-red-500 font-bold text-xs uppercase">PDF</span>
                                </div>
                                <p className="text-gray-900 font-medium">{candidate.resumeName || 'resume.pdf'}</p>
                                <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
                                    This is a simulated viewer. In a real app, the PDF would be rendered here or downloaded.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">ATS Analysis</h3>

                        <div className="mb-8">
                            <div className="flex justify-between items-end mb-2">
                                <span className="font-medium text-gray-700">Overall Match Score</span>
                                <span className={clsx("text-2xl font-bold", app.score >= 70 ? "text-green-600" : app.score >= 40 ? "text-yellow-600" : "text-red-600")}>
                                    {app.score}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-3">
                                <div
                                    className={clsx("h-3 rounded-full transition-all duration-500", app.score >= 70 ? "bg-green-500" : app.score >= 40 ? "bg-yellow-500" : "bg-red-500")}
                                    style={{ width: `${app.score}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                                    <CheckCircle size={16} className="text-green-500" />
                                    Matched Skills
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {skillAnalysis.matched.length > 0 ? (
                                        skillAnalysis.matched.map(skill => (
                                            <span key={skill} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm border border-green-100 capitalize">
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-500 text-sm italic">No exact skill matches found.</span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                                    <XCircle size={16} className="text-red-500" />
                                    Missing Skills
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {skillAnalysis.missing.length > 0 ? (
                                        skillAnalysis.missing.map(skill => (
                                            <span key={skill} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-sm border border-red-100 capitalize">
                                                {skill}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-500 text-sm italic">Candidate has all required skills!</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions Column */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Actions</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => handleStatusUpdate('Shortlisted')}
                                disabled={app.status === 'Shortlisted'}
                                className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Shortlist Candidate
                            </button>
                            <button
                                onClick={() => handleStatusUpdate('Rejected')}
                                disabled={app.status === 'Rejected'}
                                className="w-full py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Reject Application
                            </button>
                            <button
                                onClick={() => handleStatusUpdate('Pending')}
                                disabled={app.status === 'Pending'}
                                className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Reset to Pending
                            </button>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                        <h3 className="font-bold text-blue-900 mb-2">AI Insight</h3>
                        <p className="text-blue-800 text-sm">
                            This candidate has a <strong>{app.score}% match</strong> score. They have strong experience in {candidate.skills.split(',')[0] || 'their field'}, but might lack specific exposure to {skillAnalysis.missing[0] || 'some requirements'}.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandidateProfile;

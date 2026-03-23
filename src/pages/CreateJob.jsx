import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Plus, Briefcase, MapPin, Layers, FileText, CheckCircle } from 'lucide-react';

const CreateJob = () => {
    const navigate = useNavigate();
    const { addJob } = useApp();
    const [formData, setFormData] = useState({
        title: '',
        department: '',
        location: '',
        type: 'Full-time',
        experience: '2',
        skills: '',
        description: '',
        status: 'Open',
        postedDate: new Date().toISOString()
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const newJob = {
            ...formData,
            id: Date.now().toString(),
            applicantsCount: 0
        };
        addJob(newJob);
        navigate('/jobs');
    };

    return (
        <div className="max-w-4xl mx-auto py-6 animate-fade-in">
            <button
                onClick={() => navigate('/jobs')}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors text-sm font-bold tracking-wide uppercase"
            >
                <ArrowLeft size={16} />
                Back to Dashboard
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gray-50/50 p-8 border-b border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                            <Plus size={20} strokeWidth={3} />
                        </div>
                        <span className="text-blue-600 font-bold tracking-wider text-xs uppercase bg-blue-50 px-3 py-1 rounded-full border border-blue-100">New Opening</span>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-2">Post a New Job</h1>
                    <p className="text-gray-500 max-w-lg text-lg">
                        Create a compelling job post to attract the best talent for your team.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {/* Section 1: Core Details */}
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3 pb-3 border-b border-gray-100">
                            <Layers size={20} className="text-blue-500" />
                            Core Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Job Title</label>
                                <input
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Senior Product Designer"
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium"
                                />
                            </div>
                            <div className="group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Department</label>
                                <input
                                    name="department"
                                    required
                                    value={formData.department}
                                    onChange={handleChange}
                                    placeholder="e.g. Design & Creative"
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Logistics */}
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3 pb-3 border-b border-gray-100">
                            <MapPin size={20} className="text-blue-500" />
                            Logistics & Requirements
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-1 group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Location</label>
                                <input
                                    name="location"
                                    required
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="e.g. Remote"
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium"
                                />
                            </div>
                            <div className="md:col-span-1 group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Job Type</label>
                                <div className="relative">
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium appearance-none cursor-pointer"
                                    >
                                        <option>Full-time</option>
                                        <option>Part-time</option>
                                        <option>Contract</option>
                                        <option>Internship</option>
                                    </select>
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>
                            <div className="md:col-span-1 group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Min. Experience (Yrs)</label>
                                <input
                                    name="experience"
                                    type="number"
                                    min="0"
                                    required
                                    value={formData.experience}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium"
                                />
                            </div>
                        </div>

                        <div className="mt-6 group">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Required Skills (Comma separated)</label>
                            <input
                                name="skills"
                                required
                                value={formData.skills}
                                onChange={handleChange}
                                placeholder="React, Node.js, Figma, TypeScript..."
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium"
                            />
                            <p className="text-xs text-gray-500 mt-2 font-medium">These skills will be used by the AI to score candidates.</p>
                        </div>
                    </div>

                    {/* Section 3: Description */}
                    <div className="group">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3 pb-3 border-b border-gray-100">
                            <FileText size={20} className="text-blue-500" />
                            Job Description
                        </h3>
                        <textarea
                            name="description"
                            required
                            rows="8"
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none font-medium leading-relaxed"
                            placeholder="Describe the role, responsibilities, and what you're looking for..."
                        />
                    </div>

                    {/* Actions */}
                    <div className="pt-8 border-t border-gray-50 flex items-center justify-end gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/jobs')}
                            className="px-6 py-3 text-gray-500 font-bold hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/40 transition-all active:scale-95 flex items-center gap-2"
                        >
                            <CheckCircle size={20} />
                            Publish Job Post
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateJob;

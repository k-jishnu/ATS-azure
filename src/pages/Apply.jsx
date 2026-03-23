import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { calculateATSScore } from '../utils/scoringEngine';
import { generateOtp, sendOtpEmail } from '../services/emailVerification';
import { Upload, CheckCircle, MapPin, Briefcase, Calendar, ChevronLeft, Building2, ShieldCheck, Home, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

const Apply = () => {
    const { jobId } = useParams();
    const { jobs, addCandidate, addApplication } = useApp();
    const [submitted, setSubmitted] = useState(false);

    // Verification States
    const [emailVerified, setEmailVerified] = useState(false);
    const [showOtpInput, setShowOtpInput] = useState(false);
    const [otp, setOtp] = useState('');
    const [generatedOtp, setGeneratedOtp] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [otpError, setOtpError] = useState('');
    const [sendError, setSendError] = useState('');
    const [resendCooldown, setResendCooldown] = useState(0); // seconds remaining
    const cooldownRef = useRef(null);

    const job = jobs.find(j => j.id === jobId);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        experience: '2', // Default requirement
        skills: '',
        resumeName: ''
    });

    useEffect(() => {
        if (job) {
            setFormData(prev => ({
                ...prev,
                skills: job.skills // Default to required skills
            }));
        }
    }, [job]);

    if (!job) {
        if (jobs.length === 0) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="h-4 w-32 bg-gray-200 rounded mb-4"></div>
                        <div className="h-2 w-24 bg-gray-200 rounded"></div>
                    </div>
                </div>
            );
        }
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Not Found</h1>
                    <p className="text-gray-500 mb-6">The job you are looking for does not exist or has been closed.</p>
                    <Link to="/" className="text-blue-600 font-bold hover:underline">Return Home</Link>
                </div>
            </div>
        );
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePhoneChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 10);
        setFormData({ ...formData, phone: value });
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFormData({ ...formData, resumeName: e.target.files[0].name });
        }
    };

    const startResendCooldown = () => {
        setResendCooldown(60);
        clearInterval(cooldownRef.current);
        cooldownRef.current = setInterval(() => {
            setResendCooldown(prev => {
                if (prev <= 1) { clearInterval(cooldownRef.current); return 0; }
                return prev - 1;
            });
        }, 1000);
    };

    const sendVerificationCode = async () => {
        if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
            setSendError('Please enter a valid email address first.');
            return;
        }
        setSendError('');
        setOtpError('');
        setIsSending(true);
        try {
            const code = generateOtp();
            await sendOtpEmail(formData.email, code, job?.title);
            setGeneratedOtp(code);
            setShowOtpInput(true);
            setOtp('');
            startResendCooldown();
        } catch (err) {
            setSendError(err.message || 'Failed to send code. Please try again.');
        } finally {
            setIsSending(false);
        }
    };

    const verifyOtp = () => {
        if (otp.trim() === generatedOtp) {
            setEmailVerified(true);
            setShowOtpInput(false);
            setOtpError('');
            clearInterval(cooldownRef.current);
        } else {
            setOtpError('Incorrect code. Please check your email and try again.');
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!emailVerified) {
            alert("Please verify your email address before submitting.");
            return;
        }

        if (!formData.resumeName) {
            alert("Please upload your resume.");
            return;
        }

        if (formData.phone.length !== 10) {
            alert("Please enter a valid 10-digit phone number.");
            return;
        }

        // 1. Create Candidate
        const candidateId = Date.now().toString();
        const newCandidate = {
            id: candidateId,
            name: formData.name,
            email: formData.email,
            phone: `+91 ${formData.phone}`,
            experience: formData.experience,
            skills: formData.skills,
            resumeName: formData.resumeName
        };
        addCandidate(newCandidate);

        // 2. Calculate Score
        const score = calculateATSScore(newCandidate, job);

        // 3. Create Application
        const newApplication = {
            id: Date.now().toString(),
            jobId: job.id,
            candidateId: candidateId,
            score: score, // Auto-calculated score
            status: 'Pending',
            appliedDate: new Date().toISOString()
        };
        addApplication(newApplication);

        setSubmitted(true);
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-lg text-center transform scale-100 border border-gray-100">
                    <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-100">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        >
                            <CheckCircle size={48} className="text-green-500" />
                        </motion.div>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">Application Received</h2>
                    <p className="text-gray-500 mb-8 leading-relaxed font-medium">
                        Thank you for applying to <br />
                        <span className="font-bold text-gray-900">{job.title}</span>.
                        We have sent a confirmation email to <span className="text-blue-600 font-bold">{formData.email}</span>.
                    </p>

                    <div className="bg-blue-50 p-5 rounded-xl mb-8 text-sm text-blue-700 text-left flex items-start gap-3 border border-blue-100">
                        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-blue-600" />
                        <p className="leading-relaxed">Your application is now being processed by our ATS. You will be notified once the screening is complete.</p>
                    </div>

                    <Link to="/" className="inline-flex items-center justify-center gap-2 w-full bg-gray-900 text-white py-3.5 rounded-xl font-bold hover:bg-gray-800 transition-colors">
                        <Home size={18} />
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans selection:bg-blue-100">
            {/* Header / Brand */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-50 backdrop-blur-md bg-white/90">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-xl text-blue-600 tracking-tight">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
                            <span className="font-bold text-sm">mr</span>
                        </div>
                        ATS
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
                <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-8 transition-colors text-sm font-bold uppercase tracking-wider">
                    <ChevronLeft size={16} className="mr-1" /> Back to Jobs
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Job Details */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform duration-700">
                                    <Building2 size={240} />
                                </div>
                                <div className="relative z-10">
                                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold mb-4 backdrop-blur-md border border-white/10 uppercase tracking-wider">
                                        {job.type}
                                    </div>
                                    <h1 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight leading-tight">
                                        {job.title}
                                    </h1>
                                    <div className="flex flex-wrap gap-6 text-blue-50 text-sm font-bold">
                                        <div className="flex items-center gap-2">
                                            <Briefcase size={18} className="text-white/80" />
                                            {job.department}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <MapPin size={18} className="text-white/80" />
                                            {job.location}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Calendar size={18} className="text-white/80" />
                                            Posted {new Date(job.postedDate).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 border-t border-gray-50">
                                <div className="prose prose-blue max-w-none">
                                    <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2 text-lg">
                                        About the Role
                                    </h3>
                                    <p className="text-gray-600 whitespace-pre-wrap leading-relaxed mb-8 text-[15px] font-medium opacity-90">
                                        {job.description}
                                    </p>

                                    <h3 className="text-gray-900 font-bold mb-4 text-lg">Requirements & Skills</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {job.skills.split(',').map((s, i) => (
                                            <span key={i} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold border border-gray-200">
                                                {s.trim()}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Company Info / Trust */}
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-sm text-gray-500 flex items-start gap-4">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <h4 className="font-bold mb-1 text-gray-900">Secure Application</h4>
                                <p className="opacity-80 leading-relaxed font-medium">
                                    Your data is processed securely and is only visible to the hiring team. We are an equal opportunity employer.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Application Form */}
                    <div className="lg:col-span-5">
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 sticky top-28">
                            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                                <h2 className="text-xl font-bold text-gray-900">Apply Now</h2>
                                <p className="text-gray-500 text-sm mt-1 font-medium">Complete verification to start your journey.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                <div className="space-y-5">
                                    <div className="group">
                                        <label className="block text-sm font-bold text-gray-500 mb-2 group-focus-within:text-blue-600 transition-colors uppercase tracking-wide text-xs">Full Name</label>
                                        <input
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="e.g. Alex Johnson"
                                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-gray-900 placeholder-gray-400 font-medium"
                                        />
                                    </div>

                                    {/* Inline Email Verification */}
                                    <div className="group">
                                        <label className="block text-sm font-bold text-gray-500 mb-2 uppercase tracking-wide text-xs">Email Verification</label>
                                        <div className="flex flex-col gap-2">
                                            {/* Email Input Row */}
                                            <div className="relative">
                                                <input
                                                    name="email"
                                                    type="email"
                                                    required
                                                    readOnly={emailVerified || showOtpInput}
                                                    value={formData.email}
                                                    onChange={(e) => { handleChange(e); setSendError(''); }}
                                                    placeholder="alex@example.com"
                                                    className={clsx(
                                                        "w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-gray-900 placeholder-gray-400 font-medium pr-24",
                                                        emailVerified && "bg-green-50 border-green-200 text-green-700 font-bold"
                                                    )}
                                                />
                                                {emailVerified && <CheckCircle className="absolute right-3 top-3.5 text-green-500" size={18} />}

                                                {!emailVerified && !showOtpInput && (
                                                    <button
                                                        type="button"
                                                        onClick={sendVerificationCode}
                                                        disabled={!formData.email || isSending}
                                                        className="absolute right-2 top-2 px-3 py-1.5 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                                                    >
                                                        {isSending ? 'Sending…' : 'Get Code'}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Send error */}
                                            {sendError && (
                                                <p className="text-xs text-red-600 font-medium">{sendError}</p>
                                            )}

                                            {/* OTP Row */}
                                            <AnimatePresence>
                                                {showOtpInput && !emailVerified && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -8 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -8 }}
                                                        className="flex flex-col gap-2"
                                                    >
                                                        <p className="text-xs text-gray-500 font-medium">
                                                            A 6-digit code was sent to <span className="font-bold text-gray-700">{formData.email}</span>. Check your inbox.
                                                        </p>
                                                        <div className="flex gap-2 items-center">
                                                            <input
                                                                type="text"
                                                                inputMode="numeric"
                                                                maxLength={6}
                                                                value={otp}
                                                                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); setOtpError(''); }}
                                                                placeholder="——————"
                                                                className={clsx(
                                                                    "w-32 px-3 py-2 text-center tracking-[0.35em] bg-white border rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none font-mono text-sm text-gray-900 font-bold transition-colors",
                                                                    otpError ? "border-red-400" : "border-blue-400 focus:border-blue-500"
                                                                )}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={verifyOtp}
                                                                disabled={otp.length < 6}
                                                                className="px-5 py-2 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
                                                            >
                                                                Verify
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={sendVerificationCode}
                                                                disabled={resendCooldown > 0 || isSending}
                                                                className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors ml-1"
                                                            >
                                                                <RefreshCw size={12} />
                                                                {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend'}
                                                            </button>
                                                        </div>
                                                        {otpError && (
                                                            <p className="text-xs text-red-600 font-medium">{otpError}</p>
                                                        )}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="group">
                                            <label className="block text-sm font-bold text-gray-500 mb-2 group-focus-within:text-blue-600 transition-colors uppercase tracking-wide text-xs">Phone (IN)</label>
                                            <div className="relative">
                                                <span className="absolute left-3 top-3 text-gray-400 font-bold border-r border-gray-200 pr-2 pointer-events-none">+91</span>
                                                <input
                                                    name="phone"
                                                    required
                                                    value={formData.phone}
                                                    onChange={handlePhoneChange}
                                                    placeholder="98765 00000"
                                                    className="w-full pl-14 px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-mono text-gray-900 placeholder-gray-400 font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="group">
                                            <label className="block text-sm font-bold text-gray-500 mb-2 group-focus-within:text-blue-600 transition-colors uppercase tracking-wide text-xs">Exp. (Yrs)</label>
                                            <input
                                                name="experience"
                                                type="number"
                                                min="0"
                                                required
                                                value={formData.experience}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-gray-900 font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-bold text-gray-500 mb-2 group-focus-within:text-blue-600 transition-colors uppercase tracking-wide text-xs">Skills</label>
                                        <textarea
                                            name="skills"
                                            required
                                            value={formData.skills}
                                            onChange={handleChange}
                                            rows="2"
                                            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none resize-none text-gray-900 placeholder-gray-400 font-medium"
                                        />
                                        <p className="text-xs text-gray-400 mt-2 font-medium">Pre-filled with required skills.</p>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-bold text-gray-500 mb-2 group-focus-within:text-blue-600 transition-colors uppercase tracking-wide text-xs">Resume / CV<span className="text-red-500">*</span></label>
                                        <div className={clsx(
                                            "group border-2 border-dashed rounded-xl p-6 text-center transition-all relative cursor-pointer",
                                            formData.resumeName
                                                ? "border-green-500 bg-green-50"
                                                : "border-gray-200 hover:bg-blue-50 hover:border-blue-300"
                                        )}>
                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx"
                                                onChange={handleFileChange}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <div className={clsx(
                                                "w-12 h-12 rounded-full shadow-sm flex items-center justify-center mx-auto mb-3 transition-transform duration-300",
                                                formData.resumeName ? "bg-green-500 text-white" : "bg-gray-100 text-gray-400 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white"
                                            )}>
                                                {formData.resumeName ? <CheckCircle size={24} /> : <Upload size={20} />}
                                            </div>
                                            <p className="text-sm text-gray-900 font-bold truncate max-w-full px-4">
                                                {formData.resumeName || "Click to upload resume"}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1 font-medium">{formData.resumeName ? "Ready to submit" : "PDF, DOC (Required)"}</p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={!emailVerified}
                                    className={clsx(
                                        "w-full py-4 rounded-xl font-bold text-base transition-all shadow-lg active:scale-[0.98]",
                                        emailVerified
                                            ? "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-600/30 cursor-pointer"
                                            : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                                    )}
                                >
                                    {emailVerified ? 'Submit Application' : 'Verify Email to Submit'}
                                </button>

                                <p className="text-xs text-center text-gray-400 mt-4 leading-relaxed">
                                    By applying, you agree to our Terms & Privacy Policy.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Apply;

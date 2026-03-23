import React, { createContext, useContext, useState, useEffect } from 'react';
import { getStorage, setStorage, FILES } from '../utils/storage';
import { SEED_JOBS, SEED_CANDIDATES, SEED_APPLICATIONS } from '../data/dummyData';
import { analyzeCandidateProfile } from '../services/openRouterAI';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
    const [jobs, setJobs] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [applications, setApplications] = useState([]);

    useEffect(() => {
        // Load or Seed Jobs
        const storedJobs = getStorage(FILES.JOBS, null);
        if (!storedJobs || (Array.isArray(storedJobs) && storedJobs.length === 0)) {
            setStorage(FILES.JOBS, SEED_JOBS);
            setJobs(SEED_JOBS);
        } else {
            setJobs(storedJobs);
        }

        // Load or Seed Candidates
        const storedCandidates = getStorage(FILES.CANDIDATES, null);
        if (!storedCandidates || (Array.isArray(storedCandidates) && storedCandidates.length === 0)) {
            setStorage(FILES.CANDIDATES, SEED_CANDIDATES);
            setCandidates(SEED_CANDIDATES);
        } else {
            setCandidates(storedCandidates);
        }

        // Load or Seed Applications
        const storedApps = getStorage(FILES.APPLICATIONS, null);
        if (!storedApps || (Array.isArray(storedApps) && storedApps.length === 0)) {
            setStorage(FILES.APPLICATIONS, SEED_APPLICATIONS);
            setApplications(SEED_APPLICATIONS);
        } else {
            setApplications(storedApps);
        }
    }, []);

    const addJob = (job) => {
        const updatedJobs = [job, ...jobs];
        setJobs(updatedJobs);
        setStorage(FILES.JOBS, updatedJobs);
    };

    const addCandidate = (candidate) => {
        const updatedCandidates = [candidate, ...candidates];
        setCandidates(updatedCandidates);
        setStorage(FILES.CANDIDATES, updatedCandidates);
        return candidate.id; // Return ID for linking
    };

    const addApplication = (application) => {
        const updatedApps = [application, ...applications];
        setApplications(updatedApps);
        setStorage(FILES.APPLICATIONS, updatedApps);
    };

    const updateApplicationStatus = (appId, status) => {
        const updatedApps = applications.map(app =>
            app.id === appId ? { ...app, status } : app
        );
        setApplications(updatedApps);
        setStorage(FILES.APPLICATIONS, updatedApps);
    };

    const deleteCandidate = (candidateId) => {
        const updatedCandidates = candidates.filter(c => c.id !== candidateId);
        setCandidates(updatedCandidates);
        setStorage(FILES.CANDIDATES, updatedCandidates);

        const updatedApps = applications.filter(a => a.candidateId !== candidateId);
        setApplications(updatedApps);
        setStorage(FILES.APPLICATIONS, updatedApps);
    };

    const deleteJob = (jobId) => {
        const updatedJobs = jobs.filter(j => j.id !== jobId);
        setJobs(updatedJobs);
        setStorage(FILES.JOBS, updatedJobs);

        // Optional: Cleanup applications for this job? 
        // For now, keeping it simple as per request, but usually we might want to close them or delete them.
        // Let's also remove applications for this job to keep data clean.
        const updatedApps = applications.filter(a => a.jobId !== jobId);
        setApplications(updatedApps);
        setStorage(FILES.APPLICATIONS, updatedApps);
    };

    const updateJobStatus = (jobId, status) => {
        const updatedJobs = jobs.map(j => j.id === jobId ? { ...j, status } : j);
        setJobs(updatedJobs);
        setStorage(FILES.JOBS, updatedJobs);
    };

    // --- Atomic Agent Action Executor ---
    // Processes ALL actions in a single pass to avoid React state batching overwrites.
    // Each individual setApplications/setJobs call within the same tick would overwrite
    // the previous one, so we compute all changes first then do ONE state write.
    const executeAgentActions = (actions) => {
        let currentApps = [...applications];
        let currentJobs = [...jobs];
        const results = [];
        let appsChanged = false;
        let jobsChanged = false;

        for (const action of actions) {
            try {
                if (action.type === 'UPDATE_APPLICATION_STATUS') {
                    const idSet = new Set(action.ids);
                    let count = 0;
                    currentApps = currentApps.map(app => {
                        if (idSet.has(app.id)) { count++; return { ...app, status: action.status }; }
                        return app;
                    });
                    appsChanged = true;
                    results.push({ success: true, message: `✔ Updated ${count} application(s) to "${action.status}"${action.reason ? ` — ${action.reason}` : ''}.` });

                } else if (action.type === 'UPDATE_JOB_STATUS') {
                    const idSet = new Set(action.ids);
                    let count = 0;
                    currentJobs = currentJobs.map(j => {
                        if (idSet.has(j.id)) { count++; return { ...j, status: action.status }; }
                        return j;
                    });
                    jobsChanged = true;
                    results.push({ success: true, message: `✔ Set ${count} job(s) to "${action.status}".` });

                } else if (action.type === 'DELETE_APPLICATIONS') {
                    const idSet = new Set(action.ids);
                    const count = currentApps.filter(a => idSet.has(a.id)).length;
                    currentApps = currentApps.filter(a => !idSet.has(a.id));
                    appsChanged = true;
                    results.push({ success: true, message: `✔ Deleted ${count} application(s).` });

                } else if (action.type === 'DELETE_JOBS') {
                    const idSet = new Set(action.ids);
                    const count = currentJobs.filter(j => idSet.has(j.id)).length;
                    currentJobs = currentJobs.filter(j => !idSet.has(j.id));
                    currentApps = currentApps.filter(a => !idSet.has(a.jobId));
                    jobsChanged = true;
                    appsChanged = true;
                    results.push({ success: true, message: `✔ Deleted ${count} job(s) and their applications.` });

                } else {
                    results.push({ success: false, message: `Unknown action type: ${action.type}` });
                }
            } catch (err) {
                results.push({ success: false, message: `Error: ${err.message}` });
            }
        }

        // Single atomic write — prevents overwrite race condition
        if (appsChanged) { setApplications(currentApps); setStorage(FILES.APPLICATIONS, currentApps); }
        if (jobsChanged) { setJobs(currentJobs); setStorage(FILES.JOBS, currentJobs); }

        return results;
    };

    const analyzeWithAI = async (jobId, candidateId) => {
        const job = jobs.find(j => j.id === jobId);
        const candidate = candidates.find(c => c.id === candidateId);

        if (!job || !candidate) {
            throw new Error("Job or Candidate not found");
        }

        try {
            const aiResult = await analyzeCandidateProfile(job, candidate);

            // Update Application with AI Result
            const updatedApps = applications.map(app => {
                if (app.jobId === jobId && app.candidateId === candidateId) {
                    return {
                        ...app,
                        aiAnalysis: aiResult,
                        score: aiResult.score // Optionally override the static score
                    };
                }
                return app;
            });

            setApplications(updatedApps);
            setStorage(FILES.APPLICATIONS, updatedApps);
            return aiResult;
        } catch (error) {
            console.error("Context AI Error:", error);
            throw error;
        }
    };

    // --- AI Chat Assistant Logic ---
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const [isChatLoading, setIsChatLoading] = useState(false);

    const toggleChat = (isOpen = !isChatOpen) => setIsChatOpen(isOpen);

    const openChatWithContext = (contextMessage) => {
        setIsChatOpen(true);
        // If chat is empty or we want to force context, we can add a system/user message here
        // For now, let's just Append the context as a user message or system "Note"
        setChatMessages(prev => [...prev, { role: 'assistant', content: contextMessage }]);
    };

    return (
        <AppContext.Provider value={{
            jobs, candidates, applications,
            addJob, addCandidate, addApplication,
            updateApplicationStatus, deleteCandidate, deleteJob, updateJobStatus,
            // Atomic Agent Executor
            executeAgentActions,
            analyzeWithAI,
            // Chat Exports
            isChatOpen, toggleChat, chatMessages, setChatMessages, isChatLoading, setIsChatLoading, openChatWithContext
        }}>
            {children}
        </AppContext.Provider>
    );
};

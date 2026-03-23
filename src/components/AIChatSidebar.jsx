import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { sendChatMessage } from '../services/openRouterAI';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles, MessageSquare, Zap, CheckCircle, AlertTriangle, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

// ─── Dual-format Action Extractor ───────────────────────────────────────────
// The Qwen model sometimes outputs its native <tool_call> XML format instead of
// our ACTIONS JSON schema. This parser handles BOTH formats seamlessly.

// Map model's native function names → our action type names
const FUNC_TO_TYPE = {
    'UPDATE_APPLICATION_STATUS': 'UPDATE_APPLICATION_STATUS',
    'UPDATE_JOB_STATUS': 'UPDATE_JOB_STATUS',
    'DELETE_APPLICATIONS': 'DELETE_APPLICATIONS',
    'DELETE_JOBS': 'DELETE_JOBS',
};

function parseXmlToolCalls(text) {
    // Match one or more <tool_call>...</tool_call> blocks
    const toolCallRegex = /<tool_call>([\s\S]*?)<\/tool_call>/gi;
    const actions = [];
    let cleanText = text;

    let match;
    while ((match = toolCallRegex.exec(text)) !== null) {
        const block = match[1];

        // Extract function name: <function=FUNC_NAME> or <function name="FUNC_NAME">
        const funcMatch = block.match(/<function[=\s]["']?([A-Z_]+)["']?>/i);
        if (!funcMatch) continue;
        const funcName = funcMatch[1].toUpperCase();
        const actionType = FUNC_TO_TYPE[funcName];
        if (!actionType) continue;

        // Extract parameters: <parameter=key>value</parameter> or <parameter name="key">value</parameter>
        const paramRegex = /<parameter[=\s]["']?(\w+)["']?>([\s\S]*?)<\/parameter>/gi;
        const params = {};
        let paramMatch;
        while ((paramMatch = paramRegex.exec(block)) !== null) {
            const key = paramMatch[1].trim();
            const val = paramMatch[2].trim();
            params[key] = val;
        }

        // Build action object
        const action = { type: actionType };
        if (params.ids) {
            try { action.ids = JSON.parse(params.ids); }
            catch { action.ids = params.ids.replace(/[\[\]"]/g, '').split(',').map(s => s.trim()).filter(Boolean); }
        }
        if (params.status) {
            // Normalize: 'Accepted' is not a valid status in this ATS — map it to 'Shortlisted'
            const raw = params.status.trim();
            action.status = raw === 'Accepted' ? 'Shortlisted' : raw;
        }
        if (params.reason) action.reason = params.reason.trim();

        actions.push(action);
    }

    if (actions.length > 0) {
        // Strip all <tool_call> blocks from displayed text
        cleanText = text.replace(/<tool_call>[\s\S]*?<\/tool_call>/gi, '').trim();
    }

    return { cleanText, actions };
}

function extractActions(text) {
    // First try: our custom ACTIONS: ```json block
    const markerIdx = text.indexOf('ACTIONS:');
    if (markerIdx !== -1) {
        const beforeActions = text.slice(0, markerIdx).trim();
        const afterMarker = text.slice(markerIdx + 'ACTIONS:'.length);
        const jsonMatch = afterMarker.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            try {
                const actions = JSON.parse(jsonMatch[1].trim());
                if (Array.isArray(actions) && actions.length > 0) {
                    // Normalize: 'Accepted' → 'Shortlisted' (this ATS uses Shortlisted, not Accepted)
                    const normalized = actions.map(a =>
                        a.status === 'Accepted' ? { ...a, status: 'Shortlisted' } : a
                    );
                    return { cleanText: beforeActions, actions: normalized };
                }
            } catch { /* fall through to XML parser */ }
        }
    }

    // Second try: model's native <tool_call> XML format
    if (text.includes('<tool_call>')) {
        return parseXmlToolCalls(text);
    }

    return { cleanText: text, actions: [] };
}

// ─── Action Result Card ──────────────────────────────────────────────────────
const ActionResultCard = ({ results }) => (
    <div className="mt-3 space-y-2">
        {results.map((r, i) => (
            <div
                key={i}
                className={clsx(
                    'flex items-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium border',
                    r.success
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                        : 'bg-red-50 border-red-100 text-red-800'
                )}
            >
                {r.success
                    ? <CheckCircle size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                    : <AlertTriangle size={14} className="mt-0.5 shrink-0 text-red-500" />
                }
                <span>{r.message}</span>
            </div>
        ))}
    </div>
);

// ─── Confirm Modal ───────────────────────────────────────────────────────────
const ConfirmModal = ({ action, onConfirm, onCancel, isDestructive }) => (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        />
        <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 16 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 relative z-10 border border-gray-100"
        >
            <div className="flex flex-col items-center text-center">
                <div className={clsx(
                    "w-14 h-14 rounded-full flex items-center justify-center mb-4 border",
                    isDestructive ? "bg-red-50 border-red-100" : "bg-blue-50 border-blue-100"
                )}>
                    {isDestructive ? (
                        <Trash2 size={24} className="text-red-500" />
                    ) : (
                        <CheckCircle size={24} className="text-blue-500" />
                    )}
                </div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Confirm Action</h2>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                    The agent will <strong className="text-gray-800">{action?.label}</strong>.
                    {isDestructive && <><br /><span className="text-red-500 font-medium">This cannot be undone.</span></>}
                </p>
                <div className="flex gap-3 w-full">
                    <button onClick={onCancel} className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors text-sm">
                        Cancel
                    </button>
                    <button onClick={onConfirm} className={clsx(
                        "flex-1 py-2.5 font-semibold rounded-xl transition-colors text-sm text-white shadow",
                        isDestructive ? "bg-red-600 hover:bg-red-700 shadow-red-200" : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                    )}>
                        Yes, proceed
                    </button>
                </div>
            </div>
        </motion.div>
    </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────
const AIChatSidebar = () => {
    const {
        isChatOpen, toggleChat, chatMessages, setChatMessages, isChatLoading, setIsChatLoading,
        jobs, candidates, applications,
        executeAgentActions
    } = useApp();

    const [inputValue, setInputValue] = useState('');
    const [pendingConfirm, setPendingConfirm] = useState(null);
    const [isExecuting, setIsExecuting] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages, isExecuting]);

    // ── Check if any action is destructive ─────────────────────────────────
    const isDestructive = (actions) =>
        actions.some(a => a.type === 'DELETE_APPLICATIONS' || a.type === 'DELETE_JOBS');

    const actionLabel = (actions) => {
        const delApps = actions.filter(a => a.type === 'DELETE_APPLICATIONS');
        const delJobs = actions.filter(a => a.type === 'DELETE_JOBS');
        const updApps = actions.filter(a => a.type === 'UPDATE_APPLICATION_STATUS');
        const updJobs = actions.filter(a => a.type === 'UPDATE_JOB_STATUS');

        const parts = [];
        if (delApps.length) parts.push(`delete ${delApps.reduce((s, a) => s + a.ids.length, 0)} application(s)`);
        if (delJobs.length) parts.push(`delete ${delJobs.reduce((s, a) => s + a.ids.length, 0)} job(s)`);
        if (updApps.length) parts.push(`update ${updApps.reduce((s, a) => s + a.ids.length, 0)} application(s)`);
        if (updJobs.length) parts.push(`update ${updJobs.reduce((s, a) => s + a.ids.length, 0)} job(s)`);

        return parts.join(' and ');
    };

    // ── Handle confirmation ─────────────────────────────────────────────────
    const handleConfirm = () => {
        if (!pendingConfirm) return;
        const { actions, cleanText } = pendingConfirm;
        setPendingConfirm(null);
        // Remove the awaiting-confirm message
        setChatMessages(prev => prev.filter(m => !m.awaitingConfirm));
        setIsExecuting(true);
        setTimeout(() => {
            const results = executeAgentActions(actions);
            setIsExecuting(false);
            setChatMessages(prev => [...prev, {
                role: 'action_result',
                content: cleanText,
                baseText: cleanText,
                actionResults: results
            }]);
        }, 300);
    };

    const handleCancelConfirm = () => {
        if (!pendingConfirm) return;
        setPendingConfirm(null);
        setChatMessages(prev => prev.filter(m => !m.awaitingConfirm));
        setChatMessages(prev => [...prev, {
            role: 'assistant',
            content: 'Action cancelled. No changes were made.'
        }]);
    };

    // ── Build AI context ────────────────────────────────────────────────────
    const buildContext = () => {
        const appsWithScore = applications.map(app => {
            const c = candidates.find(c => c.id === app.candidateId);
            return {
                appId: app.id,
                jobId: app.jobId,
                jobTitle: jobs.find(j => j.id === app.jobId)?.title || 'Unknown',
                candidateName: c?.name || 'Unknown',
                status: app.status,
                aiScore: app.aiScore ?? app.score ?? null,
            };
        });

        const jobsData = jobs.map(j => ({
            jobId: j.id,
            title: j.title,
            status: j.status,
            department: j.department,
            appCount: applications.filter(a => a.jobId === j.id).length,
        }));

        return { jobs: jobsData, applications: appsWithScore };
    };

    // ── Send message ────────────────────────────────────────────────────────
    const handleSend = async () => {
        if (!inputValue.trim()) return;

        const userMsg = { role: 'user', content: inputValue };
        setChatMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsChatLoading(true);

        try {
            const ctx = buildContext();
            const history = [...chatMessages, userMsg].map(m => ({
                role: m.role === 'action_result' ? 'assistant' : m.role,
                content: m.role === 'action_result' ? m.baseText : m.content,
            }));

            const FENCE = '```';
            const systemPrompt = {
                role: 'system',
                content: [
                    'You are an ATS automation agent for "mr ATS". You can answer questions AND perform real actions on ATS data.',
                    '',
                    '## LIVE DATA (use exact IDs shown here)',
                    JSON.stringify(ctx, null, 2),
                    '',
                    '## STRICT OUTPUT RULES',
                    'RULE 1: NEVER use <tool_call>, <function>, XML tags, or any proprietary function-call format.',
                    'RULE 2: To perform an action, write your explanation first, then end with the ACTIONS block below.',
                    'RULE 3: ALL actions for one request go in a SINGLE JSON array — do not split across multiple blocks.',
                    'RULE 4: Use ONLY the exact appId / jobId values from LIVE DATA. Never invent IDs.',
                    '',
                    '## ACTION BLOCK FORMAT (copy exactly)',
                    'ACTIONS:',
                    FENCE + 'json',
                    '[',
                    '  { "type": "UPDATE_APPLICATION_STATUS", "ids": ["appId1","appId2"], "status": "Rejected", "reason": "optional" }',
                    ']',
                    FENCE,
                    '',
                    '## AVAILABLE ACTION TYPES',
                    '- UPDATE_APPLICATION_STATUS : ids=appId[], status="Shortlisted"|"Rejected"|"Pending"  ← IMPORTANT: use "Shortlisted" NOT "Accepted"',
                    '- UPDATE_JOB_STATUS         : ids=jobId[], status="Open"|"Closed"',
                    '- DELETE_APPLICATIONS       : ids=appId[]',
                    '- DELETE_JOBS               : ids=jobId[]',
                    '',
                    '## EXAMPLES',
                    '',
                    'User: "close all jobs"',
                    'Response:',
                    'I will close all open job postings.',
                    '',
                    'ACTIONS:',
                    FENCE + 'json',
                    '[',
                    '  { "type": "UPDATE_JOB_STATUS", "ids": ["job_1","job_2"], "status": "Closed" }',
                    ']',
                    FENCE,
                    '',
                    'User: "shortlist prabhash and reject karthik" (or "accept prabhash and reject karthik")',
                    'Response:',
                    'I will shortlist Prabhash and reject Karthik.',
                    '',
                    'ACTIONS:',
                    FENCE + 'json',
                    '[',
                    '  { "type": "UPDATE_APPLICATION_STATUS", "ids": ["prabhash_appId"], "status": "Shortlisted" },',
                    '  { "type": "UPDATE_APPLICATION_STATUS", "ids": ["karthik_appId"], "status": "Rejected" }',
                    ']',
                    FENCE,
                    '',
                    'If there is nothing to act on or the question requires no action, reply in plain text with NO ACTIONS block.'
                ].join('\n')
            };

            history.unshift(systemPrompt);

            const rawResponse = await sendChatMessage(history);
            const { cleanText, actions } = extractActions(rawResponse);

            if (actions.length === 0) {
                // Pure Q&A response
                setChatMessages(prev => [...prev, { role: 'assistant', content: cleanText || rawResponse }]);
                return;
            }

            // We have actions – ALWAYS await user confirmation via modal
            setChatMessages(prev => [...prev, { role: 'assistant', content: cleanText, awaitingConfirm: true }]);
            setIsChatLoading(false);
            setPendingConfirm({ actions, cleanText });
            return;

        } catch (error) {
            console.error('Agent Error:', error);
            setChatMessages(prev => [...prev, {
                role: 'assistant',
                content: `Something went wrong: ${error.message}`
            }]);
        } finally {
            setIsChatLoading(false);
            setIsExecuting(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const isWaiting = isChatLoading || isExecuting;

    return (
        <AnimatePresence>
            {isChatOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={() => toggleChat(false)}
                        className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm z-[60]"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="fixed right-0 top-0 bottom-0 w-full md:w-[460px] bg-white shadow-2xl z-[70] flex flex-col border-l border-gray-100"
                    >
                        {/* Header */}
                        <div className="h-16 border-b border-gray-100 flex items-center justify-between px-5 bg-white/90 backdrop-blur-md sticky top-0 shrink-0">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-700 rounded-xl flex items-center justify-center shadow-sm">
                                    <Zap size={16} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900 leading-none">AI Agent</p>
                                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">Ask or automate anything</p>
                                </div>
                            </div>
                            <button
                                onClick={() => toggleChat(false)}
                                className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Message area */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-gray-50/40">
                            {chatMessages.length === 0 && (
                                <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 opacity-70 pt-12">
                                    <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mb-4 border border-purple-100">
                                        <Zap size={28} className="text-purple-400" />
                                    </div>
                                    <p className="font-bold text-gray-600 text-sm">Your ATS automation agent</p>
                                    <p className="text-xs max-w-[220px] mt-2 leading-relaxed">
                                        Ask questions or give commands like<br />
                                        <em>"Reject all apps below 60 score"</em>
                                    </p>
                                    {/* Suggestion chips */}
                                    <div className="flex flex-col gap-2 mt-6 w-full max-w-[260px]">
                                        {[
                                            'Reject all applications below 60% score',
                                            'Close all open jobs',
                                            'Show me pending applications',
                                            'Accept top 3 candidates for Frontend role',
                                        ].map(s => (
                                            <button
                                                key={s}
                                                onClick={() => setInputValue(s)}
                                                className="text-xs text-left px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:border-purple-300 hover:text-purple-700 hover:bg-purple-50 transition-colors font-medium"
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {chatMessages.filter(m => m.role !== 'system').map((msg, idx) => {
                                const isUser = msg.role === 'user';
                                const isActionResult = msg.role === 'action_result';

                                return (
                                    <div
                                        key={idx}
                                        className={clsx('flex gap-2.5 max-w-[92%]', isUser ? 'ml-auto flex-row-reverse' : '')}
                                    >
                                        <div className={clsx(
                                            'w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold mt-1',
                                            isUser
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gradient-to-br from-violet-500 to-purple-700 text-white'
                                        )}>
                                            {isUser ? 'U' : <Zap size={12} />}
                                        </div>

                                        <div>
                                            <div className={clsx(
                                                'px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm',
                                                isUser
                                                    ? 'bg-blue-600 text-white rounded-tr-none'
                                                    : 'bg-white border border-gray-100 text-gray-700 rounded-tl-none'
                                            )}>
                                                {msg.content || (msg.awaitingConfirm ? 'Awaiting your confirmation...' : '')}
                                            </div>

                                            {isActionResult && msg.actionResults && (
                                                <ActionResultCard results={msg.actionResults} />
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Thinking / Executing indicator */}
                            {isWaiting && (
                                <div className="flex gap-2.5 max-w-[92%]">
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 shrink-0 flex items-center justify-center mt-1">
                                        <Zap size={12} className="text-white" />
                                    </div>
                                    <div className="bg-white border border-gray-100 text-gray-500 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2 text-sm">
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                                        >
                                            <Sparkles size={13} className="text-purple-400" />
                                        </motion.div>
                                        <span className="italic text-gray-400">
                                            {isExecuting ? 'Executing automation…' : 'Thinking…'}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-white border-t border-gray-100 shrink-0">
                            <div className="flex items-end gap-2 p-2 rounded-xl border border-transparent focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 transition-all">
                                <textarea
                                    value={inputValue}
                                    onChange={e => setInputValue(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask a question or give a command…"
                                    className="flex-1 bg-transparent border-none focus:ring-0 outline-none resize-none max-h-32 min-h-[44px] py-2.5 px-2 text-sm text-gray-900 placeholder-gray-400"
                                    rows={1}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!inputValue.trim() || isWaiting}
                                    className="p-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:hover:bg-violet-600 text-white rounded-lg transition-colors shrink-0"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                            <p className="text-[10px] text-center text-gray-400 mt-2 font-medium">AI Agent · Powered by OpenRouter</p>
                        </div>
                    </motion.div>

                    {/* Action confirm modal */}
                    <AnimatePresence>
                        {pendingConfirm && (
                            <ConfirmModal
                                action={{ label: actionLabel(pendingConfirm.actions) }}
                                isDestructive={isDestructive(pendingConfirm.actions)}
                                onConfirm={handleConfirm}
                                onCancel={handleCancelConfirm}
                            />
                        )}
                    </AnimatePresence>
                </>
            )}
        </AnimatePresence>
    );
};

export default AIChatSidebar;

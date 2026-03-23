/**
 * OpenRouter AI Service for ATS Analysis
 */

const rawApiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
// Clean the API key in case it was pasted into Vercel with quotes or extra spaces
const API_KEY = rawApiKey ? rawApiKey.replace(/^["']|["']$/g, '').trim() : undefined;
const MODEL = import.meta.env.VITE_OPENROUTER_MODEL || "qwen/qwen3-next-80b-a3b-instruct:free";

console.log("DEBUG: OpenRouter Config Loaded");
console.log("Model:", MODEL);
console.log("Key:", API_KEY ? "Present (Starts with " + API_KEY.substring(0, 6) + "...)" : "Missing");

export const analyzeCandidateProfile = async (job, candidate) => {
    if (!API_KEY) {
        throw new Error("OpenRouter API key is missing. Please check your .env / Vercel variables.");
    }
    if (!API_KEY.startsWith("sk-or-")) {
        throw new Error("Invalid OpenRouter API Key format. Make sure you pasted it in Vercel WITHOUT extra quotes.");
    }

    const systemPrompt = `You are an expert AI Applicant Tracking System (ATS) engine. 
    Your task is to evaluate a candidate against a job description.
    
    Output must be a valid JSON object strictly adhering to this structure:
    {
        "score": (integer between 0-100),
        "reasoning": (concise explanation of the score, max 2 sentences),
        "key_strengths": (array of strings, max 3),
        "missing_skills": (array of strings, max 3)
    }`;

    const userPrompt = `
    JOB TITLE: ${job.title}
    JOB DESCRIPTION: ${job.description}
    REQUIRED SKILLS: ${job.skills}
    EXPERIENCE REQUIRED: ${job.experience} years

    CANDIDATE NAME: ${candidate.name}
    CANDIDATE SKILLS: ${candidate.skills}
    CANDIDATE EXPERIENCE: ${candidate.experience} years
    CANDIDATE EDUCATION: ${candidate.education}
    `;

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
                'HTTP-Referer': window.location.origin, // Required by OpenRouter for free tier
                'X-Title': 'ATS Azure'
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                temperature: 0.3,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`OpenRouter API Error: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;

        return JSON.parse(content);

    } catch (error) {
        console.error("AI Analysis Failed:", error);
        throw error;
    }
};

export const sendChatMessage = async (messages) => {
    if (!API_KEY) {
        throw new Error("OpenRouter API key is missing.");
    }
    if (!API_KEY.startsWith("sk-or-")) {
        throw new Error("Invalid OpenRouter API Key format. Make sure you pasted it in Vercel WITHOUT extra quotes.");
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'ATS Azure'
            },
            signal: controller.signal,
            body: JSON.stringify({
                model: MODEL,
                messages: messages, // Expects array of { role, content }
                temperature: 0.7,
                max_tokens: 800
            })
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`OpenRouter Chat Error: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error("AI Chat Failed:", error);
        if (error.name === 'AbortError') {
            throw new Error("Request timed out. The model took too long to respond.");
        }
        throw error;
    }
};

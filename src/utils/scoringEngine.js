export const calculateATSScore = (candidate, job) => {
    let score = 0;

    // 1. Experience Match (Waitage: 40%)
    const jobExp = parseInt(job.experience) || 0;
    const candExp = parseInt(candidate.experience) || 0;

    if (candExp >= jobExp) {
        score += 40;
    } else if (candExp >= jobExp * 0.5) {
        score += 20;
    } else {
        score += 5;
    }

    // 2. Skill Match (Waitage: 60%)
    if (!job.skills || !candidate.skills) return score;

    const jobSkills = job.skills.toLowerCase().split(',').map(s => s.trim());
    const candSkills = candidate.skills.toLowerCase().split(',').map(s => s.trim());

    if (jobSkills.length === 0) return score + 60; // No skills required?

    let matches = 0;
    jobSkills.forEach(skill => {
        if (candSkills.some(cs => cs.includes(skill) || skill.includes(cs))) {
            matches++;
        }
    });

    const matchPercentage = matches / jobSkills.length;
    score += Math.round(matchPercentage * 60);

    // Cap at 100
    return Math.min(score, 100);
};

export const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
        case 'shortlisted': return 'text-green-600 bg-green-50';
        case 'rejected': return 'text-red-600 bg-red-50';
        case 'pending': return 'text-yellow-600 bg-yellow-50';
        default: return 'text-gray-600 bg-gray-50';
    }
};

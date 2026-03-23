export const SEED_JOBS = [
    {
        id: "job_1",
        title: "Senior Frontend Developer",
        department: "Engineering",
        location: "Remote",
        type: "Full-time",
        experience: "5",
        skills: "React, TypeScript, Tailwind, Node.js",
        description: "We are looking for an experienced Frontend Developer to lead our UI team. You will be responsible for building high-performance web applications using React and TypeScript.\n\nKey Responsibilities:\n- Develop new user-facing features\n- Build reusable code and libraries\n- optimize application for maximum speed\n\nRequirements:\n- 5+ years of experience\n- Strong proficiency in JavaScript/TypeScript\n- Experience with React workflows",
        status: "Open",
        postedDate: new Date(Date.now() - 86400000 * 5).toISOString(),
        applicantsCount: 3
    },
    {
        id: "job_2",
        title: "Product Designer",
        department: "Design",
        location: "New York",
        type: "Full-time",
        experience: "3",
        skills: "Figma, UI/UX, Prototyping, CSS",
        description: "Join our design team to create amazing user experiences. You will work closely with product managers and engineers.",
        status: "Open",
        postedDate: new Date(Date.now() - 86400000 * 2).toISOString(),
        applicantsCount: 2
    }
];

export const SEED_CANDIDATES = [
    {
        id: "cand_1",
        name: "Alex Johnson",
        email: "alex.j@example.com",
        phone: "+1 555 0101",
        experience: "6",
        skills: "React, TypeScript, Redux, Node.js, AWS",
        resumeName: "alex_resume.pdf"
    },
    {
        id: "cand_2",
        name: "Sarah Smith",
        email: "sarah.s@example.com",
        phone: "+1 555 0102",
        experience: "2",
        skills: "React, CSS, HTML",
        resumeName: "sarah_cv.docx"
    },
    {
        id: "cand_3",
        name: "Mike Brown",
        email: "mike.b@example.com",
        phone: "+1 555 0103",
        experience: "4",
        skills: "Figma, Sketch, Adobe XD, CSS",
        resumeName: "mike_portfolio.pdf"
    },
    {
        id: "cand_4",
        name: "Emily Davis",
        email: "emily.d@example.com",
        phone: "+1 555 0104",
        experience: "3",
        skills: "Figma, UI Design, User Research",
        resumeName: "emily_design.pdf"
    },
    {
        id: "cand_5",
        name: "Chris Wilson",
        email: "chris.w@example.com",
        phone: "+1 555 0105",
        experience: "8",
        skills: "React, Node.js, Python, TypeScript, Docker",
        resumeName: "chris_fullstack.pdf"
    }
];

export const SEED_APPLICATIONS = [
    { id: "app_1", jobId: "job_1", candidateId: "cand_1", score: 95, status: "Shortlisted", appliedDate: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: "app_2", jobId: "job_1", candidateId: "cand_2", score: 45, status: "Rejected", appliedDate: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: "app_3", jobId: "job_2", candidateId: "cand_3", score: 85, status: "Pending", appliedDate: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: "app_4", jobId: "job_2", candidateId: "cand_4", score: 90, status: "Shortlisted", appliedDate: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: "app_5", jobId: "job_1", candidateId: "cand_5", score: 88, status: "Pending", appliedDate: new Date().toISOString() }
];

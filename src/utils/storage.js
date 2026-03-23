export const FILES = {
    USERS: 'mr_ats_users',
    JOBS: 'mr_ats_jobs',
    CANDIDATES: 'mr_ats_candidates',
    APPLICATIONS: 'mr_ats_applications',
    CURRENT_USER: 'mr_ats_current_user',
};

export const getStorage = (key, defaultValue = []) => {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error(`Error reading ${key} from storage`, error);
        return defaultValue;
    }
};

export const setStorage = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing ${key} to storage`, error);
    }
};

export const clearStorage = (key) => {
    localStorage.removeItem(key);
};

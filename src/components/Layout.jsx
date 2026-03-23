import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Briefcase,
    Users,
    LogOut,
    Menu,
    X,
    Command,
    Bot
} from 'lucide-react';
import { clsx } from 'clsx';
import AIChatSidebar from './AIChatSidebar';
import { useApp } from '../context/AppContext';

const Layout = () => {
    const { user, logout } = useAuth();
    const { toggleChat } = useApp();
    const location = useLocation();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/jobs', label: 'Jobs', icon: Briefcase },
        { path: '/candidates', label: 'Candidates', icon: Users },
    ];

    const isActive = (path) => {
        if (path === '/' && location.pathname !== '/') return false;
        return location.pathname.startsWith(path);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-100 fixed inset-y-0 z-50 shadow-sm transition-all duration-300">
                {/* ... header ... */}
                <div className="h-16 flex items-center px-6 border-b border-gray-50">
                    <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600 tracking-tight hover:opacity-80 transition-opacity">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-blue-200 shadow-lg">
                            <span className="font-bold text-lg">mr</span>
                        </div>
                        ATS
                    </Link>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={clsx(
                                    "flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 group",
                                    active
                                        ? "bg-blue-50 text-blue-600 shadow-sm"
                                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                )}
                            >
                                <item.icon size={20} className={active ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"} strokeWidth={active ? 2.5 : 2} />
                                {item.label}
                            </Link>
                        );
                    })}

                </nav>

                {/* ... footer ... */}

                {/* ... */}
            </aside>

            {/* ... other Layout code ... */}

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 overflow-x-hidden w-full max-w-[1600px] mx-auto">
                <Outlet />
            </main>

            {/* Global Static Chatbot Button */}
            <button
                onClick={() => toggleChat(true)}
                className="fixed bottom-6 right-6 z-[60] w-14 h-14 bg-purple-600 text-white rounded-full shadow-lg border-2 border-white flex items-center justify-center hover:bg-purple-700 hover:scale-105 active:scale-95 transition-all"
                title="Ask AI Assistant"
            >
                <Bot size={28} />
            </button>

            {/* AI Sidebar Overlay */}
            <AIChatSidebar />
        </div>
    );
};

export default Layout;

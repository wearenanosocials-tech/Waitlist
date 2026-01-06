'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface WaitlistEntry {
    _id: string;
    email: string;
    whatsappNumber: string;
    createdAt: string;
}

export default function AdminDashboard() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [entries, setEntries] = useState<WaitlistEntry[]>([]);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 25;

    // Export modal state
    const [showExportModal, setShowExportModal] = useState(false);
    const [exportType, setExportType] = useState<'all' | 'day' | 'range' | null>(null);
    const [exportDate, setExportDate] = useState('');
    const [exportStartDate, setExportStartDate] = useState('');
    const [exportEndDate, setExportEndDate] = useState('');

    // Login form state
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    useEffect(() => {
        checkAuthAndFetchEntries();
    }, []);

    const checkAuthAndFetchEntries = async () => {
        try {
            const response = await fetch('/api/admin/waitlist');

            if (response.status === 401) {
                setIsAuthenticated(false);
                setIsLoading(false);
                return;
            }

            if (response.ok) {
                const data = await response.json();
                setEntries(data.data);
                setIsAuthenticated(true);
            } else {
                setError('Failed to fetch entries');
            }
        } catch (err) {
            setError('Network error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoggingIn(true);
        setLoginError('');

        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                setIsAuthenticated(true);
                await checkAuthAndFetchEntries();
            } else {
                setLoginError(data.error || 'Login failed');
            }
        } catch (err) {
            setLoginError('Network error. Please try again.');
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleLogout = async () => {
        await fetch('/api/admin/logout', { method: 'POST' });
        setIsAuthenticated(false);
        setEntries([]);
        setUsername('');
        setPassword('');
    };

    const filteredEntries = entries.filter((entry) => {
        const matchesSearch = entry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            entry.whatsappNumber.includes(searchTerm);

        if (!filterDate) return matchesSearch;

        const entryDate = new Date(entry.createdAt).toISOString().split('T')[0];
        return matchesSearch && entryDate === filterDate;
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredEntries.length / entriesPerPage);
    const indexOfLastEntry = currentPage * entriesPerPage;
    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
    const currentEntries = filteredEntries.slice(indexOfFirstEntry, indexOfLastEntry);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterDate]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getRecentSignups = () => {
        const now = new Date();
        const last24h = entries.filter(entry => {
            const entryDate = new Date(entry.createdAt);
            return (now.getTime() - entryDate.getTime()) < 24 * 60 * 60 * 1000;
        }).length;
        return last24h;
    };

    const getThisWeekSignups = () => {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return entries.filter(entry => new Date(entry.createdAt) >= weekAgo).length;
    };

    const exportToCSV = (data: WaitlistEntry[], filename: string) => {
        const headers = ['#', 'Email', 'WhatsApp Number', 'Joined Date'];
        const csvContent = [
            headers.join(','),
            ...data.map((entry, index) => [
                index + 1,
                entry.email,
                entry.whatsappNumber,
                new Date(entry.createdAt).toLocaleString()
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExport = () => {
        let dataToExport: WaitlistEntry[] = [];
        let filename = '';

        if (exportType === 'all') {
            dataToExport = entries;
            filename = `waitlist-all-${new Date().toISOString().split('T')[0]}.csv`;
        } else if (exportType === 'day' && exportDate) {
            dataToExport = entries.filter(entry => {
                const entryDate = new Date(entry.createdAt).toISOString().split('T')[0];
                return entryDate === exportDate;
            });
            filename = `waitlist-${exportDate}.csv`;
        } else if (exportType === 'range' && exportStartDate && exportEndDate) {
            const start = new Date(exportStartDate);
            const end = new Date(exportEndDate);
            dataToExport = entries.filter(entry => {
                const entryDate = new Date(entry.createdAt);
                return entryDate >= start && entryDate <= end;
            });
            filename = `waitlist-${exportStartDate}-to-${exportEndDate}.csv`;
        }

        if (dataToExport.length > 0) {
            exportToCSV(dataToExport, filename);
            setShowExportModal(false);
            setExportType(null);
            setExportDate('');
            setExportStartDate('');
            setExportEndDate('');
        }
    };

    // Login page
    if (!isAuthenticated && !isLoading) {
        return (
            <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fed600 0%, #ff9800 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                <div style={{ maxWidth: '420px', width: '100%', backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '3rem', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div style={{ width: '80px', height: '80px', backgroundColor: '#fed600', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 10px 30px rgba(254,214,0,0.3)' }}>
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0d0a0b" strokeWidth="2">
                                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                            </svg>
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: '#1a1a1a' }}>
                            Admin Portal
                        </h1>
                        <p style={{ color: '#666666', fontSize: '0.95rem' }}>
                            Sign in to access the dashboard
                        </p>
                    </div>

                    <form onSubmit={handleLogin}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.9rem', color: '#333' }}>
                                Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.875rem 1rem',
                                    fontSize: '1rem',
                                    border: '2px solid #E5E5E5',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    transition: 'border-color 0.3s',
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#fed600'}
                                onBlur={(e) => e.target.style.borderColor = '#E5E5E5'}
                            />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.9rem', color: '#333' }}>
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.875rem 1rem',
                                    fontSize: '1rem',
                                    border: '2px solid #E5E5E5',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    transition: 'border-color 0.3s',
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#fed600'}
                                onBlur={(e) => e.target.style.borderColor = '#E5E5E5'}
                            />
                        </div>

                        {loginError && (
                            <div style={{ backgroundColor: '#fee', padding: '0.875rem', borderRadius: '12px', color: '#c00', marginBottom: '1.5rem', fontSize: '0.9rem', border: '1px solid #fcc' }}>
                                {loginError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoggingIn}
                            style={{
                                width: '100%',
                                background: 'linear-gradient(135deg, #fed600 0%, #ff9800 100%)',
                                color: '#0d0a0b',
                                padding: '1rem',
                                fontSize: '1rem',
                                fontWeight: '700',
                                border: 'none',
                                borderRadius: '12px',
                                cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                                opacity: isLoggingIn ? 0.7 : 1,
                                transition: 'transform 0.2s, opacity 0.2s',
                            }}
                            onMouseEnter={(e) => !isLoggingIn && (e.currentTarget.style.transform = 'translateY(-2px)')}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {isLoggingIn ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '50px', height: '50px', border: '4px solid #E5E5E5', borderTop: '4px solid #fed600', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                    <p style={{ fontSize: '1.1rem', color: '#666666' }}>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // Dashboard
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            {/* Header */}
            <div style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E5E5E5', padding: '1.5rem 2rem', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.25rem', color: '#1a1a1a' }}>
                            Waitlist Dashboard
                        </h1>
                        <p style={{ color: '#666666', fontSize: '0.95rem' }}>
                            Manage and track your signups
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            onClick={() => setShowExportModal(true)}
                            style={{
                                backgroundColor: '#fed600',
                                color: '#0d0a0b',
                                padding: '0.75rem 1.5rem',
                                fontSize: '0.95rem',
                                fontWeight: '600',
                                border: 'none',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            Export CSV
                        </button>
                        <button
                            onClick={handleLogout}
                            style={{
                                backgroundColor: '#FFFFFF',
                                color: '#666666',
                                padding: '0.75rem 1.5rem',
                                fontSize: '0.95rem',
                                fontWeight: '600',
                                border: '2px solid #E5E5E5',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#fed600';
                                e.currentTarget.style.color = '#fed600';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#E5E5E5';
                                e.currentTarget.style.color = '#666666';
                            }}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    {/* Total Signups */}
                    <div style={{ background: '#000000', borderRadius: '16px', padding: '1.75rem', color: '#fed600', boxShadow: '0 10px 30px rgba(254,214,0,0.3)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ width: '50px', height: '50px', backgroundColor: 'rgba(254,214,0,0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                            </div>
                        </div>
                        <h3 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.25rem' }}>{entries.length}</h3>
                        <p style={{ fontSize: '0.95rem', opacity: 0.9 }}>Total Signups</p>
                    </div>

                    {/* Last 24 Hours */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '1.75rem', border: '1px solid #E5E5E5', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ width: '50px', height: '50px', backgroundColor: '#e8f5e9', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4caf50" strokeWidth="2">
                                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                                </svg>
                            </div>
                        </div>
                        <h3 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.25rem', color: '#1a1a1a' }}>{getRecentSignups()}</h3>
                        <p style={{ fontSize: '0.95rem', color: '#666666' }}>Last 24 Hours</p>
                    </div>

                    {/* This Week */}
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '1.75rem', border: '1px solid #E5E5E5', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ width: '50px', height: '50px', backgroundColor: '#fff3e0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff9800" strokeWidth="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                            </div>
                        </div>
                        <h3 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.25rem', color: '#1a1a1a' }}>{getThisWeekSignups()}</h3>
                        <p style={{ fontSize: '0.95rem', color: '#666666' }}>This Week</p>
                    </div>
                </div>

                {/* Search and Filter Bar */}
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '1.5rem', marginBottom: '2rem', border: '1px solid #E5E5E5', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                        {/* Search */}
                        <div style={{ position: 'relative' }}>
                            <svg style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.35-4.35" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search by email or WhatsApp..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '1rem 1rem 1rem 3rem',
                                    fontSize: '1rem',
                                    border: '2px solid #E5E5E5',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    transition: 'border-color 0.3s',
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#fed600'}
                                onBlur={(e) => e.target.style.borderColor = '#E5E5E5'}
                            />
                        </div>

                        {/* Filter by Date */}
                        <div style={{ position: 'relative' }}>
                            <svg style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                <line x1="16" y1="2" x2="16" y2="6" />
                                <line x1="8" y1="2" x2="8" y2="6" />
                                <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            <input
                                type="date"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '1rem 1rem 1rem 3rem',
                                    fontSize: '1rem',
                                    border: '2px solid #E5E5E5',
                                    borderRadius: '12px',
                                    outline: 'none',
                                    transition: 'border-color 0.3s',
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#fed600'}
                                onBlur={(e) => e.target.style.borderColor = '#E5E5E5'}
                            />
                        </div>

                        {/* Clear Filters */}
                        {(searchTerm || filterDate) && (
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setFilterDate('');
                                }}
                                style={{
                                    padding: '1rem',
                                    fontSize: '0.95rem',
                                    fontWeight: '600',
                                    color: '#666666',
                                    backgroundColor: '#f8f9fa',
                                    border: '2px solid #E5E5E5',
                                    borderRadius: '12px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#fed600';
                                    e.currentTarget.style.color = '#fed600';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#E5E5E5';
                                    e.currentTarget.style.color = '#666666';
                                }}
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Table */}
                {error ? (
                    <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '16px', border: '2px solid #fee', textAlign: 'center' }}>
                        <p style={{ color: '#c00', fontSize: '1.1rem' }}>{error}</p>
                    </div>
                ) : filteredEntries.length === 0 ? (
                    <div style={{ backgroundColor: '#FFFFFF', padding: '4rem 2rem', borderRadius: '16px', textAlign: 'center', border: '1px solid #E5E5E5' }}>
                        <div style={{ width: '80px', height: '80px', backgroundColor: '#f5f5f5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <path d="m21 21-4.35-4.35" />
                            </svg>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem', color: '#1a1a1a' }}>
                            {searchTerm || filterDate ? 'No results found' : 'No entries yet'}
                        </h3>
                        <p style={{ fontSize: '1rem', color: '#666666' }}>
                            {searchTerm || filterDate ? 'Try adjusting your filters' : 'Waitlist entries will appear here'}
                        </p>
                    </div>
                ) : (
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E5E5E5', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #E5E5E5' }}>
                                        <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666666' }}>
                                            #
                                        </th>
                                        <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666666' }}>
                                            Email
                                        </th>
                                        <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666666' }}>
                                            WhatsApp 
                                        </th>
                                        <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666666' }}>
                                            Joined Date
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentEntries.map((entry, index) => (
                                        <tr key={entry._id} style={{ borderBottom: '1px solid #E5E5E5', transition: 'background-color 0.2s' }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <td style={{ padding: '1.25rem 1.5rem', color: '#666666', fontWeight: '600' }}>
                                                {indexOfFirstEntry + index + 1}
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', color: '#1a1a1a', fontWeight: '500' }}>
                                                {entry.email}
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', color: '#1a1a1a', fontWeight: '500' }}>
                                                {entry.whatsappNumber}
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', color: '#666666' }}>
                                                {formatDate(entry.createdAt)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={{ padding: '1.5rem', borderTop: '1px solid #E5E5E5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                                <div style={{ color: '#666666', fontSize: '0.95rem' }}>
                                    Showing {indexOfFirstEntry + 1} to {Math.min(indexOfLastEntry, filteredEntries.length)} of {filteredEntries.length} entries
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: currentPage === 1 ? '#f5f5f5' : '#FFFFFF',
                                            color: currentPage === 1 ? '#999' : '#333',
                                            border: '2px solid #E5E5E5',
                                            borderRadius: '8px',
                                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                        }}
                                    >
                                        Previous
                                    </button>

                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            style={{
                                                padding: '0.5rem 0.875rem',
                                                backgroundColor: currentPage === page ? '#fed600' : '#FFFFFF',
                                                color: currentPage === page ? '#0d0a0b' : '#333',
                                                border: '2px solid',
                                                borderColor: currentPage === page ? '#fed600' : '#E5E5E5',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontWeight: '600',
                                                fontSize: '0.9rem',
                                            }}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: currentPage === totalPages ? '#f5f5f5' : '#FFFFFF',
                                            color: currentPage === totalPages ? '#999' : '#333',
                                            border: '2px solid #E5E5E5',
                                            borderRadius: '8px',
                                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                        }}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Export Modal */}
            {showExportModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '2rem' }} onClick={() => setShowExportModal(false)}>
                    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', padding: '2.5rem', maxWidth: '500px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', color: '#1a1a1a' }}>
                            Export Waitlist Data
                        </h2>
                        <p style={{ color: '#666666', marginBottom: '2rem', fontSize: '0.95rem' }}>
                            Choose how you want to export your data
                        </p>

                        {!exportType ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <button
                                    onClick={() => setExportType('all')}
                                    style={{
                                        padding: '1.25rem',
                                        backgroundColor: '#f8f9fa',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#fed600';
                                        e.currentTarget.style.backgroundColor = '#fffbf0';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#E5E5E5';
                                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                                    }}
                                >
                                    <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.25rem', color: '#1a1a1a' }}>Export All Data</div>
                                    <div style={{ fontSize: '0.9rem', color: '#666666' }}>Download all {entries.length} entries</div>
                                </button>

                                <button
                                    onClick={() => setExportType('day')}
                                    style={{
                                        padding: '1.25rem',
                                        backgroundColor: '#f8f9fa',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#fed600';
                                        e.currentTarget.style.backgroundColor = '#fffbf0';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#E5E5E5';
                                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                                    }}
                                >
                                    <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.25rem', color: '#1a1a1a' }}>Export by Day</div>
                                    <div style={{ fontSize: '0.9rem', color: '#666666' }}>Select a specific date</div>
                                </button>

                                <button
                                    onClick={() => setExportType('range')}
                                    style={{
                                        padding: '1.25rem',
                                        backgroundColor: '#f8f9fa',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = '#fed600';
                                        e.currentTarget.style.backgroundColor = '#fffbf0';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#E5E5E5';
                                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                                    }}
                                >
                                    <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.25rem', color: '#1a1a1a' }}>Export by Date Range</div>
                                    <div style={{ fontSize: '0.9rem', color: '#666666' }}>Select start and end dates</div>
                                </button>

                                <button
                                    onClick={() => setShowExportModal(false)}
                                    style={{
                                        padding: '1rem',
                                        backgroundColor: '#FFFFFF',
                                        color: '#666666',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        marginTop: '0.5rem',
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : exportType === 'all' ? (
                            <div>
                                <p style={{ marginBottom: '2rem', color: '#666666' }}>
                                    You are about to export all {entries.length} entries to CSV.
                                </p>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button
                                        onClick={handleExport}
                                        style={{
                                            flex: 1,
                                            padding: '1rem',
                                            background: 'linear-gradient(135deg, #fed600 0%, #ff9800 100%)',
                                            color: '#0d0a0b',
                                            border: 'none',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            fontWeight: '700',
                                        }}
                                    >
                                        Export Now
                                    </button>
                                    <button
                                        onClick={() => setExportType(null)}
                                        style={{
                                            padding: '1rem 1.5rem',
                                            backgroundColor: '#FFFFFF',
                                            color: '#666666',
                                            border: '2px solid #E5E5E5',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                        }}
                                    >
                                        Back
                                    </button>
                                </div>
                            </div>
                        ) : exportType === 'day' ? (
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                                    Select Date
                                </label>
                                <input
                                    type="date"
                                    value={exportDate}
                                    onChange={(e) => setExportDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        fontSize: '1rem',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        marginBottom: '2rem',
                                        outline: 'none',
                                    }}
                                />
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button
                                        onClick={handleExport}
                                        disabled={!exportDate}
                                        style={{
                                            flex: 1,
                                            padding: '1rem',
                                            background: exportDate ? 'linear-gradient(135deg, #fed600 0%, #ff9800 100%)' : '#E5E5E5',
                                            color: exportDate ? '#0d0a0b' : '#999',
                                            border: 'none',
                                            borderRadius: '12px',
                                            cursor: exportDate ? 'pointer' : 'not-allowed',
                                            fontWeight: '700',
                                        }}
                                    >
                                        Export
                                    </button>
                                    <button
                                        onClick={() => {
                                            setExportType(null);
                                            setExportDate('');
                                        }}
                                        style={{
                                            padding: '1rem 1.5rem',
                                            backgroundColor: '#FFFFFF',
                                            color: '#666666',
                                            border: '2px solid #E5E5E5',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                        }}
                                    >
                                        Back
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={exportStartDate}
                                    onChange={(e) => setExportStartDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        fontSize: '1rem',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        marginBottom: '1.5rem',
                                        outline: 'none',
                                    }}
                                />
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#333' }}>
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={exportEndDate}
                                    onChange={(e) => setExportEndDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '1rem',
                                        fontSize: '1rem',
                                        border: '2px solid #E5E5E5',
                                        borderRadius: '12px',
                                        marginBottom: '2rem',
                                        outline: 'none',
                                    }}
                                />
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button
                                        onClick={handleExport}
                                        disabled={!exportStartDate || !exportEndDate}
                                        style={{
                                            flex: 1,
                                            padding: '1rem',
                                            background: (exportStartDate && exportEndDate) ? 'linear-gradient(135deg, #fed600 0%, #ff9800 100%)' : '#E5E5E5',
                                            color: (exportStartDate && exportEndDate) ? '#0d0a0b' : '#999',
                                            border: 'none',
                                            borderRadius: '12px',
                                            cursor: (exportStartDate && exportEndDate) ? 'pointer' : 'not-allowed',
                                            fontWeight: '700',
                                        }}
                                    >
                                        Export
                                    </button>
                                    <button
                                        onClick={() => {
                                            setExportType(null);
                                            setExportStartDate('');
                                            setExportEndDate('');
                                        }}
                                        style={{
                                            padding: '1rem 1.5rem',
                                            backgroundColor: '#FFFFFF',
                                            color: '#666666',
                                            border: '2px solid #E5E5E5',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                        }}
                                    >
                                        Back
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
}

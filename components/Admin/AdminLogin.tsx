import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';

const AdminLogin: React.FC = () => {
    const [token, setToken] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (token) {
            localStorage.setItem('admin_token', token);
            navigate('/admin');
        } else {
            setError('Please enter an access token');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
            <div className="bg-white p-10 rounded-2xl shadow-xl border border-gray-200 w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                        <Lock size={32} className="text-gray-600" />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Admin Access</h2>
                    <p className="text-sm text-gray-600">Enter your access token to continue</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Access Token
                        </label>
                        <input
                            type="password"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition-all text-sm"
                            value={token}
                            onChange={(e) => {
                                setToken(e.target.value);
                                setError('');
                            }}
                            placeholder="Enter secret token..."
                            autoFocus
                        />
                        {error && (
                            <p className="mt-2 text-sm text-red-600">{error}</p>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                        Sign In
                        <ArrowRight size={18} />
                    </button>
                    <div className="text-center pt-4 border-t border-gray-200">
                        <a href="/" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
                            Return to Homepage
                        </a>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;

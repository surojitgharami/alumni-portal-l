import React, { useState } from 'react';
import { 
  Trophy, Send, AlertCircle, Award, BookOpen, 
  Briefcase, Rocket, Star, Loader2, CheckCircle2, X 
} from 'lucide-react';
import axios from 'axios';

export default function AchievementSubmission() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('award');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      await axios.post(
        `${BACKEND_URL}/api/alumni/achievements`,
        { title, description, category },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      setMessage('Achievement submitted successfully!');
      setTitle('');
      setDescription('');
      setCategory('award');
      
      // Clear success message after 5 seconds
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit achievement');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'award', label: 'Award', icon: Trophy },
    { id: 'publication', label: 'Publication', icon: BookOpen },
    { id: 'promotion', label: 'Promotion', icon: Briefcase },
    { id: 'startup', label: 'Startup', icon: Rocket },
    { id: 'other', label: 'Other', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-sky-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        
        {/* Page Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900">Share Your Success</h1>
          <p className="text-slate-500 mt-2">Celebrating milestones with the alumni community</p>
        </div>

        <div className="bg-white rounded-[2rem] shadow-xl shadow-sky-100 border border-sky-100 overflow-hidden relative">
          
          {/* Decorative Gradient Header */}
          <div className="bg-gradient-to-r from-sky-500 to-blue-600 p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl shadow-inner border border-white/10">
                <Award className="w-8 h-8 text-yellow-300 drop-shadow-sm" />
              </div>
              <div>
                <h2 className="text-xl font-bold">New Achievement</h2>
                <p className="text-sky-100 text-sm">What have you accomplished recently?</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Category Selection */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">Select Category</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                        category === cat.id
                          ? 'bg-sky-50 border-sky-500 text-sky-700 ring-2 ring-sky-200 ring-offset-1'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-sky-200 hover:bg-sky-50/50'
                      }`}
                    >
                      <cat.icon className={`w-6 h-6 mb-2 ${category === cat.id ? 'text-sky-600' : 'text-slate-400'}`} />
                      <span className="text-xs font-semibold">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Achievement Title <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none placeholder:text-slate-400"
                  placeholder="e.g. Received 'Best Innovator' Award"
                />
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Description <span className="text-red-500">*</span></label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full px-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-sky-500 focus:bg-white focus:border-transparent transition-all outline-none resize-none placeholder:text-slate-400"
                  placeholder="Share the details of your achievement..."
                />
              </div>

              {/* Feedback Messages */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600 animate-in slide-in-from-top-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                     <h4 className="text-sm font-bold">Submission Failed</h4>
                     <p className="text-sm opacity-90">{error}</p>
                  </div>
                  <button type="button" onClick={() => setError('')} className="text-red-400 hover:text-red-700"><X size={16} /></button>
                </div>
              )}

              {message && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-3 text-emerald-700 animate-in slide-in-from-top-2">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                     <h4 className="text-sm font-bold">Success!</h4>
                     <p className="text-sm opacity-90">{message}</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {loading ? 'Submitting...' : 'Submit Achievement'}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-sky-50 text-center">
              <p className="text-xs text-slate-400 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400" />
                Submissions are reviewed by faculty before publishing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { User } from 'lucide-react';

export default function RegistrationForm({ onSubmit, loading = false }) {
  const [form, setForm] = useState({
    full_name: '',
    college_name: '',
    email: '',
    team_name: '',
  });

  const isValid = form.full_name.trim() && form.college_name.trim() && form.email.trim();

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid || loading) return;
    onSubmit && onSubmit({
      full_name: form.full_name.trim(),
      college_name: form.college_name.trim(),
      email: form.email.trim(),
      team_name: form.team_name.trim() || null,
    });
  };

  return (
    <div className="bg-[#1a1a24] border border-quiz-purple-500 rounded-2xl p-8 w-full max-w-md mx-auto">
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-quiz-purple-600/30 flex items-center justify-center">
          <User className="w-6 h-6 text-quiz-purple-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Join the Quiz</h2>
          <p className="text-gray-400 text-sm">Enter your details to participate</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-400 text-sm mb-1">
            Full Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            required
            value={form.full_name}
            onChange={handleChange('full_name')}
            className="w-full bg-quiz-dark text-white border border-quiz-purple-400/50 focus:border-quiz-purple-500 rounded-lg px-4 py-3 outline-none transition-colors placeholder-gray-600"
            placeholder="Your full name"
          />
        </div>

        <div>
          <label className="block text-gray-400 text-sm mb-1">
            College Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            required
            value={form.college_name}
            onChange={handleChange('college_name')}
            className="w-full bg-quiz-dark text-white border border-quiz-purple-400/50 focus:border-quiz-purple-500 rounded-lg px-4 py-3 outline-none transition-colors placeholder-gray-600"
            placeholder="Your college/university"
          />
        </div>

        <div>
          <label className="block text-gray-400 text-sm mb-1">
            Email Address <span className="text-red-400">*</span>
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={handleChange('email')}
            className="w-full bg-quiz-dark text-white border border-quiz-purple-400/50 focus:border-quiz-purple-500 rounded-lg px-4 py-3 outline-none transition-colors placeholder-gray-600"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block text-gray-400 text-sm mb-1">
            Team Name{' '}
            <span className="text-gray-600 text-xs">(optional)</span>
          </label>
          <input
            type="text"
            value={form.team_name}
            onChange={handleChange('team_name')}
            className="w-full bg-quiz-dark text-white border border-quiz-purple-400/50 focus:border-quiz-purple-500 rounded-lg px-4 py-3 outline-none transition-colors placeholder-gray-600"
            placeholder="Your team name"
          />
        </div>

        <button
          type="submit"
          disabled={!isValid || loading}
          className="w-full bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-6 py-4 rounded-xl font-bold text-lg mt-2 hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Registering...
            </span>
          ) : (
            'Join Quiz'
          )}
        </button>
      </form>
    </div>
  );
}

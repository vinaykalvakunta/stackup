import { useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';

const EMPTY_FORM = {
  question_text: '',
  meme_image_url: '',
  options: ['', '', '', ''],
  correct_option_index: 0,
  is_bonus: false,
  points: 10,
  time_limit_seconds: 30,
  question_order: 1,
};

export default function QuestionManager({ questions = [], onCreate, onUpdate, onDelete }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (question) => {
    setEditingId(question.id);
    setForm({
      question_text: question.question_text || '',
      meme_image_url: question.meme_image_url || '',
      options: Array.isArray(question.options) ? [...question.options] : ['', '', '', ''],
      correct_option_index: question.correct_option_index ?? 0,
      is_bonus: question.is_bonus ?? false,
      points: question.points ?? 10,
      time_limit_seconds: question.time_limit_seconds ?? 30,
      question_order: question.question_order ?? 1,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...form.options];
    newOptions[index] = value;
    setForm((f) => ({ ...f, options: newOptions }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      onUpdate && onUpdate(editingId, form);
    } else {
      onCreate && onCreate(form);
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this question?')) {
      onDelete && onDelete(id);
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Questions</h2>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-quiz-purple-600 hover:bg-quiz-purple-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          Create New Question
        </button>
      </div>

      {/* Questions table */}
      <div className="overflow-x-auto rounded-xl border border-gray-700">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1a1a24] text-gray-400 text-sm">
              <th className="px-4 py-3 text-left">#</th>
              <th className="px-4 py-3 text-left">Question</th>
              <th className="px-4 py-3 text-center">Bonus</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {questions.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-500">
                  No questions yet. Create your first question!
                </td>
              </tr>
            )}
            {questions.map((q) => (
              <tr
                key={q.id}
                className="border-t border-gray-700 hover:bg-[#1a1a24] transition-colors"
              >
                <td className="px-4 py-3 text-gray-400 font-mono text-sm">
                  {q.question_order}
                </td>
                <td className="px-4 py-3 text-white max-w-xs truncate">
                  {q.question_text}
                </td>
                <td className="px-4 py-3 text-center">
                  {q.is_bonus ? (
                    <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-1 rounded-full">
                      Bonus
                    </span>
                  ) : (
                    <span className="text-gray-600 text-xs">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(q)}
                      className="p-2 text-gray-400 hover:text-quiz-purple-400 hover:bg-quiz-purple-500/10 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && closeModal()}
        >
          <div className="bg-quiz-dark border border-quiz-purple-500 rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-6">
              {editingId ? 'Edit Question' : 'Create New Question'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-gray-400 text-sm mb-1">Question Text *</label>
                <textarea
                  required
                  value={form.question_text}
                  onChange={(e) => setForm((f) => ({ ...f, question_text: e.target.value }))}
                  rows={3}
                  className="w-full bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none resize-none"
                  placeholder="Enter your question..."
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1">Meme Image URL</label>
                <input
                  type="text"
                  value={form.meme_image_url}
                  onChange={(e) => setForm((f) => ({ ...f, meme_image_url: e.target.value }))}
                  className="w-full bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Answer Options *</label>
                {form.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2 mb-2">
                    <span className="text-gray-500 text-sm w-6">{idx + 1}.</span>
                    <input
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      className="flex-1 bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
                      placeholder={`Option ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1">Correct Answer *</label>
                <select
                  value={form.correct_option_index}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, correct_option_index: Number(e.target.value) }))
                  }
                  className="w-full bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
                >
                  {[0, 1, 2, 3].map((idx) => (
                    <option key={idx} value={idx}>
                      Option {idx + 1}: {form.options[idx] || '(empty)'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Points</label>
                  <input
                    type="number"
                    min={1}
                    value={form.points}
                    onChange={(e) => setForm((f) => ({ ...f, points: Number(e.target.value) }))}
                    className="w-full bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Time Limit (s)</label>
                  <input
                    type="number"
                    min={5}
                    value={form.time_limit_seconds}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, time_limit_seconds: Number(e.target.value) }))
                    }
                    className="w-full bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Order</label>
                  <input
                    type="number"
                    min={1}
                    value={form.question_order}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, question_order: Number(e.target.value) }))
                    }
                    className="w-full bg-[#0a0a0f] text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_bonus"
                  checked={form.is_bonus}
                  onChange={(e) => setForm((f) => ({ ...f, is_bonus: e.target.checked }))}
                  className="w-4 h-4 accent-purple-500"
                />
                <label htmlFor="is_bonus" className="text-gray-300 text-sm">
                  Bonus question (20 points)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2 rounded-lg text-gray-400 hover:text-white border border-gray-600 hover:border-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-quiz-purple-600 hover:bg-quiz-purple-700 text-white font-medium transition-colors"
                >
                  {editingId ? 'Update Question' : 'Create Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

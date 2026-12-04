import { Check, X } from 'lucide-react';

const BUTTON_COLORS = [
  'bg-purple-500 hover:bg-purple-600',
  'bg-pink-500 hover:bg-pink-600',
  'bg-cyan-500 hover:bg-cyan-600',
  'bg-orange-500 hover:bg-orange-600',
];

export default function AnswerButtons({
  options = [],
  onSelect,
  selectedIndex = null,
  disabled = false,
  correctIndex = null,
}) {
  const getButtonClasses = (index) => {
    const base = `
      relative w-full p-5 rounded-xl text-white font-bold text-lg
      flex items-center justify-between gap-3
      transition-all duration-200
      ${disabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:scale-105 active:scale-95'}
    `;

    const colorClass = BUTTON_COLORS[index % 4];

    let extraClasses = '';

    if (selectedIndex === index) {
      extraClasses += ' ring-4 ring-white ring-offset-2 ring-offset-transparent';
    }

    if (correctIndex !== null) {
      if (correctIndex === index) {
        extraClasses += ' ring-4 ring-green-400 border-4 border-green-400';
      } else if (selectedIndex === index && index !== correctIndex) {
        extraClasses += ' ring-4 ring-red-500 border-4 border-red-500 opacity-90';
      }
    }

    return `${base} ${colorClass} ${extraClasses}`;
  };

  const getTrailingIcon = (index) => {
    if (correctIndex === null) return null;

    if (correctIndex === index) {
      return <Check className="w-6 h-6 text-white flex-shrink-0" />;
    }

    if (selectedIndex === index && index !== correctIndex) {
      return <X className="w-6 h-6 text-white flex-shrink-0" />;
    }

    return null;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
      {options.map((option, index) => (
        <button
          key={index}
          onClick={() => !disabled && onSelect && onSelect(index)}
          disabled={disabled}
          className={getButtonClasses(index)}
        >
          <span className="flex-1 text-left">{option}</span>
          {getTrailingIcon(index)}
        </button>
      ))}
    </div>
  );
}

import { motion } from 'framer-motion';
import { MEDAL_COLORS } from '../utils/scoring';

export default function Leaderboard({ leaderboard = [], limit = 10 }) {
  const displayList = leaderboard.slice(0, limit);

  const getRankDisplay = (index) => {
    if (index < 3) {
      return (
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg text-white"
          style={{ backgroundColor: MEDAL_COLORS[index] }}
        >
          {index + 1}
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg bg-gray-700 text-white">
        {index + 1}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {displayList.map((participant, index) => (
          <motion.div
            key={participant.id}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`bg-[#1a1a24] rounded-lg px-6 py-3 flex items-center gap-4 ${
              index < 3 ? 'border-2 border-transparent bg-gradient-to-r from-quiz-purple-600/20 to-quiz-pink/20' : ''
            }`}
            style={
              index < 3
                ? {
                    borderImage: 'linear-gradient(to right, #8b5cf6, #ec4899) 1',
                  }
                : {}
            }
          >
            {getRankDisplay(index)}
            <div className="flex-1 min-w-0">
              <div className="text-white font-bold text-lg truncate">
                {participant.full_name}
              </div>
              <div className="text-gray-400 text-sm truncate">
                {participant.college_name}
              </div>
            </div>
            <div className="text-quiz-purple-500 font-bold text-2xl">
              {participant.total_score}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { MEDAL_COLORS } from '../utils/scoring';

export default function WinnersPodium({ topThree = [] }) {
  if (topThree.length === 0) {
    return (
      <div className="text-center text-gray-500 py-12">
        <p>No winners to display</p>
      </div>
    );
  }

  // Reorder for podium display: [2nd (index 1), 1st (index 0), 3rd (index 2)]
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);
  const positions = [2, 1, 3]; // For rank display

  const getPodiumHeight = (rank) => {
    if (rank === 1) return 'h-80';
    if (rank === 2) return 'h-64';
    return 'h-52';
  };

  const getPodiumGradient = (rank) => {
    if (rank === 1) return 'from-yellow-400 to-yellow-600';
    if (rank === 2) return 'from-gray-300 to-gray-500';
    return 'from-orange-400 to-orange-600';
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-8">
      {/* Header with animated title */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-12"
      >
        <div className="flex items-center justify-center gap-4 mb-4">
          <Trophy className="w-16 h-16 text-yellow-400" />
          <h1 className="text-5xl font-bold bg-gradient-to-r from-quiz-purple-400 via-quiz-pink to-yellow-400 bg-clip-text text-transparent">
            AWS Goodies Winners!
          </h1>
          <Trophy className="w-16 h-16 text-yellow-400" />
        </div>
        <p className="text-gray-400 text-lg">
          Congratulations to our top 3 participants! 🎉
        </p>
      </motion.div>

      {/* Confetti effect */}
      <motion.div
        className="fixed inset-0 pointer-events-none z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 rounded-full"
            style={{
              backgroundColor: ['#8b5cf6', '#ec4899', '#06b6d4', '#f59e0b'][i % 4],
              left: `${Math.random() * 100}%`,
              top: `-5%`,
            }}
            animate={{
              y: [0, window.innerHeight + 50],
              x: [0, (Math.random() - 0.5) * 200],
              rotate: [0, 360],
              opacity: [1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </motion.div>

      {/* Podium */}
      <div className="flex items-end justify-center gap-6 relative z-10">
        {podiumOrder.map((winner, displayIndex) => {
          if (!winner) return null;

          const rank = positions[displayIndex];
          const actualIndex = topThree.findIndex((w) => w?.id === winner.id);

          return (
            <motion.div
              key={winner.id}
              initial={{ scale: 0, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              transition={{
                type: 'spring',
                bounce: 0.5,
                duration: 0.8,
                delay: displayIndex * 0.3,
              }}
              className="flex flex-col items-center"
            >
              {/* Winner card */}
              <motion.div
                className="bg-[#1a1a24] rounded-xl p-6 mb-4 shadow-2xl border-4 w-64"
                style={{
                  borderColor: MEDAL_COLORS[actualIndex],
                }}
                whileHover={{ scale: 1.05 }}
              >
                {/* Medal */}
                <div className="flex justify-center mb-3">
                  <motion.div
                    className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl text-white shadow-lg"
                    style={{ backgroundColor: MEDAL_COLORS[actualIndex] }}
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
                  >
                    {rank}
                  </motion.div>
                </div>

                {/* Winner info */}
                <div className="text-center">
                  <h3 className="text-white font-bold text-xl mb-1 truncate">
                    {winner.full_name}
                  </h3>
                  <p className="text-gray-400 text-sm mb-2 truncate">
                    {winner.college_name}
                  </p>
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <p className="text-quiz-purple-400 font-bold text-3xl">
                      {winner.total_score}
                    </p>
                    <p className="text-gray-500 text-xs">points</p>
                  </div>
                </div>
              </motion.div>

              {/* Podium block */}
              <motion.div
                className={`w-64 ${getPodiumHeight(rank)} bg-gradient-to-b ${getPodiumGradient(
                  rank
                )} rounded-t-xl flex items-center justify-center shadow-2xl`}
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                transition={{ duration: 0.6, delay: 0.3 + displayIndex * 0.3 }}
              >
                <span className="text-white/30 font-bold text-6xl">{rank}</span>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
        className="text-center mt-12"
      >
        <p className="text-gray-400 text-lg">
          🎁 Each winner will receive exclusive AWS goodies! 🎁
        </p>
      </motion.div>
    </div>
  );
}

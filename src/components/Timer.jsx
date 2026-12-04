import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

export default function Timer({ endsAt, onExpire }) {
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (!endsAt) {
      setRemainingSeconds(0);
      return;
    }

    const updateTimer = () => {
      const now = Date.now();
      const end = new Date(endsAt).getTime();
      const diff = Math.max(0, Math.floor((end - now) / 1000));
      
      setRemainingSeconds(diff);

      if (diff === 0 && onExpire) {
        onExpire();
      }
    };

    // Update immediately
    updateTimer();

    // Then update every second
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [endsAt, onExpire]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const displayTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isLowTime = remainingSeconds <= 10 && remainingSeconds > 0;

  return (
    <div className="flex items-center justify-center gap-4">
      <Clock className={`w-12 h-12 ${isLowTime ? 'text-red-500' : 'text-quiz-purple-500'}`} />
      <div
        className={`text-6xl font-bold ${
          isLowTime ? 'text-red-500 animate-pulse' : 'text-quiz-purple-500'
        }`}
      >
        {displayTime}
      </div>
    </div>
  );
}

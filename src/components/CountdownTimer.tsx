import { useState, useEffect } from "react";

interface CountdownTimerProps {
  unlockDate: Date;
  className?: string;
}

export function CountdownTimer({ unlockDate, className = "" }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const unlockTime = unlockDate.getTime();
      const timeDiff = unlockTime - now;

      if (timeDiff <= 0) {
        setTimeLeft("0d 0h 0m 0s");
        setIsExpired(true);
        return;
      }

      const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      setIsExpired(false);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [unlockDate]);

  return (
    <div className={`text-center ${className}`}>
      <h3 className="text-sm font-medium text-muted-foreground mb-2">
        {isExpired ? "Unlocked!" : "Time until unlock:"}
      </h3>
      <div className={`text-xl font-mono font-bold tracking-wider ${
        isExpired ? 'text-success' : 'text-foreground'
      }`}>
        {timeLeft}
      </div>
    </div>
  );
}
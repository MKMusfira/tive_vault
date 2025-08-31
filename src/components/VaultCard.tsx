import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, Target, TrendingUp, ArrowUpRight, Lock } from "lucide-react";
import { useEffect, useState } from "react";

interface VaultData {
  id: string;
  targetAmount: number;
  depositedAmount: number;
  unlockDate: Date;
  status: 'locked' | 'available' | 'completed';
}

interface VaultCardProps {
  vault: VaultData;
  onDeposit: (vaultId: string) => void;
  onWithdraw: (vaultId: string) => void;
}

export function VaultCard({ vault, onDeposit, onWithdraw }: VaultCardProps) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isUrgent, setIsUrgent] = useState(false);

  const progress = (vault.depositedAmount / vault.targetAmount) * 100;
  const targetReached = vault.depositedAmount >= vault.targetAmount;
  const isUnlocked = new Date() >= vault.unlockDate;

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const unlockTime = vault.unlockDate.getTime();
      const timeDiff = unlockTime - now;

      if (timeDiff <= 0) {
        setTimeLeft("Unlocked");
        setIsUrgent(false);
        return;
      }

      const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      // Mark as urgent if less than 24 hours left
      setIsUrgent(timeDiff < 24 * 60 * 60 * 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [vault.unlockDate]);

  const getStatusBadge = () => {
    if (isUnlocked) {
      return <Badge className="bg-gradient-success">Unlocked</Badge>;
    }
    if (targetReached) {
      return <Badge className="bg-gradient-warning">Target Reached</Badge>;
    }
    return <Badge variant="outline">In Progress</Badge>;
  };

  const getWithdrawButtonState = () => {
    if (isUnlocked) {
      return { disabled: false, text: "Withdraw", variant: "success" as const };
    }
    if (targetReached) {
      return { disabled: false, text: "Early Withdraw (20% Penalty)", variant: "warning" as const };
    }
    return { disabled: true, text: "Locked", variant: "outline" as const };
  };

  const withdrawButton = getWithdrawButtonState();

  return (
    <div className="group bg-card border border-card-border rounded-xl p-6 shadow-vault hover:shadow-glow transition-all duration-300 hover:scale-[1.02] animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-primary rounded-lg">
            <Lock className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-card-foreground">Vault #{vault.id}</h3>
            <p className="text-sm text-muted-foreground">
              {vault.unlockDate.toLocaleDateString()}
            </p>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Amount Display */}
      <div className="mb-6">
        <div className="flex items-baseline justify-between mb-2">
          <div className="flex items-center space-x-2">
            <Target className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Target:</span>
            <span className="font-bold text-lg">{vault.targetAmount} ETH</span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">
              {vault.depositedAmount} ETH
            </div>
            <div className="text-xs text-muted-foreground">
              {progress.toFixed(1)}% complete
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <Progress 
          value={progress} 
          className="h-3 bg-secondary"
        />
      </div>

      {/* Countdown Timer */}
      <div className="mb-6 p-4 bg-gradient-subtle rounded-lg border border-card-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className={`w-4 h-4 ${isUrgent ? 'text-warning' : 'text-primary'}`} />
            <span className="text-sm text-muted-foreground">
              {isUnlocked ? "Available for withdrawal" : "Unlocks in:"}
            </span>
          </div>
          <div className={`font-mono font-bold ${
            isUnlocked ? 'text-success' : isUrgent ? 'text-warning' : 'text-primary'
          }`}>
            {timeLeft}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button 
          onClick={() => onDeposit(vault.id)}
          variant="outline"
          className="flex-1"
          disabled={targetReached}
        >
          <TrendingUp className="w-4 h-4" />
          Deposit
        </Button>
        <Button 
          onClick={() => onWithdraw(vault.id)}
          variant={withdrawButton.variant}
          className="flex-1"
          disabled={withdrawButton.disabled}
        >
          <ArrowUpRight className="w-4 h-4" />
          {withdrawButton.text}
        </Button>
      </div>
    </div>
  );
}
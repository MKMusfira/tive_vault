import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, Wallet } from "lucide-react";

interface VaultAmountSliderProps {
  onAmountChange: (amount: number) => void;
  maxAmount?: number;
  className?: string;
}

export function VaultAmountSlider({ 
  onAmountChange, 
  maxAmount = 10, 
  className 
}: VaultAmountSliderProps) {
  const [amount, setAmount] = useState([1.0]);
  const [estimatedUSD, setEstimatedUSD] = useState(2500);

  const handleAmountChange = (value: number[]) => {
    const newAmount = value[0];
    setAmount(value);
    setEstimatedUSD(newAmount * 2500); // Assuming 1 ETH = $2500
    onAmountChange(newAmount);
  };

  const getRiskLevel = (amount: number) => {
    if (amount <= 2) return { level: "Low", color: "success" };
    if (amount <= 5) return { level: "Medium", color: "warning" };
    return { level: "High", color: "destructive" };
  };

  const riskInfo = getRiskLevel(amount[0]);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          Set Vault Amount
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Amount Slider */}
        <div className="space-y-4">
          <Slider
            label="Target Amount"
            valueLabel={`${amount[0]} ETH`}
            min={0.1}
            max={maxAmount}
            step={0.1}
            defaultValue={amount}
            onValueChange={handleAmountChange}
            className="w-full"
          />
          
          {/* Amount Display */}
          <div className="text-center p-4 bg-gradient-subtle rounded-lg border border-card-border">
            <div className="text-3xl font-bold text-primary mb-2">
              {amount[0]} ETH
            </div>
            <div className="text-lg text-muted-foreground">
              ≈ ${estimatedUSD.toLocaleString()} USD
            </div>
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-foreground">Risk Assessment</h4>
          <div className="flex items-center justify-between p-3 bg-card border border-border rounded-lg">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Risk Level:</span>
            </div>
            <Badge 
              variant={riskInfo.color as any}
              className="capitalize"
            >
              {riskInfo.level}
            </Badge>
          </div>
        </div>

        {/* Savings Tips */}
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-foreground">Savings Tips</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
              <span>Start with smaller amounts to build confidence</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
              <span>Consider your monthly income when setting targets</span>
            </div>
            <div className="flex items-start gap-2">
              <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
              <span>Emergency funds should be 3-6 months of expenses</span>
            </div>
          </div>
        </div>

        {/* Account Balance Check */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 text-blue-800">
            <Wallet className="w-4 h-4" />
            <span className="text-sm font-medium">Account Balance Check</span>
          </div>
          <p className="text-xs text-blue-600 mt-1">
            Ensure you have sufficient ETH balance for vault creation and gas fees
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

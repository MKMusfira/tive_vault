import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Info, Target, Clock, Loader2, Wallet, LogOut, Copy } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useWallet } from "@/contexts/WalletContext";
import { useToast } from "@/hooks/use-toast";
import { ethers } from "ethers";
import { VaultAmountSlider } from "./VaultAmountSlider";

interface CreateVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateVault: (targetAmount: number, unlockDate: Date) => void;
}

export function CreateVaultModal({ isOpen, onClose, onCreateVault }: CreateVaultModalProps) {
  const [targetAmount, setTargetAmount] = useState(1.0);
  const [unlockDate, setUnlockDate] = useState<Date | undefined>();
  const [errors, setErrors] = useState<{ date?: string }>({});
  const [isCreating, setIsCreating] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [useSlider, setUseSlider] = useState(true);
  
  const { getContract, isConnected, balance, connectWallet, disconnectWallet, walletAddress } = useWallet();
  const { toast } = useToast();

  const validateForm = () => {
    const newErrors: { date?: string } = {};
    
    if (!unlockDate) {
      newErrors.date = "Please select an unlock date";
    } else if (unlockDate <= new Date(Date.now() + 24 * 60 * 60 * 1000)) {
      newErrors.date = "Unlock date must be at least 24 hours from now";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAmountChange = (amount: number) => {
    setTargetAmount(amount);
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
      toast({
        title: "Wallet Connected!",
        description: "You can now create your vault",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Please try connecting your wallet again",
        variant: "destructive"
      });
    }
  };

  const handleDisconnectWallet = () => {
    disconnectWallet();
    onClose();
    toast({
      title: "Wallet Disconnected",
      description: "You have been disconnected from your wallet",
    });
  };

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to create a vault",
        variant: "destructive"
      });
      return;
    }
    
    if (!validateForm()) return;
    
    setIsCreating(true);
    setTxHash(null);
    
    try {
      const contract = await getContract();
      
      // Convert ETH to Wei
      const targetAmountWei = ethers.parseEther(targetAmount.toString());
      
      // Convert date to Unix timestamp
      const unlockTimestamp = Math.floor(unlockDate!.getTime() / 1000);
      
      // Create vault label
      const vaultLabel = `Vault_${Date.now()}`;
      
      toast({
        title: "Preparing Transaction",
        description: "Please check MetaMask to sign the transaction",
      });
      
      // Call smart contract - this will trigger MetaMask popup
      const tx = await contract.createVault(targetAmountWei, unlockTimestamp, vaultLabel);
      setTxHash(tx.hash);
      
      toast({
        title: "Transaction Submitted",
        description: "Creating your vault... Please wait for confirmation.",
      });
      
      // Wait for transaction confirmation
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        toast({
          title: "Vault Created Successfully!",
          description: `Your vault has been created with target of ${targetAmount} ETH`,
        });
        
        // Call the parent callback
        onCreateVault(targetAmount, unlockDate!);
        
        // Reset form and close modal
        setTargetAmount(1.0);
        setUnlockDate(undefined);
        setErrors({});
        setTxHash(null);
        onClose();
      } else {
        throw new Error("Transaction failed");
      }
      
    } catch (error: any) {
      console.error('Error creating vault:', error);
      
      let errorMessage = "Failed to create vault. Please try again.";
      if (error.code === 4001) {
        errorMessage = "Transaction was rejected by user in MetaMask.";
      } else if (error.message?.includes("insufficient funds")) {
        errorMessage = "Insufficient funds to create vault.";
      } else if (error.message?.includes("user rejected")) {
        errorMessage = "Transaction was rejected in MetaMask.";
      } else if (error.message?.includes("MetaMask")) {
        errorMessage = "MetaMask transaction failed. Please try again.";
      }
      
      toast({
        title: "Vault Creation Failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const estimatedUsdValue = (targetAmount * 2500).toLocaleString();
  const maxAmount = balance ? parseFloat(balance) : 10;

  // If wallet is not connected, show connection prompt
  if (!isConnected) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px] bg-card border-card-border">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 p-3 bg-gradient-primary rounded-full w-fit">
              <Wallet className="w-6 h-6 text-primary-foreground" />
            </div>
            <DialogTitle className="text-2xl font-bold">Connect Wallet First</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              You need to connect your MetaMask wallet to create a vault
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center space-y-6 py-8">
            <div className="p-6 bg-gradient-subtle border border-card-border rounded-lg">
              <Wallet className="w-16 h-16 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">MetaMask Required</h3>
              <p className="text-muted-foreground mb-4">
                To create a vault, you must first connect your MetaMask wallet. 
                This ensures secure transaction signing and vault creation.
              </p>
              <Button 
                onClick={handleConnectWallet}
                variant="vault"
                size="lg"
                className="w-full"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Connect MetaMask
              </Button>
            </div>
            
            <Button 
              onClick={onClose}
              variant="outline"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-card border-card-border max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-gradient-primary rounded-full w-fit">
            <Target className="w-6 h-6 text-primary-foreground" />
          </div>
          <DialogTitle className="text-2xl font-bold">Create New Vault</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Set your savings goal and lock-in period to build financial discipline
          </DialogDescription>
        </DialogHeader>

        {/* Wallet Info Section */}
        <div className="p-4 bg-gradient-subtle border border-card-border rounded-lg mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-foreground">Connected Wallet</h4>
            <Button
              onClick={handleDisconnectWallet}
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Disconnect
            </Button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Address:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm bg-background px-2 py-1 rounded border">
                  {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
                </span>
                <Button
                  onClick={copyAddress}
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Balance:</span>
              <span className="font-semibold text-foreground">
                {balance ? `${balance} ETH` : 'Loading...'}
              </span>
            </div>
          </div>
        </div>

        {txHash && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6">
            <p className="text-blue-800 text-sm">
              Transaction submitted! Hash: {txHash.slice(0, 10)}...{txHash.slice(-8)}
            </p>
            <p className="text-blue-600 text-xs mt-1">
              Waiting for confirmation...
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Amount Selection Method</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={useSlider ? "default" : "outline"}
                  size="sm"
                  onClick={() => setUseSlider(true)}
                >
                  Slider
                </Button>
                <Button
                  type="button"
                  variant={!useSlider ? "default" : "outline"}
                  size="sm"
                  onClick={() => setUseSlider(false)}
                >
                  Manual Input
                </Button>
              </div>
            </div>

            {useSlider ? (
              <VaultAmountSlider
                onAmountChange={handleAmountChange}
                maxAmount={maxAmount}
              />
            ) : (
              <div className="space-y-2">
                <Label htmlFor="target-amount" className="text-sm font-medium">
                  Target Amount (ETH)
                </Label>
                <div className="relative">
                  <Input
                    id="target-amount"
                    type="number"
                    step="0.1"
                    placeholder="1.5"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(parseFloat(e.target.value) || 0)}
                    className="pr-20 text-lg font-medium"
                    disabled={isCreating}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    ETH
                  </div>
                </div>
                {targetAmount > 0 && (
                  <div className="text-sm text-muted-foreground">
                    ≈ ${estimatedUsdValue} USD (estimated)
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Unlock Date */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Unlock Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !unlockDate && "text-muted-foreground",
                    errors.date && "border-destructive"
                  )}
                  disabled={isCreating}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {unlockDate ? format(unlockDate, "PPP") : "Select unlock date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={unlockDate}
                  onSelect={setUnlockDate}
                  disabled={(date) => date <= new Date(Date.now() + 24 * 60 * 60 * 1000)}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            {errors.date && (
              <p className="text-sm text-destructive">{errors.date}</p>
            )}
          </div>

          {/* Info Box */}
          <div className="p-4 bg-gradient-subtle border border-card-border rounded-lg">
            <div className="flex items-start space-x-3">
              <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">How it works:</p>
                <ul className="space-y-1 text-xs">
                  <li>• Deposit gradually until you reach your target</li>
                  <li>• Withdraw penalty-free after the unlock date</li>
                  <li>• Early withdrawal (target reached) incurs 20% penalty</li>
                  <li>• Funds are secured in a smart contract</li>
                  <li>• MetaMask will popup to sign the transaction</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="vault"
              className="flex-1"
              disabled={isCreating}
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Vault...
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 mr-2" />
                  Create Vault (Sign in MetaMask)
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
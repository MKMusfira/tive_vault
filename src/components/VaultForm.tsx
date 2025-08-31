import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, PlusCircle, Wallet, LogOut, Copy, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/contexts/WalletContext";
import { ethers } from "ethers";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface VaultFormProps {
  onVaultCreated: (vault: {
    name: string;
    amount: number;
    unlockDate: Date;
    type: string;
  }) => void;
}

export function VaultForm({ onVaultCreated }: VaultFormProps) {
  const [formData, setFormData] = useState({
    vaultName: "",
    amount: "",
    unlockDate: "",
    unlockTime: "",
    vaultType: "personal"
  });
  const [isCreating, setIsCreating] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [isWalletErrorOpen, setIsWalletErrorOpen] = useState(false);
  
  const { toast } = useToast();
  const { isConnected, connectWallet, disconnectWallet, balance, walletAddress, getContract, refreshBalance } = useWallet();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
      setIsWalletErrorOpen(false);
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

  const handleRefreshBalance = async () => {
    try {
      await refreshBalance();
      toast({
        title: "Balance Refreshed",
        description: "Wallet balance has been updated",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh balance",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      setIsWalletErrorOpen(true);
      return;
    }

    // Validate form
    if (!formData.vaultName || !formData.amount || !formData.unlockDate || !formData.unlockTime) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    // Combine date and time
    const unlockDateTime = new Date(`${formData.unlockDate}T${formData.unlockTime}`);
    const now = new Date();

    if (unlockDateTime <= now) {
      toast({
        title: "Invalid Date",
        description: "Please select a future date and time",
        variant: "destructive"
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Amount must be greater than 0",
        variant: "destructive"
      });
      return;
    }

    setIsCreating(true);
    setTxHash(null);

    try {
      const contract = await getContract();
      
      // Convert USD amount to ETH (assuming 1 ETH = $2500)
      const ethAmount = amount / 2500;
      const ethAmountWei = ethers.parseEther(ethAmount.toString());
      
      // Convert date to Unix timestamp
      const unlockTimestamp = Math.floor(unlockDateTime.getTime() / 1000);
      
      // Create vault label
      const vaultLabel = `${formData.vaultType}_${formData.vaultName}_${Date.now()}`;
      
      toast({
        title: "Preparing Transaction",
        description: "Please check MetaMask to sign the transaction",
      });
      
      // Call smart contract - this will trigger MetaMask popup
      const tx = await contract.createVault(ethAmountWei, unlockTimestamp, vaultLabel);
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
          description: `Vault "${formData.vaultName}" created with $${amount}. Unlock timestamp: ${unlockTimestamp}`,
        });
        
        // Call the parent callback
        onVaultCreated({
          name: formData.vaultName,
          amount: amount,
          unlockDate: unlockDateTime,
          type: formData.vaultType
        });

        // Reset form
        setFormData({
          vaultName: "",
          amount: "",
          unlockDate: "",
          unlockTime: "",
          vaultType: "personal"
        });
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

  // Set minimum date to today
  const today = new Date();
  const formattedToday = today.toISOString().split('T')[0];

  // If wallet is not connected, show connection prompt
  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Wallet className="w-5 h-5" />
            Connect Wallet to Create Vault
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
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
          
          {/* Debug Info */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-left">
            <h4 className="font-semibold text-blue-800 mb-2">Debug Information</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p><strong>MetaMask Installed:</strong> {typeof window !== 'undefined' && (window as any).ethereum ? 'Yes' : 'No'}</p>
              <p><strong>Connection Status:</strong> {isConnected ? 'Connected' : 'Not Connected'}</p>
              <p><strong>Wallet Address:</strong> {walletAddress || 'None'}</p>
              <p><strong>Balance:</strong> {balance || 'None'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <PlusCircle className="w-5 h-5" />
          Create New Time-Locked Vault
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Wallet Info Section */}
        <div className="p-4 bg-gradient-subtle border border-card-border rounded-lg mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-foreground">Connected Wallet</h4>
            <div className="flex gap-2">
              <Button
                onClick={handleRefreshBalance}
                variant="outline"
                size="sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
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
          <div className="space-y-2">
            <Label htmlFor="vaultName">Vault Name</Label>
            <Input
              id="vaultName"
              placeholder="Emergency Fund"
              value={formData.vaultName}
              onChange={(e) => handleInputChange("vaultName", e.target.value)}
              required
              disabled={isCreating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount to Lock ($)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                $
              </span>
              <Input
                id="amount"
                type="number"
                placeholder="1000.00"
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", e.target.value)}
                className="pl-8"
                required
                disabled={isCreating}
              />
            </div>
            {formData.amount && (
              <div className="text-sm text-muted-foreground">
                ≈ {(parseFloat(formData.amount) / 2500).toFixed(4)} ETH (estimated)
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unlockDate">Unlock Date</Label>
              <Input
                id="unlockDate"
                type="date"
                min={formattedToday}
                value={formData.unlockDate}
                onChange={(e) => handleInputChange("unlockDate", e.target.value)}
                required
                disabled={isCreating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unlockTime">Unlock Time</Label>
              <Input
                id="unlockTime"
                type="time"
                value={formData.unlockTime}
                onChange={(e) => handleInputChange("unlockTime", e.target.value)}
                required
                disabled={isCreating}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vaultType">Vault Type</Label>
            <Select 
              value={formData.vaultType} 
              onValueChange={(value) => handleInputChange("vaultType", value)}
              disabled={isCreating}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">Personal Savings</SelectItem>
                <SelectItem value="emergency">Emergency Fund</SelectItem>
                <SelectItem value="vacation">Vacation Fund</SelectItem>
                <SelectItem value="investment">Investment Lock-up</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            variant="vault" 
            className="w-full"
            disabled={isCreating}
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Vault...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 mr-2" />
                Create Vault (Sign in MetaMask)
              </>
            )}
          </Button>
        </form>
      </CardContent>

      {/* Wallet Connection Error Dialog */}
      <Dialog open={isWalletErrorOpen} onOpenChange={setIsWalletErrorOpen}>
        <DialogContent className="sm:max-w-[500px] bg-card border-card-border">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
              <AlertCircle className="w-6 h-6 text-destructive" />
            </div>
            <DialogTitle className="text-2xl font-bold">Wallet Not Connected</DialogTitle>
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
              onClick={() => setIsWalletErrorOpen(false)}
              variant="outline"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
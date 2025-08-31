import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VaultCard } from "./VaultCard";
import { CreateVaultModal } from "./CreateVaultModal";
import { CountdownTimer } from "./CountdownTimer";
import { Plus, TrendingUp, Target, Clock, Vault, Bell, Lock, AlertCircle, Wallet } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface VaultData {
  id: string;
  targetAmount: number;
  depositedAmount: number;
  unlockDate: Date;
  status: 'locked' | 'available' | 'completed';
  name?: string;
  type?: string;
}

interface VaultDashboardProps {
  vaults: VaultData[];
  onCreateVault: (targetAmount: number, unlockDate: Date) => void;
  onDeposit: (vaultId: string) => void;
  onWithdraw: (vaultId: string) => void;
}

export function VaultDashboard({ vaults, onCreateVault, onDeposit, onWithdraw }: VaultDashboardProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isWalletErrorOpen, setIsWalletErrorOpen] = useState(false);
  const { isConnected, connectWallet, balance, walletAddress } = useWallet();
  const { toast } = useToast();

  const totalSaved = vaults.reduce((sum, vault) => sum + vault.depositedAmount, 0);
  const totalTarget = vaults.reduce((sum, vault) => sum + vault.targetAmount, 0);
  const activeVaults = vaults.filter(vault => vault.status !== 'completed').length;
  const completedVaults = vaults.filter(vault => vault.status === 'completed').length;

  const handleCreateVault = (targetAmount: number, unlockDate: Date) => {
    onCreateVault(targetAmount, unlockDate);
    setIsCreateModalOpen(false);
  };

  const handleOpenCreateModal = () => {
    if (!isConnected) {
      // If wallet is not connected, show error popup
      setIsWalletErrorOpen(true);
    } else {
      // If wallet is already connected, open the modal directly
      setIsCreateModalOpen(true);
    }
  };

  const handleLockVault = (vaultId: string) => {
    if (!isConnected) {
      setIsWalletErrorOpen(true);
      return;
    }
    
    // Lock vault logic here
    toast({
      title: "Vault Locked",
      description: `Vault ${vaultId} has been locked successfully`,
    });
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
      setIsWalletErrorOpen(false);
      toast({
        title: "Wallet Connected!",
        description: "You can now create and manage vaults",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Please try connecting your wallet again",
        variant: "destructive"
      });
    }
  };

  // Convert to display format matching the HTML version
  const formatCurrency = (amount: number) => `$${(amount * 2500).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">My Vaults</h1>
        <div className="flex items-center gap-3">
          {/* Wallet Status Display */}
          {isConnected && (
            <div className="flex items-center gap-2 px-3 py-2 bg-gradient-subtle rounded-lg border border-card-border">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
              <span className="text-sm font-medium text-foreground">
                {balance ? `${balance} ETH` : 'Loading...'}
              </span>
            </div>
          )}
          <Button variant="outline" size="sm">
            <Bell className="w-4 h-4" />
            Notifications
          </Button>
        </div>
      </div>

      {/* Vault Cards in HTML Style */}
      <div className="space-y-6">
        {vaults.length > 0 ? (
          vaults.map((vault) => (
            <Card key={vault.id} className="bg-gradient-subtle border-card-border relative overflow-hidden">
              {/* Decorative SVG background */}
              <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-primary">
                  <path d="M3.5 5.5C3.5 4.11929 4.61929 3 6 3H18C19.3807 3 20.5 4.11929 20.5 5.5V18.5C20.5 19.8807 19.3807 21 18 21H6C4.61929 21 3.5 19.8807 3.5 18.5V5.5ZM11 10.5C11 9.67157 10.3284 9 9.5 9C8.67157 9 8 9.67157 8 10.5C8 11.3284 8.67157 12 9.5 12C10.3284 12 11 11.3284 11 10.5ZM6.5 15C6.5 14.1716 7.17157 13.5 8 13.5H16C16.8284 13.5 17.5 14.1716 17.5 15C17.5 15.8284 16.8284 16.5 16 16.5H8C7.17157 16.5 6.5 15.8284 6.5 15Z"/>
                </svg>
              </div>

              <CardContent className="p-6 relative z-10">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Vault Name:</span>
                    <span className="font-medium">{vault.name || `Vault #${vault.id}`}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="text-xl font-bold text-success">{formatCurrency(vault.depositedAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Unlock Date:</span>
                    <span className="font-medium">
                      {vault.unlockDate.toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Unix Timestamp:</span>
                    <span className="font-mono text-sm bg-black/5 px-2 py-1 rounded">
                      {Math.floor(vault.unlockDate.getTime() / 1000)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge 
                      className={
                        new Date() >= vault.unlockDate 
                          ? "bg-success/10 text-success border-success/30" 
                          : "bg-destructive/10 text-destructive border-destructive/30"
                      }
                    >
                      {new Date() >= vault.unlockDate ? "🔓 Unlocked" : "🔒 Locked"}
                    </Badge>
                  </div>
                </div>

                {/* Countdown Timer */}
                <div className="bg-dark text-white p-4 rounded-lg mb-4">
                  <CountdownTimer unlockDate={vault.unlockDate} />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  {isConnected ? (
                    <>
                      <Button
                        onClick={() => handleLockVault(vault.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Lock Vault
                      </Button>
                      <Button
                        onClick={() => onDeposit(vault.id)}
                        variant="default"
                        size="sm"
                        className="flex-1"
                      >
                        Deposit
                      </Button>
                      <Button
                        onClick={() => onWithdraw(vault.id)}
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                      >
                        Withdraw
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => setIsWalletErrorOpen(true)}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Connect Wallet to Manage
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-16">
            <div className="mx-auto mb-6 p-4 bg-gradient-subtle rounded-full w-fit">
              <Vault className="w-12 h-12 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No Vaults Yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first savings vault to start building financial discipline 
              with time-locked savings goals.
            </p>
            <Button 
              onClick={handleOpenCreateModal}
              variant="vault"
              size="lg"
            >
              <Plus className="w-5 h-5" />
              {isConnected ? "Create Your First Vault" : "Connect Wallet & Create Vault"}
            </Button>
          </div>
        )}
      </div>

      {/* Create Vault Modal */}
      <CreateVaultModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateVault={handleCreateVault}
      />

      {/* Wallet Connection Error Dialog */}
      <Dialog open={isWalletErrorOpen} onOpenChange={setIsWalletErrorOpen}>
        <DialogContent className="sm:max-w-[500px] bg-card border-card-border">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
              <AlertCircle className="w-6 h-6 text-destructive" />
            </div>
            <DialogTitle className="text-2xl font-bold">Wallet Not Connected</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              You need to connect your MetaMask wallet to manage vaults
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center space-y-6 py-8">
            <div className="p-6 bg-gradient-subtle border border-card-border rounded-lg">
              <Wallet className="w-16 h-16 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">MetaMask Required</h3>
              <p className="text-muted-foreground mb-4">
                To lock, deposit, or withdraw from vaults, you must first connect your MetaMask wallet. 
                This ensures secure transaction signing and vault management.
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
    </div>
  );
}
import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { TabNavigation } from "@/components/TabNavigation";
import { VaultDashboard } from "@/components/VaultDashboard";
import { VaultForm } from "@/components/VaultForm";
import { Navbar } from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";

interface VaultData {
  id: string;
  targetAmount: number;
  depositedAmount: number;
  unlockDate: Date;
  status: 'locked' | 'available' | 'completed';
  name?: string;
  type?: string;
}

const Index = () => {
  const [vaults, setVaults] = useState<VaultData[]>([]);
  const { toast } = useToast();

  // Demo data matching the HTML version
  useEffect(() => {
    const demoVaults: VaultData[] = [
      {
        id: "1",
        name: "Emergency Fund",
        targetAmount: 0.8, // $2000 / $2500 per ETH
        depositedAmount: 0.8,
        unlockDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        status: 'locked',
        type: 'emergency'
      },
      {
        id: "2", 
        name: "Vacation Savings",
        targetAmount: 0.6, // $1500 / $2500 per ETH
        depositedAmount: 0.6,
        unlockDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000), // 50 days from now
        status: 'locked',
        type: 'vacation'
      }
    ];
    setVaults(demoVaults);
  }, []);

  const handleCreateVault = (targetAmount: number, unlockDate: Date) => {
    const newVault: VaultData = {
      id: (vaults.length + 1).toString(),
      targetAmount,
      depositedAmount: 0,
      unlockDate,
      status: 'locked'
    };
    
    setVaults([...vaults, newVault]);
    toast({
      title: "Vault Created!",
      description: `New vault created with target of ${targetAmount} ETH`,
    });
  };

  const handleVaultCreated = (vaultData: {
    name: string;
    amount: number;
    unlockDate: Date;
    type: string;
  }) => {
    const newVault: VaultData = {
      id: (vaults.length + 1).toString(),
      name: vaultData.name,
      targetAmount: vaultData.amount / 2500, // Convert USD to ETH
      depositedAmount: vaultData.amount / 2500,
      unlockDate: vaultData.unlockDate,
      status: 'locked',
      type: vaultData.type
    };
    
    setVaults([...vaults, newVault]);
  };

  const handleDeposit = (vaultId: string) => {
    toast({
      title: "Deposit Initiated",
      description: "Please confirm the transaction in your wallet",
    });
  };

  const handleWithdraw = (vaultId: string) => {
    const vault = vaults.find(v => v.id === vaultId);
    if (vault) {
      const isEarly = vault.depositedAmount >= vault.targetAmount && new Date() < vault.unlockDate;
      toast({
        title: isEarly ? "Early Withdrawal" : "Withdrawal Initiated",
        description: isEarly ? "20% penalty will be applied" : "Withdrawing your saved funds",
      });
    }
  };

  const tabs = [
    {
      id: "vaults",
      label: "My Vaults",
      content: (
        <VaultDashboard
          vaults={vaults}
          onCreateVault={handleCreateVault}
          onDeposit={handleDeposit}
          onWithdraw={handleWithdraw}
        />
      )
    },
    {
      id: "create",
      label: "Create Vault",
      content: <VaultForm onVaultCreated={handleVaultCreated} />
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <Navbar />
      
      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar />
        
        {/* Main Content */}
        <div className="flex-1 ml-sidebar md:ml-sidebar transition-sidebar">
          <div className="p-6">
            {/* Tab Navigation and Content */}
            <TabNavigation 
              tabs={tabs}
              defaultTab="vaults"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;

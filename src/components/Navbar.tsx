import { Button } from "@/components/ui/button";
import { Wallet, Vault, TrendingUp, LogOut } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { isConnected, walletAddress, balance, connectWallet, disconnectWallet } = useWallet();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav className="w-full bg-card/80 backdrop-blur-sm border-b border-card-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Vault className="w-8 h-8 text-primary" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-primary rounded-full animate-pulse-glow" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold bg-gradient-primary bg-clip-text text-transparent">
                VaultSave
              </span>
              <span className="text-xs text-muted-foreground">
                Time-Locked Savings
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#dashboard" className="text-foreground font-medium px-3 py-2 rounded-md bg-background border border-border">
              Dashboard
            </a>
            <a href="#analytics" className="text-foreground font-medium px-3 py-2 rounded-md bg-background border border-border flex items-center space-x-1">
              <TrendingUp className="w-4 h-4" />
              <span>Analytics</span>
            </a>
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {isConnected && walletAddress ? (
              <div className="flex items-center space-x-3">
                {/* Balance Display */}
                <div className="px-3 py-2 bg-gradient-subtle rounded-lg border border-card-border shadow-sm">
                  <div className="text-sm font-medium text-foreground">
                    {balance ? `${balance} ETH` : 'Loading...'}
                  </div>
                </div>
                
                {/* Wallet Address with Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="px-3 py-2 h-auto bg-white border-2 border-primary shadow-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                        <span className="text-sm font-medium text-foreground">
                          {formatAddress(walletAddress)}
                        </span>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="text-sm font-medium">Connected Wallet</p>
                      <p className="text-xs text-muted-foreground break-all">
                        {walletAddress}
                      </p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={disconnectWallet}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Disconnect Wallet
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button 
                onClick={connectWallet}
                variant="vault"
                className="font-semibold shadow-lg"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
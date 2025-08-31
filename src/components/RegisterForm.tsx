import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/contexts/WalletContext";

export function RegisterForm() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [showWalletConnect, setShowWalletConnect] = useState(false);
  const { toast } = useToast();
  const { connectWallet, isConnected } = useWallet();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields are filled
    const { username, email, phone, password, confirmPassword } = formData;
    if (!username || !email || !phone || !password || !confirmPassword) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive"
      });
      return;
    }

    // Validate password match
    if (password !== confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match!",
        variant: "destructive"
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive"
      });
      return;
    }

    setIsCreatingAccount(true);

    // Simulate account creation process
    setTimeout(() => {
      setIsCreatingAccount(false);
      setShowWalletConnect(true);
      
      toast({
        title: "Account Created Successfully!",
        description: `Account created successfully for ${username}! Now connect your wallet to continue.`,
      });
    }, 2000);
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
      setShowWalletConnect(false);
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  const handleReset = () => {
    setFormData({
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: ""
    });
    setShowWalletConnect(false);
  };

  if (showWalletConnect) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Wallet className="w-5 h-5" />
            Connect Your Wallet
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div className="p-6 bg-gradient-subtle border border-card-border rounded-lg">
            <Wallet className="w-16 h-16 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Account Created Successfully!</h3>
            <p className="text-muted-foreground mb-4">
              Your account has been created. Now connect your MetaMask wallet to start using VaultSave.
            </p>
            <Button 
              onClick={handleConnectWallet}
              variant="vault"
              className="w-full"
              disabled={isConnected}
            >
              <Wallet className="w-4 h-4 mr-2" />
              {isConnected ? "Wallet Connected!" : "Connect MetaMask"}
            </Button>
          </div>
          
          <Button 
            onClick={handleReset}
            variant="outline"
            className="w-full"
          >
            Create Another Account
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <UserPlus className="w-5 h-5" />
          Create Account
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={(e) => handleInputChange("username", e.target.value)}
              required
              disabled={isCreatingAccount}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              required
              disabled={isCreatingAccount}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={(e) => handleInputChange("phone", e.target.value)}
              required
              disabled={isCreatingAccount}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Create a strong password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              required
              disabled={isCreatingAccount}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
              required
              disabled={isCreatingAccount}
            />
          </div>

          <Button 
            type="submit" 
            variant="vault" 
            className="w-full"
            disabled={isCreatingAccount}
          >
            {isCreatingAccount ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
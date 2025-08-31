import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, TrendingUp, Clock, Vault } from "lucide-react";
import heroImage from "@/assets/hero-vault.jpg";

interface HeroSectionProps {
  onGetStarted: () => void;
}

export function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-subtle" />
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      
      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Badge */}
          <Badge className="mb-6 bg-gradient-primary text-primary-foreground border-0">
            🔐 Powered by Smart Contracts
          </Badge>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Save Smarter with{" "}
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Time-Locked Vaults
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Build financial discipline with decentralized savings vaults. Set your goals, 
            lock your funds, and watch your savings grow with guaranteed commitment.
          </p>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-10 max-w-4xl mx-auto">
            <div className="flex items-center space-x-3 justify-center md:justify-start">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-foreground font-medium">Secure & Trustless</span>
            </div>
            <div className="flex items-center space-x-3 justify-center md:justify-start">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-foreground font-medium">Time-Locked Savings</span>
            </div>
            <div className="flex items-center space-x-3 justify-center md:justify-start">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <TrendingUp className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-foreground font-medium">Financial Discipline</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={onGetStarted}
              variant="vault"
              size="lg"
              className="text-lg px-8 py-6 h-auto animate-pulse-glow"
            >
              <Vault className="w-5 h-5" />
              Create Your First Vault
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="text-lg px-8 py-6 h-auto"
            >
              Learn How It Works
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 pt-8 border-t border-card-border">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">$2.1M+</div>
              <div className="text-sm text-muted-foreground">Total Saved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">1,247</div>
              <div className="text-sm text-muted-foreground">Active Vaults</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">89%</div>
              <div className="text-sm text-muted-foreground">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">156 Days</div>
              <div className="text-sm text-muted-foreground">Avg. Lock Period</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
import { useState } from "react";
import { 
  Home, Lock, Wallet, History, TrendingUp, Settings, 
  User, HelpCircle, Menu, X, PiggyBank, ChartLine 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "#", active: true },
    { icon: Lock, label: "My Vaults", href: "#" },
    { icon: Wallet, label: "Wallet", href: "#" },
    { icon: History, label: "Transaction History", href: "#" },
    { icon: TrendingUp, label: "Analytics", href: "#" },
    { icon: Settings, label: "Settings", href: "#" },
    { icon: User, label: "Profile", href: "#" },
    { icon: HelpCircle, label: "Help & Support", href: "#" },
  ];

  const stats = [
    {
      icon: Lock,
      value: "$8,450",
      label: "Total Locked",
      color: "primary"
    },
    {
      icon: Wallet,
      value: "$12,250", 
      label: "Total Savings",
      color: "success"
    },
    {
      icon: PiggyBank,
      value: "4",
      label: "Active Vaults",
      color: "warning"
    },
    {
      icon: ChartLine,
      value: "8.2%",
      label: "Monthly Growth",
      color: "primary"
    }
  ];

  const toggleSidebar = () => {
    if (window.innerWidth >= 768) {
      setIsCollapsed(!isCollapsed);
    } else {
      setIsMobileOpen(!isMobileOpen);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full bg-gradient-sidebar text-sidebar-text border-r border-sidebar-border shadow-sidebar transition-sidebar z-50 flex flex-col",
        isCollapsed ? "w-sidebar-collapsed" : "w-sidebar",
        // Mobile responsiveness
        "md:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        className
      )}>
        {/* Header */}
        <div className="p-spacing-sidebar text-center border-b border-sidebar-border">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div>
                <h2 className="text-xl font-bold text-white">TimeLock Vault</h2>
                <p className="text-xs text-sidebar-text">Secure Savings</p>
              </div>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="text-white bg-white/20 hover:bg-white/30 hover:text-white border border-white/30"
            >
              {isCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* User Profile */}
        {!isCollapsed && (
          <div className="p-spacing-sidebar text-center border-b border-sidebar-border">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-primary rounded-full flex items-center justify-center text-2xl font-bold text-primary-foreground">
              JS
            </div>
            <div className="text-lg font-semibold text-white mb-1">John Smith</div>
            <div className="text-sm text-sidebar-text mb-3">john.smith@example.com</div>
            <Badge className="bg-success/20 text-success border-success/30">
              Premium Member
            </Badge>
          </div>
        )}

        {/* Stats Dashboard */}
        {!isCollapsed && (
          <div className="p-spacing-sidebar border-b border-sidebar-border">
            <div className="space-y-4">
              {stats.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                  <div key={index} className="flex items-center gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center",
                      stat.color === "primary" && "bg-primary/20 text-primary",
                      stat.color === "success" && "bg-success/20 text-success", 
                      stat.color === "warning" && "bg-warning/20 text-warning"
                    )}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-lg font-semibold text-white">{stat.value}</div>
                      <div className="text-xs text-sidebar-text">{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <div className="flex-1 py-4">
          {menuItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <a
                key={index}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-spacing-sidebar py-3 text-sidebar-text transition-smooth border-l-4 border-transparent",
                  item.active 
                    ? "text-white bg-white/10 border-l-white" 
                    : "text-sidebar-text bg-transparent hover:bg-white/5 hover:text-white"
                )}
              >
                <IconComponent className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </a>
            );
          })}
        </div>

        {/* Footer */}
        {!isCollapsed && (
          <div className="p-spacing-sidebar border-t border-sidebar-border text-center text-xs text-sidebar-text">
            <p>TimeLock Vault v1.2.0</p>
            <p>© 2023 Secure Financial Tech</p>
          </div>
        )}
      </div>
    </>
  );
}
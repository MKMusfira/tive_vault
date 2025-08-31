import { useState } from "react";
import { cn } from "@/lib/utils";

interface TabNavigationProps {
  tabs: Array<{
    id: string;
    label: string;
    content: React.ReactNode;
  }>;
  defaultTab?: string;
  className?: string;
}

export function TabNavigation({ tabs, defaultTab, className }: TabNavigationProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const activeContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <div className={className}>
      {/* Tab Headers */}
      <div className="flex gap-1 mb-6 bg-card p-1 rounded-lg shadow-vault border border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex-1 px-5 py-3 rounded-md font-medium transition-all duration-200 text-center border",
              activeTab === tab.id
                ? "bg-gradient-primary text-primary-foreground shadow-elegant border-primary"
                : "text-muted-foreground bg-background border-border hover:bg-secondary/50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-slide-up">
        {activeContent}
      </div>
    </div>
  );
}
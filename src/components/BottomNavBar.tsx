import { LayoutDashboard, BarChart2, Sliders, Settings } from "lucide-react";

interface BottomNavBarProps {
  currentTab: "dashboard" | "usage" | "automations" | "settings";
  onChangeTab: (tab: "dashboard" | "usage" | "automations" | "settings") => void;
}

export default function BottomNavBar({ currentTab, onChangeTab }: BottomNavBarProps) {
  const navItems = [
    {
      id: "dashboard" as const,
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "usage" as const,
      label: "Usage",
      icon: BarChart2,
    },
    {
      id: "automations" as const,
      label: "Automations",
      icon: Sliders,
    },
    {
      id: "settings" as const,
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#f8f9ff]/90 backdrop-blur-xl border-t border-[#e5eeff]/50 px-6 py-2 shadow-lg max-w-5xl mx-auto rounded-t-2xl">
      <div className="max-w-md mx-auto flex justify-between items-center bg-transparent">
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              id={`nav-tab-${item.id}`}
              className={`flex flex-col items-center gap-1 p-2 focus:outline-none transition-all duration-300 relative ${
                isActive ? "text-[#006d32] font-bold" : "text-[#6c7b6c] opacity-75 hover:opacity-100"
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? "scale-110" : ""}`} />
              <span className="text-[10px] font-medium tracking-wider uppercase">{item.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#006d32] absolute -bottom-1 left-1/2 -translate-x-1/2" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

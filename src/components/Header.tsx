import { Bell, ShieldAlert, BadgeInfo, CheckCircle } from "lucide-react";
import { useState } from "react";
import { EcoState } from "../types";

interface HeaderProps {
  state: EcoState;
  onClearNotifications: () => void;
}

export default function Header({ state, onClearNotifications }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  // Mock notifications matching the screenshots' data
  const notificationsList = [
    {
      id: "1",
      title: "Peak Saving Window Near",
      desc: "Lower rates available between 11 PM and 5 AM. Ready to automate EV charge?",
      type: "info",
      time: "Just now",
    },
    {
      id: "2",
      title: "Water Leak Status",
      desc: "Resource Health is Optimal. Main water lines are secure.",
      type: "success",
      time: "2 hours ago",
    },
    {
      id: "3",
      title: "Efficiency Milestone",
      desc: "Your weekly efficiency rose by 12% since last Monday! Keep it up.",
      type: "milestone",
      time: "Today",
    }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#f8f9ff]/90 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-[#e5eeff]">
      <div className="flex items-center gap-3">
        {/* User avatar as requested: matching the profile URL in the screenshots */}
        <div className="w-10 h-10 rounded-full bg-[#d3e4fe] flex items-center justify-center overflow-hidden border border-[#bbcbb9]/20" id="user-avatar-container">
          <img
            alt="User Profile"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjxMOnCACfRz2yL9-MeupUG2jc3soaE1lMMF0X1j54ZanW6JW8cLcHhOkSV5VKMrKgIN89XvBG1mbIAVyEHKl5Wzc1lZeXPWa9ddm3Chlk7EjZk176UR8AMqBqeS47TWRODGtA3rKIKL8j0_lCIS7I3pZb19a0A74fZ19qfRdj6nfY3Ho04BaPY7xxMz1SQzqqhgfPhIEPYn_UKl20kCOGv5iOOoJ11OpRmYeJHywfmWBO8lsRpo1XoVE9dM6S8E3BIsH520HkDOmH"
          />
        </div>
        <div>
          <h1 className="font-sans font-bold text-xl tracking-tight text-[#0b1c30]">EcoSync</h1>
          <p className="text-[10px] text-[#6c7b6c] -mt-1 font-mono uppercase tracking-widest font-medium">Resource Synchronizer</p>
        </div>
      </div>

      <div className="relative">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#e5eeff] transition-colors text-[#3c4a3d] focus:outline-none"
          id="btn-notifications-toggle"
        >
          <Bell className="w-5 h-5 text-[#0b1c30]" />
          {state.notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-[#00d166] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
              {state.notificationCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-[#d3e4fe] overflow-hidden z-50 animate-fade-in">
            <div className="px-4 py-3 bg-[#e5eeff] border-b border-[#d3e4fe] flex justify-between items-center">
              <span className="font-semibold text-sm text-[#0b1c30]">Notifications</span>
              {state.notificationCount > 0 && (
                <button
                  onClick={() => {
                    onClearNotifications();
                    setShowNotifications(false);
                  }}
                  className="text-xs font-semibold text-[#0059bb] hover:underline"
                >
                  Dismiss all
                </button>
              )}
            </div>
            
            <div className="max-h-80 overflow-y-auto divide-y divide-[#eff4ff]">
              {notificationsList.map((notif) => (
                <div key={notif.id} className="p-3.5 hover:bg-[#f8f9ff] transition-colors">
                  <div className="flex gap-2">
                    {notif.type === "success" ? (
                      <CheckCircle className="w-4.5 h-4.5 text-[#006d32] shrink-0 mt-0.5" />
                    ) : notif.type === "info" ? (
                      <BadgeInfo className="w-4.5 h-4.5 text-[#0059bb] shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-4.5 h-4.5 text-[#ba1a1a] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-semibold text-xs text-[#0b1c30]">{notif.title}</h4>
                      <p className="text-[11px] text-[#3c4a3d] mt-0.5 leading-snug">{notif.desc}</p>
                      <span className="text-[9px] text-[#6c7b6c] mt-1 block font-medium">{notif.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-2.5 bg-[#f8f9ff] text-center border-t border-[#eff4ff]">
              <p className="text-[10px] text-[#6c7b6c] font-medium">Standardized: {state.gridStandard} Grid</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

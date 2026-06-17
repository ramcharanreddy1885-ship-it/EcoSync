import { Snowflake, Car, ShowerHead, TrendingUp, HelpCircle, Flame, Droplets, Bolt, ShieldAlert, Sparkles } from "lucide-react";
import { EcoState, Appliance } from "../types";

interface DashboardScreenProps {
  state: EcoState;
  onToggleAppliance: (id: string) => void;
  onSchedulePeakWindow: () => void;
  isPeakWindowScheduled: boolean;
  onOpenAssistant: () => void;
}

export default function DashboardScreen({
  state,
  onToggleAppliance,
  onSchedulePeakWindow,
  isPeakWindowScheduled,
  onOpenAssistant,
}: DashboardScreenProps) {
  // Compute circle parameters based on real-time state values
  const energyVal = state.energyToday;
  const waterVal = state.waterToday;

  // Max thresholds for percentage dials
  const maxEnergy = 20; // 20 kWh budget
  const maxWater = 400; // 400 Liters budget

  const energyPercentage = Math.min((energyVal / maxEnergy) * 100, 100);
  const waterPercentage = Math.min((waterVal / maxWater) * 100, 100);

  // SVG parameters
  const radiusEnergy = 40;
  const circumferenceEnergy = 2 * Math.PI * radiusEnergy;
  const strokeDashoffsetEnergy = circumferenceEnergy - (energyPercentage / 100) * circumferenceEnergy;

  const radiusWater = 30;
  const circumferenceWater = 2 * Math.PI * radiusWater;
  const strokeDashoffsetWater = circumferenceWater - (waterPercentage / 100) * circumferenceWater;

  // Get active appliances count
  const activeCount = state.appliances.filter((a) => a.isActive).length;

  // Helper to resolve Lucide Icon
  const getIcon = (name: string, category: string) => {
    switch (name) {
      case "ac_unit":
        return <Snowflake className={category === "energy" ? "text-[#006d32] w-6 h-6" : "text-[#0059bb] w-6 h-6"} />;
      case "ev_station":
        return <Car className={category === "energy" ? "text-[#006d32] w-6 h-6" : "text-[#0059bb] w-6 h-6"} />;
      case "sprinkler":
        return <ShowerHead className={category === "energy" ? "text-[#006d32] w-6 h-6" : "text-[#0059bb] w-6 h-6"} />;
      default:
        return <Bolt className="text-[#006d32] w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-12">
      {/* Centerpiece: Luminous Engine Dial */}
      <section className="flex flex-col items-center pt-4">
        <div className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center">
          {/* Shadow Glow */}
          <div className="absolute inset-0 rounded-full bg-[#006d32]/5 blur-3xl animate-pulse"></div>

          {/* SVG Dials */}
          <svg className="absolute w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
            {/* Energy outer ring background */}
            <circle
              className="text-[#e5eeff]"
              cx="50"
              cy="50"
              fill="transparent"
              r={radiusEnergy}
              stroke="currentColor"
              strokeWidth="5"
            />
            {/* Energy active gauge */}
            <circle
              className="text-[#006d32] transition-all duration-1000 ease-out"
              cx="50"
              cy="50"
              fill="transparent"
              r={radiusEnergy}
              stroke="currentColor"
              strokeWidth="5"
              strokeDasharray={circumferenceEnergy}
              strokeDashoffset={strokeDashoffsetEnergy}
              strokeLinecap="round"
            />

            {/* Water inner ring background */}
            <circle
              className="text-[#e5eeff]"
              cx="50"
              cy="50"
              fill="transparent"
              r={radiusWater}
              stroke="currentColor"
              strokeWidth="6"
            />
            {/* Water active gauge */}
            <circle
              className="text-[#0059bb] transition-all duration-1000 ease-out"
              cx="50"
              cy="50"
              fill="transparent"
              r={radiusWater}
              stroke="currentColor"
              strokeWidth="6"
              strokeDasharray={circumferenceWater}
              strokeDashoffset={strokeDashoffsetWater}
              strokeLinecap="round"
            />
          </svg>

          {/* Central Content */}
          <div className="z-10 text-center px-4">
            <div className="font-sans text-5xl md:text-6xl font-black text-[#0b1c30] tracking-tight">{energyVal.toFixed(1)}</div>
            <div className="text-xs font-bold text-[#6c7b6c] uppercase tracking-widest mt-1">KWH TODAY</div>
            
            <div className="mt-4 flex items-center justify-center gap-1.5 text-[#0059bb] font-bold">
              <Droplets className="w-5 h-5 text-[#0059bb] animate-bounce" style={{ animationDuration: "3s" }} />
              <span className="font-sans text-2xl font-black">{waterVal}L</span>
            </div>
          </div>
        </div>

        {/* Stats Metadata Asymmetry */}
        <div className="grid grid-cols-2 gap-8 mt-10 w-full max-w-sm px-4">
          <div className="space-y-1 border-r border-[#e5eeff]/60 pr-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6c7b6c]">Energy Efficiency</span>
            <div className="flex items-center gap-1">
              <span className="font-sans text-2xl font-black text-[#006d32]">{state.efficiencyScore}%</span>
              <TrendingUp className="w-4.5 h-4.5 text-[#006d32]" />
            </div>
          </div>
          <div className="space-y-1 text-right pl-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6c7b6c]">Resource Health</span>
            <div className="flex items-center justify-end gap-1">
              <span className="font-sans text-2xl font-black text-[#0b1c30]">Optimal</span>
            </div>
          </div>
        </div>
      </section>

      {/* Active Appliances Section */}
      <section className="space-y-4 px-2">
        <div className="flex items-end justify-between px-2">
          <div>
            <h2 className="font-sans font-extrabold text-2xl tracking-tight text-[#0b1c30]">Active Appliances</h2>
            <p className="text-xs text-[#6c7b6c]">{activeCount} system{activeCount !== 1 ? "s" : ""} drawing power</p>
          </div>
          <button 
            onClick={onOpenAssistant} 
            className="text-xs font-bold text-[#006d32] hover:underline flex items-center gap-1 bg-[#006d32]/10 px-3 py-1.5 rounded-full transition-colors hover:bg-[#006d32]/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Optimizer
          </button>
        </div>

        {/* Horizontal Scroll Cards */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x px-2">
          {state.appliances.map((appliance) => (
            <div
              key={appliance.id}
              className="snap-start flex-shrink-0 w-64 p-6 rounded-2xl bg-white border border-[#d3e4fe] shadow-sm transition-all hover:bg-[#eff4ff] relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-8">
                <div className={`p-3 rounded-xl ${appliance.isActive ? "bg-[#006d32]/10" : "bg-gray-100"} transition-colors`}>
                  {getIcon(appliance.iconName, appliance.category)}
                </div>
                
                {/* Switch button modeled after peer mockup toggle code */}
                <button
                  onClick={() => onToggleAppliance(appliance.id)}
                  id={`toggle-${appliance.id}`}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                    appliance.isActive ? "bg-[#006d32]" : "bg-[#eff4ff] border border-gray-200"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      appliance.isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <h3 className="font-sans font-extrabold text-lg text-[#0b1c30]">{appliance.name}</h3>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#6c7b6c]">Current Draw</span>
                  <span className="font-sans font-bold text-[#0b1c30]">
                    {appliance.isActive ? appliance.currentDraw.toFixed(1) : "0.0"}{" "}
                    {appliance.unit === "kWh" ? "kW" : "L/m"}
                  </span>
                </div>
                <div className="w-full bg-[#eff4ff] h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      appliance.category === "energy" ? "bg-[#006d32]" : "bg-[#0059bb]"
                    }`}
                    style={{ width: appliance.isActive ? "65%" : "0%" }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bento Grid Insights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Peak Window Card */}
        <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-[#e5eeff]/70 shadow-sm relative overflow-hidden group">
          <div className="relative z-10">
            <h4 className="font-sans font-black text-xl text-[#0b1c30]">Peak Saving Window</h4>
            <p className="text-xs text-[#6c7b6c] mt-2 max-w-sm leading-relaxed">
              Lower electricity rates are dynamically available between 11 PM and 5 AM. Click below to schedule automatic EV charging.
            </p>
            <button
              onClick={onSchedulePeakWindow}
              className={`mt-6 px-6 py-3 text-xs font-bold rounded-xl transition-all duration-300 shadow-md ${
                isPeakWindowScheduled
                  ? "bg-[#00d166] text-white hover:bg-[#005324]"
                  : "bg-[#006d32] text-white hover:bg-[#005224] hover:scale-102"
              }`}
            >
              {isPeakWindowScheduled ? "Scheduled! (11 PM - 5 AM)" : "Schedule Now"}
            </button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
            <Bolt className="w-40 h-40 translate-x-10 translate-y-10" />
          </div>
        </div>

        {/* Water Leak Status Check Indicator Card */}
        <div className="p-8 rounded-3xl bg-[#0059bb] text-white flex flex-col justify-between shadow-xl shadow-[#0059bb]/10 relative overflow-hidden">
          <div>
            <span className="p-3 bg-white/10 rounded-xl inline-block">
              <Droplets className="w-6 h-6 text-white animate-pulse" />
            </span>
            <h4 className="font-sans font-black text-lg mt-4">Water Leak Alert</h4>
            <p className="text-xs opacity-90 mt-2 leading-relaxed">
              No abnormal flow detected in the main pipeline today. Standard pressure is secure.
            </p>
          </div>
          <div className="mt-6 font-sans text-2xl font-black tracking-tight" id="water-safe-display">Secure</div>
        </div>
      </section>
    </div>
  );
}

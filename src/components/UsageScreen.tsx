import { useState, useEffect } from "react";
import { Bolt, ArrowUpRight, ShieldAlert, Sparkles, AlertCircle, RefreshCw, Layers } from "lucide-react";
import { EcoState } from "../types";

interface UsageScreenProps {
  state: EcoState;
  onAutomateTip: (ruleName: string, desc: string, savingsMetric: string) => void;
}

export default function UsageScreen({ state, onAutomateTip }: UsageScreenProps) {
  // Local state to store dynamic advice fetched from Gemini
  const [smartTip, setSmartTip] = useState({
    title: "Smart Optimization Tip",
    tip: "Your hot water usage peaks between 7 AM and 8 AM. Shifting your dishwasher cycle to 11 PM could save you $14.50/month on off-peak rates.",
    savings: "$14.50"
  });
  const [loadingTip, setLoadingTip] = useState(false);
  const [hasAutomated, setHasAutomated] = useState(false);

  // Fetch a personalized tip using our fullstack server-side Gemini endpoint!
  const handleFetchPersonalizedTip = async () => {
    setLoadingTip(true);
    setHasAutomated(false);
    try {
      const response = await fetch("/api/gemini/tip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stateContext: {
            energyToday: state.energyToday,
            waterToday: state.waterToday,
            gridStandard: state.gridStandard,
            efficiencyScore: state.efficiencyScore,
            appliances: state.appliances
          }
        })
      });
      if (response.ok) {
        const data = await response.json();
        // Regex pattern to extract potential money/percent savings for automation
        const moneyMatch = data.tip.match(/(\$\d+(\.\d+)?|%-?\d+)/);
        const savings = moneyMatch ? moneyMatch[0] : "$12.00";
        setSmartTip({
          title: data.title || "AI Smart Tip",
          tip: data.tip || "Consolidate dishwasher cycles after 10 PM.",
          savings
        });
      }
    } catch (e) {
      console.warn("Gemini is offline. Using default smart tip.", e);
    } finally {
      setLoadingTip(false);
    }
  };

  const handleAutomateClick = () => {
    const formattedRuleName = smartTip.title;
    onAutomateTip(formattedRuleName, smartTip.tip, `-${smartTip.savings} saved`);
    setHasAutomated(true);
  };

  // Mock data for Mon - Sun values in the 7-day trend chart
  const weeklyTrends = [
    { day: "MON", energy: 40, water: 60 },
    { day: "TUE", energy: 55, water: 45 },
    { day: "WED", energy: 70, water: 80 },
    { day: "THU", energy: 85, water: 40 }, // selected/highlighted in reference mockup
    { day: "FRI", energy: 40, water: 50 },
    { day: "SAT", energy: 30, water: 35 },
    { day: "SUN", energy: 50, water: 40 }
  ];

  return (
    <div className="space-y-10 animate-fade-in pb-12">
      {/* Hero Section: Weekly Insight & Estimated Savings */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Weekly insight card */}
        <div className="md:col-span-8 p-8 rounded-2xl bg-white border border-[#d3e4fe] flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <span className="font-sans text-[10px] font-extrabold tracking-widest text-[#006d32] uppercase bg-[#64ff92]/30 px-3 py-1 rounded-full">
              Weekly Insight
            </span>
            <h2 className="font-sans text-3xl mt-4 font-black leading-tight text-[#0b1c30]">
              Your efficiency rose by <span className="text-[#006d32] underline decoration-wavy">12%</span> since last Monday.
            </h2>
          </div>
          
          <div className="mt-8 flex gap-8 relative z-10" id="avg-metrics-container">
            <div>
              <p className="text-xs text-[#6c7b6c] font-medium uppercase tracking-wider">Avg. Daily Energy</p>
              <p className="font-sans text-2xl font-black text-[#0b1c30]">14.2 kWh</p>
            </div>
            <div>
              <p className="text-xs text-[#6c7b6c] font-medium uppercase tracking-wider">Avg. Daily Water</p>
              <p className="font-sans text-2xl font-black text-[#0b1c30]">420 L</p>
            </div>
          </div>
          {/* Abstract background gradient details */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00d166]/10 to-transparent rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none"></div>
        </div>

        {/* Dynamic monthly estimates container */}
        <div className="md:col-span-4 p-8 rounded-2xl bg-[#006d32] text-white flex flex-col justify-between shadow-xl shadow-[#006d32]/10 relative group hover:scale-[1.01] transition-all">
          <div className="flex justify-between items-start">
            <span className="p-2.5 bg-white/10 rounded-xl">
              <Bolt className="w-6 h-6 text-white" />
            </span>
            <ArrowUpRight className="opacity-50 group-hover:opacity-100 transition-opacity" />
          </div>
          <div>
            <p className="font-sans text-4xl font-black">${state.estimatedSavings.toFixed(2)}</p>
            <p className="text-xs opacity-85 mt-1 font-medium">Estimated monthly savings in progress</p>
          </div>
        </div>
      </section>

      {/* Usage Trends: Interactive Comparison Chart */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-2">
          <div>
            <h3 className="font-sans font-black text-2xl text-[#0b1c30]">Usage Trends</h3>
            <p className="text-xs text-[#6c7b6c]">7-Day Resource Comparison</p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#006d32]"></div>
              <span className="text-xs font-semibold text-[#3c4a3d]">Energy (kWh)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#0059bb]"></div>
              <span className="text-xs font-semibold text-[#3c4a3d]">Water (L)</span>
            </div>
          </div>
        </div>

        {/* Column Bars Chart Layout */}
        <div className="p-8 rounded-2xl bg-white border border-[#e5eeff]/70 shadow-sm h-80 flex flex-col justify-end">
          <div className="flex-1 flex items-end gap-2 sm:gap-4 px-2" id="resource-chart-stage">
            {weeklyTrends.map((t, idx) => {
              // Highlight day 4 (THU) as seen exactly in the reference mockup screenshot
              const isThursday = t.day === "THU";
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="w-full flex justify-center items-end gap-1.5 h-[80%] pb-1">
                    {/* Energy Bar */}
                    <div
                      className={`w-2.5 sm:w-5 rounded-t-lg transition-all duration-500 ${
                        isThursday 
                          ? "bg-[#006d32]" 
                          : "bg-[#006d32]/25 group-hover:bg-[#006d32]"
                      }`}
                      style={{ height: `${t.energy}%` }}
                      title={`Energy: ${t.energy}%`}
                    />
                    {/* Water Bar */}
                    <div
                      className={`w-2.5 sm:w-5 rounded-t-lg transition-all duration-500 ${
                        isThursday 
                          ? "bg-[#0059bb]" 
                          : "bg-[#0059bb]/20 group-hover:bg-[#0059bb]"
                      }`}
                      style={{ height: `${t.water}%` }}
                      title={`Water: ${t.water}%`}
                    />
                  </div>
                  <span className={`text-[10px] font-black tracking-tight ${isThursday ? "text-[#0b1c30]" : "text-[#6c7b6c]"}`}>
                    {t.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Consumers Section: Bento style */}
      <section className="space-y-4 px-2">
        <h3 className="font-sans font-black text-2xl text-[#0b1c30]">Top Consumers</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Appliance 1 - HVAC */}
          <div className="bg-[#e5eeff]/55 p-6 rounded-2xl flex flex-col justify-between hover:bg-[#e5eeff] transition-all border border-[#d3e4fe]">
            <div className="flex justify-between items-start">
              <span className="p-3 bg-white border border-[#d3e4fe] rounded-xl font-bold text-[#006d32]">HVAC</span>
              <span className="text-xs font-extrabold text-[#ba1a1a] bg-red-50 px-2 py-0.5 rounded">+4% vs LW</span>
            </div>
            <div className="mt-8">
              <h4 className="font-sans font-bold text-lg text-[#0b1c30]">HVAC System</h4>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-sans text-3xl font-black text-[#0b1c30]">84.2</span>
                <span className="text-[11px] font-bold uppercase text-[#6c7b6c]">Wh today</span>
              </div>
              <div className="w-full bg-[#d3e4fe] h-1 rounded-full mt-4 overflow-hidden">
                <div className="bg-[#006d32] h-full w-[75%]" />
              </div>
            </div>
          </div>

          {/* Appliance 2 - Dishwasher */}
          <div className="bg-[#e5eeff]/55 p-6 rounded-2xl flex flex-col justify-between hover:bg-[#e5eeff] transition-all border border-[#d3e4fe]">
            <div className="flex justify-between items-start">
              <span className="p-3 bg-white border border-[#d3e4fe] rounded-xl font-bold text-[#0059bb]">Wash</span>
              <span className="text-xs font-extrabold text-[#006d32] bg-green-50 px-2 py-0.5 rounded">-12% vs LW</span>
            </div>
            <div className="mt-8">
              <h4 className="font-sans font-bold text-lg text-[#0b1c30]">Dishwasher</h4>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-sans text-3xl font-black text-[#0b1c30]">156</span>
                <span className="text-[11px] font-bold uppercase text-[#6c7b6c]">Liters</span>
              </div>
              <div className="w-full bg-[#d3e4fe] h-1 rounded-full mt-4 overflow-hidden">
                <div className="bg-[#0059bb] h-full w-[45%]" />
              </div>
            </div>
          </div>

          {/* Appliance 3 - EV Charger */}
          <div className="bg-[#e5eeff]/55 p-6 rounded-2xl flex flex-col justify-between hover:bg-[#e5eeff] transition-all border border-[#d3e4fe]">
            <div className="flex justify-between items-start">
              <span className="p-3 bg-white border border-[#d3e4fe] rounded-xl font-bold text-gray-700">EV</span>
              <span className="text-xs font-extrabold text-[#3c4a3d] bg-gray-100 px-2 py-0.5 rounded">Stable</span>
            </div>
            <div className="mt-8">
              <h4 className="font-sans font-bold text-lg text-[#0b1c30]">EV Charger</h4>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-sans text-3xl font-black text-[#0b1c30]">52.0</span>
                <span className="text-[11px] font-bold uppercase text-[#6c7b6c]">kWh</span>
              </div>
              <div className="w-full bg-[#d3e4fe] h-1 rounded-full mt-4 overflow-hidden">
                <div className="bg-[#006d32] h-full w-[60%]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Advice Section */}
      <section className="bg-[#d8e2ff] text-[#001a41] p-8 rounded-2xl flex flex-col md:flex-row gap-6 items-center shadow-sm relative overflow-hidden" id="smart-tip-panel">
        <div className="flex-shrink-0 w-16 h-16 bg-white/50 rounded-full flex items-center justify-center border border-[#0059bb]/10">
          <Sparkles className="w-8 h-8 text-[#0059bb] animate-pulse" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-sans font-black text-xl text-[#0b1c30]">{smartTip.title}</h4>
            <button 
              onClick={handleFetchPersonalizedTip}
              disabled={loadingTip}
              title="Get another AI dynamic tip from Gemini server"
              className="p-1 hover:bg-[#0059bb]/10 rounded-full transition-colors flex items-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#0059bb] ${loadingTip ? "animate-spin" : ""}`} />
            </button>
          </div>
          <p className="mt-1 text-sm text-[#001a41]/85 leading-relaxed font-medium">
            {smartTip.tip}
          </p>
        </div>
        <button
          onClick={handleAutomateClick}
          disabled={hasAutomated}
          className={`px-6 py-3.5 rounded-xl font-bold whitespace-nowrap text-xs transition-transform transform active:scale-95 cursor-pointer ${
            hasAutomated
              ? "bg-[#006d32] text-white cursor-default"
              : "bg-[#001a41] text-[#d8e2ff] hover:opacity-90 hover:scale-101 shadow"
          }`}
        >
          {hasAutomated ? "Flow Active ✔" : "Automate Now"}
        </button>
      </section>
    </div>
  );
}

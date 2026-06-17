import { Globe, RefreshCw, Bell, Sliders, Shield, KeySquare, Check, HelpCircle } from "lucide-react";
import React, { useState } from "react";
import { EcoState } from "../types";

interface SettingsScreenProps {
  state: EcoState;
  onUpdateGridStandard: (standard: "Northern European" | "North American" | "Asian-Pacific" | "Global Smart Grid") => void;
  onResetSimulatedData: () => void;
  onUpdateSavingsRate: (newSavings: number) => void;
}

export default function SettingsScreen({
  state,
  onUpdateGridStandard,
  onResetSimulatedData,
  onUpdateSavingsRate,
}: SettingsScreenProps) {
  const [showSavedMsg, setShowSavedMsg] = useState(false);
  const [peakRate, setPeakRate] = useState("0.24");
  const [offPeakRate, setOffPeakRate] = useState("0.08");
  const [notifsEnabled, setNotifsEnabled] = useState(true);

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);
    // dynamically influence state. estimatedSavings multiplier
    const savingsRatio = 42 * (parseFloat(offPeakRate) / 0.08);
    onUpdateSavingsRate(savingsRatio);
  };

  const gridStandardsList = [
    "Northern European",
    "North American",
    "Asian-Pacific",
    "Global Smart Grid"
  ] as const;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div>
        <h2 className="font-sans font-black text-3xl text-[#0b1c30]">System Settings</h2>
        <p className="text-xs text-[#6c7b6c]">Adjust regional grid configurations, simulator rates, and credentials</p>
      </div>

      {/* Grid Standard & Region Selection */}
      <section className="bg-white rounded-2xl p-6 border border-[#d3e4fe] shadow-sm space-y-4">
        <h3 className="font-sans font-extrabold text-lg text-[#0b1c30] flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#006d32]" />
          <span>Regional Grid Standards</span>
        </h3>
        <p className="text-xs text-[#6c7b6c] -mt-1 leading-relaxed">
          Switching regions updates surrounding algorithms, baseline carbon offsets, and currency indicators to align with foreign smart parameters.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
          {gridStandardsList.map((std) => {
            const isSelected = state.gridStandard === std;
            return (
              <button
                key={std}
                type="button"
                onClick={() => onUpdateGridStandard(std)}
                className={`py-3.5 px-4.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                  isSelected
                    ? "bg-[#e5eeff] border-[#006d32] text-[#0b1c30]"
                    : "bg-[#f8f9ff]/50 border-[#d3e4fe] hover:bg-[#e5eeff]/45 text-[#3c4a3d]"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span>{std}</span>
                  {isSelected && <span className="w-2 h-2 rounded-full bg-[#006d32]" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Simulator Tariff Configurator */}
      <section className="bg-white rounded-2xl p-6 border border-[#d3e4fe] shadow-sm space-y-4">
        <h3 className="font-sans font-extrabold text-lg text-[#0b1c30] flex items-center gap-2">
          <Sliders className="w-5 h-5 text-[#0059bb]" />
          <span>Simulation Tariff Calibration</span>
        </h3>
        <p className="text-xs text-[#6c7b6c] leading-relaxed">
          Configure peak cost versus off-peak rate thresholds. Savings indicators dynamically adjust depending on your schedule offsets.
        </p>

        <form onSubmit={handleSaveRates} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[#6c7b6c] uppercase mb-1">Peak Rate ($/kWh)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={peakRate}
                onChange={(e) => setPeakRate(e.target.value)}
                className="w-full px-4 py-2 text-xs border border-[#bbcbb9] rounded-xl focus:ring-1 focus:ring-[#0059bb] focus:border-[#0059bb] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6c7b6c] uppercase mb-1">Off-Peak Rate ($/kWh)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={offPeakRate}
                onChange={(e) => setOffPeakRate(e.target.value)}
                className="w-full px-4 py-2 text-xs border border-[#bbcbb9] rounded-xl focus:ring-1 focus:ring-[#0059bb] focus:border-[#0059bb] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-[11px] text-gray-500 font-medium">Auto-saves local metrics.</span>
            <div className="flex items-center gap-2">
              {showSavedMsg && (
                <span className="text-xs text-[#006d32] font-semibold flex items-center gap-1 animate-fade-in">
                  <Check className="w-4 h-4" /> Calibration applied!
                </span>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#0059bb] hover:bg-[#004493] text-white rounded-xl text-xs font-bold transition-all shadow"
              >
                Apply Rates
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* API Key Credentials Panel */}
      <section className="bg-white rounded-2xl p-6 border border-[#d3e4fe] shadow-sm space-y-4">
        <h3 className="font-sans font-extrabold text-lg text-[#0b1c30] flex items-center gap-2">
          <KeySquare className="w-5 h-5 text-[#6c7b6c]" />
          <span>Gemini AI Secret Configuration</span>
        </h3>
        <p className="text-xs text-[#6c7b6c] leading-relaxed">
          AI Studio supplies and mounts your <code className="bg-gray-100 px-1 py-0.5 rounded font-mono font-bold text-xs">GEMINI_API_KEY</code> environment variable automatically. No public text forms are rendered here to protect your keys.
        </p>
        <div className="p-4 rounded-xl bg-gray-50 flex items-start gap-3 border border-gray-100">
          <Shield className="w-5 h-5 text-[#006d32] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#0b1c30]">Server-Side Guard Active</p>
            <p className="text-[10px] text-[#6c7b6c] leading-relaxed">
              Your API key lives securely inside your personal secrets. To configure or supply a custom model key, select <strong>Settings &gt; Secrets</strong> inside the workspace panel in the AI Studio side rail.
            </p>
          </div>
        </div>
      </section>

      {/* Danger Zone / Simulator Resets */}
      <section className="bg-red-50/40 rounded-2xl p-6 border border-red-100 shadow-sm space-y-4">
        <h3 className="font-sans font-extrabold text-lg text-[#ba1a1a] flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-[#ba1a1a]" />
          <span>Developer Tools & Reset</span>
        </h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          Restore cumulative appliance meters, smart tip formulations, and cumulative energy/water indicators to baseline settings.
        </p>

        <button
          onClick={() => {
            onResetSimulatedData();
            alert("Meters successfully recalibrated to baseline presets (12.4 kWh & 240L)!");
          }}
          className="px-5 py-3 bg-white text-[#ba1a1a] border border-[#ffdad6] hover:bg-red-50 hover:border-red-200 rounded-xl text-xs font-bold transition-all shadow-sm focus:outline-none flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset All Simulator Values</span>
        </button>
      </section>
    </div>
  );
}

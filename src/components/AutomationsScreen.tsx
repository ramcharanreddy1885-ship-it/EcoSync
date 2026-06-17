import React, { useState } from "react";
import { Leaf, Droplets, Cloud, Lightbulb, HelpCircle, Plus, Filter, Bolt, Sparkles, Check, Trash2 } from "lucide-react";
import { EcoState, AutomationFlow } from "../types";

interface AutomationsScreenProps {
  state: EcoState;
  onToggleAutomation: (id: string) => void;
  onAddNewAutomation: (name: string, description: string, type: "energy" | "water" | "hybrid", iconName: string, savingsMetric: string) => void;
  onDeleteAutomation: (id: string) => void;
}

export default function AutomationsScreen({
  state,
  onToggleAutomation,
  onAddNewAutomation,
  onDeleteAutomation,
}: AutomationsScreenProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFlowName, setNewFlowName] = useState("");
  const [newFlowDesc, setNewFlowDesc] = useState("");
  const [newFlowType, setNewFlowType] = useState<"energy" | "water" | "hybrid">("energy");
  const [newFlowSavings, setNewFlowSavings] = useState("-10% Wh");
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");

  const activeFlowsCount = state.automations.filter((a) => a.isActive).length;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlowName.trim()) return;

    onAddNewAutomation(
      newFlowName,
      newFlowDesc || "Automatically synchronized smart grid utility behavior.",
      newFlowType,
      newFlowType === "energy" ? "eco" : "water_drop",
      newFlowSavings
    );

    // reset fields
    setNewFlowName("");
    setNewFlowDesc("");
    setNewFlowSavings("-10% Wh");
    setShowCreateForm(false);
  };

  // Simulating an AI-assisted custom rule generation using safety fallbacks
  const handleAiRuleGeneration = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiGenerating(true);
    try {
      // In the full stack environment, we can fetch from the Gemini model
      const systemInstruction = "You are a smart home automation builder. The user will specify an automation flow. Generate a brief rule name (maximum 3 words), a short description (under 12 words), and a savings estimate (e.g. -8% kWh or -15% Liters). Return your response strictly in the JSON format: { \"name\": \"Rule Name\", \"description\": \"Short description\", \"savings\": \"-12% kWh\" }";
      
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Build a smart automation flow for: "${aiPrompt}"`,
          stateContext: { gridStandard: state.gridStandard }
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Fallback or custom parsing
        setNewFlowName(data.text.match(/"name":\s*"([^"]+)"/)?.[1] || "AI Dynamic Saver");
        setNewFlowDesc(data.text.match(/"description":\s*"([^"]+)"/)?.[1] || "Custom formulated with real-time AI.");
        setNewFlowType("hybrid");
        setNewFlowSavings(data.text.match(/"savings":\s*"([^"]+)"/)?.[1] || "-8% kWh");
      } else {
        // Fallback offline
        setNewFlowName("Sunset Dimming Flow");
        setNewFlowDesc("Dims non-essential lighting during prime utility schedules.");
        setNewFlowType("energy");
        setNewFlowSavings("-12% kWh");
      }
    } catch {
      setNewFlowName("Off-Peak Charge Limit");
      setNewFlowDesc("Throttles high-amp chargers to match surrounding grid standard quotas.");
      setNewFlowType("energy");
      setNewFlowSavings("-14% kWh");
    } finally {
      setIsAiGenerating(false);
      setAiPrompt("");
    }
  };

  const getFlowIcon = (name: string, type: string) => {
    if (type === "water") {
      return <Droplets className="w-6 h-6 text-[#0059bb]" />;
    }
    return <Leaf className="w-6 h-6 text-[#006d32]" />;
  };

  return (
    <div className="space-y-10 animate-fade-in pb-12">
      {/* Editorial Header Section */}
      <section className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#00d166]/10 text-[#005324] font-sans text-xs font-extrabold mb-4">
              OPTIMIZED
            </span>
            <h2 className="font-sans text-4xl md:text-5xl font-black tracking-tight text-[#0b1c30] leading-none mb-4">
              Automations
            </h2>
            <p className="text-[#3c4a3d] text-base leading-relaxed font-medium">
              The Luminous Engine is currently managing <span className="font-extrabold text-[#006d32] italic">{activeFlowsCount} active flow{activeFlowsCount !== 1 ? "s" : ""}</span> to reduce your carbon footprint while maximizing grid efficiency.
            </p>
          </div>
          
          <div className="flex gap-2.5">
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="px-5 py-3 bg-[#006d32] text-white rounded-xl font-bold flex items-center gap-1.5 hover:bg-[#005224] transition-all cursor-pointer shadow"
            >
              <Plus className="w-4 h-4" />
              <span>New Flow</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic Rule Builder Panel */}
      {showCreateForm && (
        <div className="p-6 rounded-2xl bg-[#f8f9ff] border-2 border-dashed border-[#d3e4fe] animate-fade-in space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-[#e5eeff]">
            <h3 className="font-sans font-black text-lg text-[#0b1c30]">Configure New Custom Rule</h3>
            <button
              onClick={() => setShowCreateForm(false)}
              className="text-[#6c7b6c] hover:text-[#0b1c30] text-xs font-semibold"
            >
              Cancel
            </button>
          </div>

          {/* AI Generator prompt box */}
          <div className="bg-white p-4 rounded-xl border border-[#d3e4fe] space-y-3 shadow-inner">
            <div className="flex items-center gap-1.5 text-[#0059bb]">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <label className="text-xs font-extrabold uppercase tracking-wider">Formulate with EcoSync AI</label>
            </div>
            <p className="text-[10px] text-[#6c7b6c] -mt-1">Type standard prompts (e.g. "Water sprinkler conservation when rain forecast rises") for Gemini construction</p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Instruct EcoSync AI..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                disabled={isAiGenerating}
                className="flex-1 px-3 py-2 border border-[#bbcbb9] rounded-xl text-xs focus:ring-1 focus:ring-[#006d32] focus:border-[#006d32] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAiRuleGeneration}
                disabled={isAiGenerating || !aiPrompt.trim()}
                className="px-4 py-2 bg-[#0059bb] hover:bg-[#004493] text-white rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {isAiGenerating ? "Writing..." : "Generate"}
              </button>
            </div>
          </div>

          <div className="text-center font-bold text-xs text-[#6c7b6c] uppercase tracking-widest relative">
            <span className="bg-[#f8f9ff] px-3 z-10 relative">Or Setup Manually</span>
            <div className="absolute top-1.5 left-0 right-0 h-px bg-[#e5eeff]" />
          </div>

          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#3c4a3d] mb-1">Rule Name</label>
                <input
                  type="text"
                  placeholder="e.g., Guest Eco Mode"
                  value={newFlowName}
                  onChange={(e) => setNewFlowName(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-[#bbcbb9] rounded-xl text-xs focus:ring-1 focus:ring-[#006d32] focus:border-[#006d32] bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#3c4a3d] mb-1">Impact metric estimate</label>
                <input
                  type="text"
                  placeholder="e.g., -12% kWh"
                  value={newFlowSavings}
                  onChange={(e) => setNewFlowSavings(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[#bbcbb9] rounded-xl text-xs focus:ring-1 focus:ring-[#006d32] focus:border-[#006d32] bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#3c4a3d] mb-1">Description</label>
              <textarea
                placeholder="Automatically dims non-essential loads when limits are reached..."
                value={newFlowDesc}
                onChange={(e) => setNewFlowDesc(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 border border-[#bbcbb9] rounded-xl text-xs focus:ring-1 focus:ring-[#006d32] focus:border-[#006d32] bg-white focus:outline-none"
              />
            </div>

            <div className="flex gap-4">
              <span className="text-[11px] font-bold uppercase text-[#3c4a3d] self-center">Flow Category:</span>
              {(["energy", "water", "hybrid"] as const).map((type) => (
                <label key={type} className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-semibold">
                  <input
                    type="radio"
                    name="flow_type"
                    checked={newFlowType === type}
                    onChange={() => setNewFlowType(type)}
                    className="text-[#006d32] focus:ring-[#006d32]"
                  />
                  <span className="capitalize">{type}</span>
                </label>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#006d32] hover:bg-[#005224] text-white font-bold rounded-xl text-xs transition-transform transform active:scale-98 shadow cursor-pointer"
            >
              Add Flow to active lists
            </button>
          </form>
        </div>
      )}

      {/* Asymmetric Bento Grid for Automations */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Render standard and user custom flows */}
        {state.automations.map((flow) => {
          const isCustom = !["peak_eco", "smart_sprinkler", "ev_scheduled"].includes(flow.id);
          return (
            <div
              key={flow.id}
              className={`md:col-span-6 bg-white rounded-2xl p-6 border border-[#d3e4fe] shadow-sm flex flex-col justify-between min-h-[220px] transition-all hover:border-[#006d32]/30 relative`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl ${flow.isActive ? "bg-[#006d32]/10" : "bg-gray-100"} flex items-center justify-center`}>
                  {getFlowIcon(flow.iconName, flow.type)}
                </div>
                
                <div className="flex items-center gap-2">
                  {isCustom && (
                    <button
                      onClick={() => onDeleteAutomation(flow.id)}
                      className="p-1.5 text-gray-400 hover:text-[#ba1a1a] rounded-lg hover:bg-gray-50 shrink-0"
                      title="Delete custom automation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  {/* Switch toggle */}
                  <button
                    onClick={() => onToggleAutomation(flow.id)}
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                      flow.isActive ? "bg-[#006d32]" : "bg-[#eff4ff] border border-gray-200"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full bg-white shadow trasform transition-transform ${
                        flow.isActive ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-sans font-black text-xl text-[#0b1c30] tracking-tight">{flow.name}</h3>
                <p className="text-xs text-[#6c7b6c] mt-2 leading-relaxed">{flow.description}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#e5eeff] flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#6c7b6c]">
                  {flow.id === "smart_sprinkler" ? "🌧 80% Precip Chance" : `Influences ${flow.influencedDevices} loads`}
                </span>
                <span className={`text-[11px] font-black uppercase text-[#006d32] bg-[#64ff92]/20 px-2 py-0.5 rounded`}>
                  {flow.savingsMetric}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Width metrics row */}
      <div className="py-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 bg-[#e5eeff]/40 border border-[#d3e4fe] rounded-2xl shadow-sm">
            <p className="text-[10px] uppercase tracking-wider text-[#6c7b6c] font-bold mb-2">Daily Savings</p>
            <p className="font-sans text-2xl font-black text-[#0b1c30]">${state.dailySavings.toFixed(2)}</p>
          </div>
          <div className="p-5 bg-[#e5eeff]/40 border border-[#d3e4fe] rounded-2xl shadow-sm">
            <p className="text-[10px] uppercase tracking-wider text-[#6c7b6c] font-bold mb-2">Carbon Offset</p>
            <p className="font-sans text-2xl font-black text-[#0b1c30]">{state.carbonOffset}kg</p>
          </div>
          <div className="p-5 bg-[#e5eeff]/40 border border-[#d3e4fe] rounded-2xl shadow-sm">
            <p className="text-[10px] uppercase tracking-wider text-[#6c7b6c] font-bold mb-2">Efficiency Score</p>
            <p className="font-sans text-2xl font-black text-[#006d32]">94/100</p>
          </div>
          <div className="p-5 bg-[#e5eeff]/40 border border-[#d3e4fe] rounded-2xl shadow-sm">
            <p className="text-[10px] uppercase tracking-wider text-[#6c7b6c] font-bold mb-2">Grid Health</p>
            <p className="font-sans text-2xl font-black text-[#006d32]">Stable</p>
          </div>
        </div>
      </div>
    </div>
  );
}

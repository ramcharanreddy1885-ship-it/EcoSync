import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { EcoState, Appliance, AutomationFlow } from "./types";
import Header from "./components/Header";
import BottomNavBar from "./components/BottomNavBar";
import DashboardScreen from "./components/DashboardScreen";
import UsageScreen from "./components/UsageScreen";
import AutomationsScreen from "./components/AutomationsScreen";
import SettingsScreen from "./components/SettingsScreen";
import AIAssistantModal from "./components/AIAssistantModal";

const DEFAULT_APPLIANCES: Appliance[] = [
  {
    id: "hvac",
    name: "HVAC System",
    category: "energy",
    iconName: "ac_unit",
    currentDraw: 1.2, // kW
    dailyConsumption: 14.2, // kWh
    unit: "kWh",
    isActive: true,
    efficiencyTrend: "+4% vs LW",
    efficiencyTrendType: "increase",
  },
  {
    id: "ev_charger",
    name: "EV Charger",
    category: "energy",
    iconName: "ev_station",
    currentDraw: 7.4, // kW
    dailyConsumption: 52.0, // kWh
    unit: "kWh",
    isActive: true,
    efficiencyTrend: "Stable",
    efficiencyTrendType: "stable",
  },
  {
    id: "sprinkler",
    name: "Smart Sprinkler",
    category: "water",
    iconName: "sprinkler",
    currentDraw: 20, // L/m when on
    dailyConsumption: 240, // Liters today
    unit: "Liters",
    isActive: false,
    efficiencyTrend: "-12% vs LW",
    efficiencyTrendType: "decrease",
  }
];

const DEFAULT_AUTOMATIONS: AutomationFlow[] = [
  {
    id: "peak_eco",
    name: "Peak Hours Eco Mode",
    description: "Automatically dims lights and adjusts HVAC when energy demand is highest.",
    type: "energy",
    iconName: "eco",
    isActive: true,
    influencedDevices: 12,
    savingsMetric: "-15% kWh",
  },
  {
    id: "smart_sprinkler",
    name: "Smart Sprinkler Loop",
    description: "Based on local rain forecast. Skips watering cycles when precipitation is predicted.",
    type: "water",
    iconName: "water_drop",
    isActive: true,
    influencedDevices: 4,
    savingsMetric: "Idle",
  },
  {
    id: "ev_scheduled",
    name: "EV Scheduled Charging",
    description: "Charges during lowest tariff rates between 12:00 AM and 5:00 AM.",
    type: "energy",
    iconName: "ev_station",
    isActive: true,
    influencedDevices: 1,
    savingsMetric: "-25% kWh",
  }
];

export default function App() {
  const [state, setState] = useState<EcoState>({
    currentTab: "dashboard",
    appliances: DEFAULT_APPLIANCES,
    automations: DEFAULT_AUTOMATIONS,
    energyToday: 12.4, // starting kWh
    waterToday: 240, // starting L
    estimatedSavings: 42.00, // starting estimate in $
    dailySavings: 4.20,
    carbonOffset: 12.4, // starting in kg
    efficiencyScore: 88,
    gridStandard: "Northern European",
    notificationCount: 3,
  });

  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isPeakWindowScheduled, setIsPeakWindowScheduled] = useState(false);

  // Dynamically update accumulated numbers whenever toggles / settings change
  useEffect(() => {
    // Basic reactive algorithm simulating energy calculations based on active devices
    let baseEnergy = 10.0;
    let baseWater = 180;
    let baseOffset = 10.0;
    
    // Add consumption from currently active appliances
    state.appliances.forEach((app) => {
      if (app.isActive) {
        if (app.category === "energy") {
          baseEnergy += app.currentDraw * 0.5; // simulate draw
          baseOffset += 0.8;
        } else {
          baseWater += app.currentDraw * 3; // simulate flow
        }
      }
    });

    // Influence from active automations
    let savingsModifier = 35.00;
    let dailySavingsMultiplier = 1.0;
    state.automations.forEach((flow) => {
      if (flow.isActive) {
        savingsModifier += 3.50;
        dailySavingsMultiplier += 0.15;
        baseOffset += 0.6;
      }
    });

    // Update state variables (keeping it within bounds)
    setState((prev) => ({
      ...prev,
      energyToday: parseFloat(baseEnergy.toFixed(1)),
      waterToday: Math.round(baseWater),
      estimatedSavings: parseFloat(savingsModifier.toFixed(2)),
      dailySavings: parseFloat((4.20 * dailySavingsMultiplier).toFixed(2)),
      carbonOffset: parseFloat(baseOffset.toFixed(1)),
      efficiencyScore: Math.min(85 + Math.round(baseOffset), 98)
    }));
  }, [state.appliances, state.automations]);

  const handleToggleAppliance = (id: string) => {
    setState((prev) => ({
      ...prev,
      appliances: prev.appliances.map((a) =>
        a.id === id ? { ...a, isActive: !a.isActive } : a
      ),
    }));
  };

  const handleToggleAutomation = (id: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((f) =>
        f.id === id ? { ...f, isActive: !f.isActive } : f
      ),
    }));
  };

  const handleAddNewAutomation = (
    name: string,
    description: string,
    type: "energy" | "water" | "hybrid",
    iconName: string,
    savingsMetric: string
  ) => {
    const newFlow: AutomationFlow = {
      id: "flow_" + Date.now(),
      name,
      description,
      type,
      iconName,
      isActive: true,
      influencedDevices: type === "hybrid" ? 3 : 1,
      savingsMetric,
    };

    setState((prev) => ({
      ...prev,
      automations: [newFlow, ...prev.automations],
      notificationCount: prev.notificationCount + 1,
    }));
  };

  const handleDeleteAutomation = (id: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.filter((flow) => flow.id !== id),
    }));
  };

  const handleAutomateTip = (ruleName: string, desc: string, savingsMetric: string) => {
    // Creates a customized automation rule in response to dynamic tips
    handleAddNewAutomation(
      ruleName,
      desc,
      "energy",
      "eco",
      savingsMetric
    );
  };

  const handleUpdateGridStandard = (
    standard: "Northern European" | "North American" | "Asian-Pacific" | "Global Smart Grid"
  ) => {
    setState((prev) => ({
      ...prev,
      gridStandard: standard,
    }));
  };

  const handleResetSimulatedData = () => {
    setState((prev) => ({
      ...prev,
      appliances: DEFAULT_APPLIANCES,
      automations: DEFAULT_AUTOMATIONS,
      energyToday: 12.4,
      waterToday: 240,
      estimatedSavings: 42.00,
      dailySavings: 4.20,
      carbonOffset: 12.4,
      efficiencyScore: 88,
      notificationCount: 0,
    }));
    setIsPeakWindowScheduled(false);
  };

  const handleUpdateSavingsRate = (newSavingsRate: number) => {
    setState((prev) => ({
      ...prev,
      estimatedSavings: parseFloat(newSavingsRate.toFixed(2)),
    }));
  };

  const handleClearNotifications = () => {
    setState((prev) => ({
      ...prev,
      notificationCount: 0,
    }));
  };

  const renderActiveTab = () => {
    switch (state.currentTab) {
      case "dashboard":
        return (
          <DashboardScreen
            state={state}
            onToggleAppliance={handleToggleAppliance}
            onSchedulePeakWindow={() => {
              setIsPeakWindowScheduled(!isPeakWindowScheduled);
              if (!isPeakWindowScheduled) {
                handleAddNewAutomation(
                  "Peak Rate Charging Limit",
                  "Automates Tesla/EV charge rate configurations during off-peak slots (11 PM - 5 AM).",
                  "energy",
                  "ev_station",
                  "-$14.50 month"
                );
              }
            }}
            isPeakWindowScheduled={isPeakWindowScheduled}
            onOpenAssistant={() => setIsAiModalOpen(true)}
          />
        );
      case "usage":
        return (
          <UsageScreen
            state={state}
            onAutomateTip={handleAutomateTip}
          />
        );
      case "automations":
        return (
          <AutomationsScreen
            state={state}
            onToggleAutomation={handleToggleAutomation}
            onAddNewAutomation={handleAddNewAutomation}
            onDeleteAutomation={handleDeleteAutomation}
          />
        );
      case "settings":
        return (
          <SettingsScreen
            state={state}
            onUpdateGridStandard={handleUpdateGridStandard}
            onResetSimulatedData={handleResetSimulatedData}
            onUpdateSavingsRate={handleUpdateSavingsRate}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-[#f8f9ff] text-[#0b1c30] min-h-screen relative font-sans antialiased pb-28">
      {/* Top Bar Navigation Brand & Profile actions */}
      <Header
        state={state}
        onClearNotifications={handleClearNotifications}
      />

      {/* Main Container Stage wrapper */}
      <main className="max-w-5xl mx-auto px-6 py-6" id="ecosync-main-screen-flow">
        {renderActiveTab()}
      </main>

      {/* Persistent floating Sparkles trigger for Gemini AI assistant */}
      <button
        onClick={() => setIsAiModalOpen(true)}
        id="btn-ai-floating-trigger"
        title="Open EcoSync Gemini Intelligence Optimizer"
        className="fixed bottom-20 right-6 z-40 bg-gradient-to-r from-[#006d32] to-[#00d166] text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center justify-center border-2 border-white cursor-pointer"
      >
        <Sparkles className="w-5.5 h-5.5 animate-pulse" />
      </button>

      {/* Interactive Chatbot Overlay modal */}
      <AIAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        state={state}
        onAddAutomation={handleAddNewAutomation}
      />

      {/* Fixed bottom navigation drawer matching screenshot layouts */}
      <BottomNavBar
        currentTab={state.currentTab}
        onChangeTab={(tab) =>
          setState((prev) => ({
            ...prev,
            currentTab: tab,
          }))
        }
      />
    </div>
  );
}

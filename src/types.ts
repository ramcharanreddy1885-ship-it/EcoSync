export interface Appliance {
  id: string;
  name: string;
  category: "energy" | "water";
  iconName: string; // lucide icon name
  currentDraw: number; // in kW or L/min
  dailyConsumption: number; // cumulative today in kWh or L
  unit: string;
  isActive: boolean;
  efficiencyTrend: string; // e.g. "+4% vs LW", "Stable", "-12% vs LW"
  efficiencyTrendType: "increase" | "decrease" | "stable";
}

export interface AutomationFlow {
  id: string;
  name: string;
  description: string;
  type: "energy" | "water" | "hybrid";
  iconName: string;
  isActive: boolean;
  influencedDevices: number;
  savingsMetric: string; // e.g. "-15% kWh", "Idle", "Active"
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface EcoState {
  currentTab: "dashboard" | "usage" | "automations" | "settings";
  appliances: Appliance[];
  automations: AutomationFlow[];
  energyToday: number; // cumulative in kWh
  waterToday: number; // cumulative in Liters
  estimatedSavings: number; // in $
  dailySavings: number; // in $
  carbonOffset: number; // in kg
  efficiencyScore: number; // out of 100
  gridStandard: "Northern European" | "North American" | "Asian-Pacific" | "Global Smart Grid";
  notificationCount: number;
}

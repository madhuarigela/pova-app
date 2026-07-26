"use client";
import { useState } from "react";
import { X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LogSymptomsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveLog: (logData: {
    flow?: string;
    painLevel: number;
    energyLevel: number;
    symptoms: string[];
    mood?: string;
    notes?: string;
  }) => void;
  initialTab?: "symptoms" | "mood" | "notes";
}

const FLOW_OPTIONS = ["Spotting", "Light", "Medium", "Heavy"];

const SYMPTOM_TAGS = [
  "Cramps", "Fatigue", "Headache", "Bloating", 
  "Acne", "Backache", "Nausea", "Breast Tenderness", 
  "Insomnia", "Cravings", "Dizziness", "Mood Swings"
];

const MOOD_TAGS = [
  "Calm 😊", "Happy 😄", "Energetic ⚡", "Anxious 😰", 
  "Irritable 😠", "Sad 😢", "Focused 🎯", "Exhausted 😴"
];

export function LogSymptomsModal({ isOpen, onClose, onSaveLog, initialTab = "symptoms" }: LogSymptomsModalProps) {
  const [activeTab, setActiveTab] = useState<"symptoms" | "mood" | "notes">(initialTab);
  const [selectedFlow, setSelectedFlow] = useState<string>("Medium");
  const [painLevel, setPainLevel] = useState<number>(2);
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(["Cramps"]);
  const [selectedMood, setSelectedMood] = useState<string>("Calm 😊");
  const [notesText, setNotesText] = useState<string>("");

  if (!isOpen) return null;

  const toggleSymptom = (tag: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    onSaveLog({
      flow: selectedFlow,
      painLevel,
      energyLevel,
      symptoms: selectedSymptoms,
      mood: selectedMood,
      notes: notesText,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm animate-fade-up">
      <div className="w-full max-w-lg rounded-3xl bg-surface border border-border shadow-soft p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div>
            <h2 className="font-display font-bold text-xl text-ink">Log Daily Entry</h2>
            <p className="text-xs text-ink-muted">Record symptoms, flow, energy & mood</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-ink-muted hover:text-ink hover:bg-surface-raised transition"
            aria-label="Close Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-surface-raised p-1 rounded-2xl border border-border text-xs font-semibold">
          <button
            onClick={() => setActiveTab("symptoms")}
            className={`flex-1 py-2 rounded-xl transition ${
              activeTab === "symptoms" ? "bg-surface text-plum-700 dark:text-plum-300 shadow-xs" : "text-ink-muted"
            }`}
          >
            Flow & Symptoms
          </button>
          <button
            onClick={() => setActiveTab("mood")}
            className={`flex-1 py-2 rounded-xl transition ${
              activeTab === "mood" ? "bg-surface text-plum-700 dark:text-plum-300 shadow-xs" : "text-ink-muted"
            }`}
          >
            Mood & Energy
          </button>
          <button
            onClick={() => setActiveTab("notes")}
            className={`flex-1 py-2 rounded-xl transition ${
              activeTab === "notes" ? "bg-surface text-plum-700 dark:text-plum-300 shadow-xs" : "text-ink-muted"
            }`}
          >
            Journal Notes
          </button>
        </div>

        {/* Tab 1: Flow & Symptoms */}
        {activeTab === "symptoms" && (
          <div className="space-y-4 text-xs">
            {/* Flow Intensity */}
            <div>
              <label className="font-semibold text-ink block mb-2">Menstrual Flow</label>
              <div className="grid grid-cols-4 gap-2">
                {FLOW_OPTIONS.map((flow) => (
                  <button
                    key={flow}
                    onClick={() => setSelectedFlow(flow)}
                    className={`py-2 rounded-xl border text-center font-medium transition ${
                      selectedFlow === flow
                        ? "bg-rose-500 text-white border-rose-600 shadow-sm"
                        : "bg-surface-raised border-border text-ink hover:border-rose-300"
                    }`}
                  >
                    {flow}
                  </button>
                ))}
              </div>
            </div>

            {/* Pain Scale Slider */}
            <div>
              <div className="flex justify-between font-semibold text-ink mb-1">
                <span>Pain Level Scale</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold">{painLevel}/5</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={painLevel}
                onChange={(e) => setPainLevel(Number(e.target.value))}
                className="w-full accent-rose-500 bg-surface-raised rounded-lg h-2"
              />
              <div className="flex justify-between text-[10px] text-ink-faint mt-1">
                <span>None (0)</span>
                <span>Mild (2)</span>
                <span>Severe (5)</span>
              </div>
            </div>

            {/* Symptom Tags */}
            <div>
              <label className="font-semibold text-ink block mb-2">Physical Symptoms</label>
              <div className="flex flex-wrap gap-2">
                {SYMPTOM_TAGS.map((tag) => {
                  const isSel = selectedSymptoms.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleSymptom(tag)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${
                        isSel
                          ? "bg-plum-700 text-white border-plum-800 shadow-xs"
                          : "bg-surface-raised border-border text-ink hover:bg-plum-50"
                      }`}
                    >
                      {isSel && <Check className="h-3 w-3" />}
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Mood & Energy */}
        {activeTab === "mood" && (
          <div className="space-y-4 text-xs">
            {/* Energy Slider */}
            <div>
              <div className="flex justify-between font-semibold text-ink mb-1">
                <span>Energy Level</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">{energyLevel}/5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="w-full accent-amber-500 bg-surface-raised rounded-lg h-2"
              />
              <div className="flex justify-between text-[10px] text-ink-faint mt-1">
                <span>Exhausted (1)</span>
                <span>Balanced (3)</span>
                <span>High Energy (5)</span>
              </div>
            </div>

            {/* Mood Chips */}
            <div>
              <label className="font-semibold text-ink block mb-2">Select Primary Mood</label>
              <div className="grid grid-cols-2 gap-2">
                {MOOD_TAGS.map((mood) => (
                  <button
                    key={mood}
                    onClick={() => setSelectedMood(mood)}
                    className={`p-2.5 rounded-xl border text-left font-medium transition ${
                      selectedMood === mood
                        ? "bg-amber-500/15 border-amber-500 text-amber-900 dark:text-amber-200 font-bold"
                        : "bg-surface-raised border-border text-ink hover:bg-amber-500/10"
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Journal Notes */}
        {activeTab === "notes" && (
          <div className="space-y-2 text-xs">
            <label className="font-semibold text-ink block">Daily Thoughts & Observations</label>
            <textarea
              rows={5}
              placeholder="Record any specific cravings, stress triggers, physical notes, or thoughts for today..."
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              className="w-full p-3 rounded-2xl border border-border bg-surface text-ink text-xs focus:ring-2 focus:ring-plum-500 focus:outline-none"
            />
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
          <Button variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button size="md" className="bg-plum-700 hover:bg-plum-900 text-white" onClick={handleSave}>
            Save Log Entry
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { ACCENT_PRESETS, saveAccentColor, getAccentColor } from "@/hooks/use-accent-color";
import { useAuth } from "@/hooks/use-auth";

const AccentColorPicker = () => {
  const { user } = useAuth();
  const [current, setCurrent] = useState(getAccentColor());

  const handlePreset = (hex: string) => {
    setCurrent(hex);
    saveAccentColor(hex, user?.id);
  };

  return (
    <div className="flex flex-wrap gap-4">
      {ACCENT_PRESETS.map((preset) => {
        const isActive = current === preset.hex;
        return (
          <motion.button
            key={preset.name}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePreset(preset.hex)}
            className="relative w-14 h-14 rounded-full border-2 transition-all"
            style={{
              backgroundColor: preset.hex,
              borderColor: isActive ? "hsl(var(--foreground))" : "transparent",
            }}
          >
            {isActive && (
              <Check size={20} className="absolute inset-0 m-auto text-white drop-shadow" />
            )}
          </motion.button>
        );
      })}
    </div>
  );
};

export default AccentColorPicker;

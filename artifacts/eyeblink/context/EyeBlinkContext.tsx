import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export interface MonitoredApp {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
  category: "monitored" | "safe";
}

export interface EyeBlinkSettings {
  isEnabled: boolean;
  blinkInterval: number;
  overlayDuration: number;
  kidModeEnabled: boolean;
  floatingButtonEnabled: boolean;
  monitoredApps: MonitoredApp[];
}

const DEFAULT_MONITORED_APPS: MonitoredApp[] = [
  { id: "youtube", name: "YouTube", icon: "youtube", enabled: true, category: "monitored" },
  { id: "instagram", name: "Instagram", icon: "instagram", enabled: true, category: "monitored" },
  { id: "tiktok", name: "TikTok", icon: "music", enabled: true, category: "monitored" },
  { id: "facebook", name: "Facebook", icon: "facebook", enabled: true, category: "monitored" },
  { id: "snapchat", name: "Snapchat", icon: "camera", enabled: true, category: "monitored" },
  { id: "twitter", name: "X (Twitter)", icon: "twitter", enabled: true, category: "monitored" },
  { id: "threads", name: "Threads", icon: "at-sign", enabled: true, category: "monitored" },
  { id: "reddit", name: "Reddit", icon: "message-circle", enabled: true, category: "monitored" },
  { id: "linkedin", name: "LinkedIn", icon: "linkedin", enabled: false, category: "monitored" },
  { id: "pinterest", name: "Pinterest", icon: "image", enabled: false, category: "monitored" },
  { id: "whatsapp", name: "WhatsApp", icon: "message-circle", enabled: false, category: "safe" },
  { id: "telegram", name: "Telegram", icon: "send", enabled: false, category: "safe" },
  { id: "maps", name: "Maps", icon: "map", enabled: false, category: "safe" },
  { id: "photos", name: "Photos / Gallery", icon: "image", enabled: false, category: "safe" },
];

const DEFAULT_SETTINGS: EyeBlinkSettings = {
  isEnabled: false,
  blinkInterval: 5,
  overlayDuration: 0.5,
  kidModeEnabled: false,
  floatingButtonEnabled: true,
  monitoredApps: DEFAULT_MONITORED_APPS,
};

interface EyeBlinkContextType {
  settings: EyeBlinkSettings;
  showOverlay: boolean;
  currentAnimation: number;
  toggleEnabled: () => void;
  updateSetting: <K extends keyof EyeBlinkSettings>(key: K, value: EyeBlinkSettings[K]) => void;
  toggleApp: (appId: string) => void;
  triggerBlink: () => void;
}

const EyeBlinkContext = createContext<EyeBlinkContextType | null>(null);

const STORAGE_KEY = "@eyeblink_settings";

export function EyeBlinkProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<EyeBlinkSettings>(DEFAULT_SETTINGS);
  const [showOverlay, setShowOverlay] = useState(false);
  const [currentAnimation, setCurrentAnimation] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const animationIndexRef = useRef(0);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (settings.isEnabled) {
      startInterval();
    } else {
      stopInterval();
    }
    return () => stopInterval();
  }, [settings.isEnabled, settings.blinkInterval]);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<EyeBlinkSettings>;
        setSettings((prev) => ({ ...prev, ...parsed }));
      }
    } catch {}
  };

  const saveSettings = async (newSettings: EyeBlinkSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
    } catch {}
  };

  const startInterval = useCallback(() => {
    stopInterval();
    intervalRef.current = setInterval(() => {
      triggerBlink();
    }, settings.blinkInterval * 1000);
  }, [settings.blinkInterval, settings.overlayDuration, settings.kidModeEnabled]);

  const stopInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const triggerBlink = useCallback(() => {
    const nextAnim = (animationIndexRef.current + 1) % 5;
    animationIndexRef.current = nextAnim;
    setCurrentAnimation(nextAnim);
    setShowOverlay(true);
    setTimeout(() => {
      setShowOverlay(false);
    }, settings.overlayDuration * 1000);
  }, [settings.overlayDuration]);

  const toggleEnabled = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, isEnabled: !prev.isEnabled };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateSetting = useCallback(
    <K extends keyof EyeBlinkSettings>(key: K, value: EyeBlinkSettings[K]) => {
      setSettings((prev) => {
        const next = { ...prev, [key]: value };
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const toggleApp = useCallback((appId: string) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        monitoredApps: prev.monitoredApps.map((app) =>
          app.id === appId ? { ...app, enabled: !app.enabled } : app
        ),
      };
      saveSettings(next);
      return next;
    });
  }, []);

  return (
    <EyeBlinkContext.Provider
      value={{
        settings,
        showOverlay,
        currentAnimation,
        toggleEnabled,
        updateSetting,
        toggleApp,
        triggerBlink,
      }}
    >
      {children}
    </EyeBlinkContext.Provider>
  );
}

export function useEyeBlink() {
  const ctx = useContext(EyeBlinkContext);
  if (!ctx) throw new Error("useEyeBlink must be used within EyeBlinkProvider");
  return ctx;
}

import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { MonitoredApp, useEyeBlink } from "@/context/EyeBlinkContext";

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function SettingRow({
  icon,
  label,
  subtitle,
  right,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.settingRow,
        pressed && onPress ? { backgroundColor: Colors.surface } : null,
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View
        style={[
          styles.settingIcon,
          { backgroundColor: danger ? "rgba(255,71,87,0.15)" : Colors.accentDim },
        ]}
      >
        <Feather
          name={icon as any}
          size={16}
          color={danger ? Colors.danger : Colors.accent}
        />
      </View>
      <View style={styles.settingLabel}>
        <Text style={[styles.settingText, danger && { color: Colors.danger }]}>
          {label}
        </Text>
        {subtitle ? (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  suffix?: string;
}) {
  const decrement = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    onChange(Math.max(min, parseFloat((value - step).toFixed(2))));
  };
  const increment = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    onChange(Math.min(max, parseFloat((value + step).toFixed(2))));
  };

  return (
    <View style={styles.numInput}>
      <Pressable
        style={styles.numBtn}
        onPress={decrement}
        disabled={value <= min}
      >
        <Feather name="minus" size={14} color={value <= min ? Colors.border : Colors.textPrimary} />
      </Pressable>
      <Text style={styles.numValue}>
        {value}{suffix}
      </Text>
      <Pressable
        style={styles.numBtn}
        onPress={increment}
        disabled={value >= max}
      >
        <Feather name="plus" size={14} color={value >= max ? Colors.border : Colors.textPrimary} />
      </Pressable>
    </View>
  );
}

function AppToggleRow({ app }: { app: MonitoredApp }) {
  const { toggleApp } = useEyeBlink();

  return (
    <View style={styles.appRow}>
      <View
        style={[
          styles.appIcon,
          {
            backgroundColor: app.enabled
              ? Colors.accentDim
              : "rgba(255,255,255,0.05)",
          },
        ]}
      >
        <Feather
          name={app.icon as any}
          size={14}
          color={app.enabled ? Colors.accent : Colors.textSecondary}
        />
      </View>
      <View style={styles.appInfo}>
        <Text style={styles.appName}>{app.name}</Text>
        <Text style={styles.appCategory}>
          {app.category === "safe" ? "Safe app" : "Social media"}
        </Text>
      </View>
      <Switch
        value={app.enabled}
        onValueChange={() => {
          if (Platform.OS !== "web") Haptics.selectionAsync();
          toggleApp(app.id);
        }}
        trackColor={{ false: Colors.border, true: Colors.accentDim }}
        thumbColor={app.enabled ? Colors.accent : Colors.textSecondary}
        ios_backgroundColor={Colors.border}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, updateSetting } = useEyeBlink();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;
  const [showSafe, setShowSafe] = useState(false);

  const monitoredApps = settings.monitoredApps.filter((a) => a.category === "monitored");
  const safeApps = settings.monitoredApps.filter((a) => a.category === "safe");

  return (
    <View style={[styles.container, { backgroundColor: Colors.darkBg }]}>
      <View style={[styles.titleBar, { paddingTop: topInset + 12 }]}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.titleSub}>Customize your eye care</Text>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomInset + 100 },
        ]}
      >
        <SectionHeader title="Blink Timing" />
        <View style={styles.card}>
          <SettingRow
            icon="clock"
            label="Blink Interval"
            subtitle="How often the overlay appears"
            right={
              <NumberInput
                value={settings.blinkInterval}
                onChange={(v) => updateSetting("blinkInterval", v)}
                min={1}
                max={60}
                step={1}
                suffix="s"
              />
            }
          />
          <View style={styles.divider} />
          <SettingRow
            icon="zap"
            label="Overlay Duration"
            subtitle="How long the black screen shows"
            right={
              <NumberInput
                value={settings.overlayDuration}
                onChange={(v) => updateSetting("overlayDuration", v)}
                min={0.1}
                max={2}
                step={0.1}
                suffix="s"
              />
            }
          />
        </View>

        <SectionHeader title="Features" />
        <View style={styles.card}>
          <SettingRow
            icon="heart"
            label="Kid Mode"
            subtitle="Show animated eyes on overlay"
            right={
              <Switch
                value={settings.kidModeEnabled}
                onValueChange={(v) => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  updateSetting("kidModeEnabled", v);
                }}
                trackColor={{ false: Colors.border, true: Colors.accentDim }}
                thumbColor={settings.kidModeEnabled ? Colors.accent : Colors.textSecondary}
                ios_backgroundColor={Colors.border}
              />
            }
          />
          <View style={styles.divider} />
          <SettingRow
            icon="layers"
            label="Floating Button"
            subtitle="Quick access control bubble"
            right={
              <Switch
                value={settings.floatingButtonEnabled}
                onValueChange={(v) => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  updateSetting("floatingButtonEnabled", v);
                }}
                trackColor={{ false: Colors.border, true: Colors.accentDim }}
                thumbColor={settings.floatingButtonEnabled ? Colors.accent : Colors.textSecondary}
                ios_backgroundColor={Colors.border}
              />
            }
          />
        </View>

        <SectionHeader title="Monitored Apps" />
        <View style={styles.card}>
          {monitoredApps.map((app, i) => (
            <React.Fragment key={app.id}>
              <AppToggleRow app={app} />
              {i < monitoredApps.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.showMoreBtn,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={() => setShowSafe(!showSafe)}
        >
          <Feather
            name={showSafe ? "chevron-up" : "chevron-down"}
            size={14}
            color={Colors.textSecondary}
          />
          <Text style={styles.showMoreText}>
            {showSafe ? "Hide safe apps" : "Show safe apps (not monitored by default)"}
          </Text>
        </Pressable>

        {showSafe && (
          <>
            <SectionHeader title="Safe Apps" />
            <View style={styles.card}>
              {safeApps.map((app, i) => (
                <React.Fragment key={app.id}>
                  <AppToggleRow app={app} />
                  {i < safeApps.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          </>
        )}

        <View style={styles.disclaimer}>
          <Feather name="info" size={14} color={Colors.textSecondary} />
          <Text style={styles.disclaimerText}>
            App detection works within EyeBlink's session. For full background monitoring, the app needs to be running.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  titleBar: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  titleSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  settingLabel: {
    flex: 1,
  },
  settingText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.textPrimary,
  },
  settingSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  numInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  numBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
  },
  numValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textPrimary,
    minWidth: 36,
    textAlign: "center",
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  appIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.textPrimary,
  },
  appCategory: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginTop: 1,
  },
  showMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  showMoreText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  disclaimer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 24,
    padding: 14,
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});

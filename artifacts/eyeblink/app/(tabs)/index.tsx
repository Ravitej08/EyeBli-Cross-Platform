import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { PowerToggle } from "@/components/PowerToggle";
import { useEyeBlink } from "@/context/EyeBlinkContext";

export default function HomeScreen() {
  const { settings, toggleEnabled, triggerBlink } = useEyeBlink();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60 }),
    ]).start();
  }, []);

  const activeApps = settings.monitoredApps.filter((a) => a.enabled);
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: Colors.darkBg }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topInset + 20, paddingBottom: bottomInset + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.inner,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <View style={styles.logoIcon}>
                <Feather name="eye" size={20} color={Colors.accent} />
              </View>
              <Text style={styles.logoText}>EyeBlink</Text>
            </View>
            <Text style={styles.tagline}>Protect your vision</Text>
          </View>

          <View style={styles.toggleSection}>
            <PowerToggle isEnabled={settings.isEnabled} onToggle={toggleEnabled} />
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: settings.isEnabled
                      ? Colors.success
                      : Colors.textSecondary,
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: settings.isEnabled ? Colors.textPrimary : Colors.textSecondary },
                ]}
              >
                {settings.isEnabled ? "EyeBlink Active" : "EyeBlink Disabled"}
              </Text>
            </View>
            {settings.isEnabled && (
              <Text style={styles.intervalText}>
                Blinking every {settings.blinkInterval}s
              </Text>
            )}
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Feather name="clock" size={18} color={Colors.accent} />
              <Text style={styles.statValue}>{settings.blinkInterval}s</Text>
              <Text style={styles.statLabel}>Interval</Text>
            </View>
            <View style={styles.statCard}>
              <Feather name="zap" size={18} color={Colors.accent} />
              <Text style={styles.statValue}>{settings.overlayDuration}s</Text>
              <Text style={styles.statLabel}>Duration</Text>
            </View>
            <View style={styles.statCard}>
              <Feather name="smartphone" size={18} color={Colors.accent} />
              <Text style={styles.statValue}>{activeApps.length}</Text>
              <Text style={styles.statLabel}>Apps</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Info</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: Colors.accentDim }]}>
                  <Feather name="eye" size={16} color={Colors.accent} />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Blink Overlay</Text>
                  <Text style={styles.infoValue}>
                    {settings.kidModeEnabled ? "Kid Mode (animated)" : "Standard (black screen)"}
                  </Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: settings.kidModeEnabled ? "rgba(255, 71, 87, 0.15)" : Colors.accentDim }]}>
                  <Feather
                    name="heart"
                    size={16}
                    color={settings.kidModeEnabled ? Colors.danger : Colors.accent}
                  />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Kid Mode</Text>
                  <Text style={[styles.infoValue, { color: settings.kidModeEnabled ? Colors.danger : Colors.textSecondary }]}>
                    {settings.kidModeEnabled ? "Enabled" : "Disabled"}
                  </Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: Colors.accentDim }]}>
                  <Feather name="layers" size={16} color={Colors.accent} />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoLabel}>Floating Button</Text>
                  <Text style={styles.infoValue}>
                    {settings.floatingButtonEnabled ? "Enabled" : "Disabled"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Monitored Apps</Text>
            <View style={styles.appsGrid}>
              {activeApps.slice(0, 6).map((app) => (
                <View key={app.id} style={styles.appChip}>
                  <Feather name={app.icon as any} size={12} color={Colors.accent} />
                  <Text style={styles.appChipText}>{app.name}</Text>
                </View>
              ))}
              {activeApps.length > 6 && (
                <View style={[styles.appChip, { backgroundColor: Colors.surface }]}>
                  <Text style={[styles.appChipText, { color: Colors.textSecondary }]}>
                    +{activeApps.length - 6} more
                  </Text>
                </View>
              )}
              {activeApps.length === 0 && (
                <Text style={styles.noAppsText}>No apps selected — go to Settings</Text>
              )}
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.testButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() => {
              if (Platform.OS !== "web") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              triggerBlink();
            }}
          >
            <Feather name="eye" size={18} color={Colors.accent} />
            <Text style={styles.testButtonText}>Test Blink</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  inner: {
    flex: 1,
  },
  header: {
    marginBottom: 32,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.accentDim,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0,217,192,0.3)",
  },
  logoText: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    marginLeft: 46,
  },
  toggleSection: {
    alignItems: "center",
    marginBottom: 32,
    gap: 12,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  intervalText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  infoCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
  },
  infoDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  appsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  appChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accentDim,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,217,192,0.2)",
  },
  appChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.accent,
  },
  noAppsText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
  testButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.accentDim,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "rgba(0,217,192,0.3)",
  },
  testButtonText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accent,
  },
});

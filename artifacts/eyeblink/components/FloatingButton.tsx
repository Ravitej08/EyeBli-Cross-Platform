import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useEyeBlink } from "@/context/EyeBlinkContext";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");
const BTN_SIZE = 48;
const EDGE_MARGIN = 8;

export function FloatingButton() {
  const { settings, toggleEnabled } = useEyeBlink();
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuAnim = useRef(new Animated.Value(0)).current;

  const position = useRef(
    new Animated.ValueXY({
      x: SCREEN_W - BTN_SIZE - EDGE_MARGIN,
      y: SCREEN_H * 0.35,
    })
  ).current;

  const isDragging = useRef(false);

  const snapToEdge = (x: number, y: number) => {
    const snapX = x < SCREEN_W / 2 ? EDGE_MARGIN : SCREEN_W - BTN_SIZE - EDGE_MARGIN;
    const clampY = Math.max(
      insets.top + 60,
      Math.min(y, SCREEN_H - insets.bottom - BTN_SIZE - 60)
    );
    Animated.spring(position, {
      toValue: { x: snapX, y: clampY },
      useNativeDriver: false,
      tension: 80,
      friction: 10,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,
      onPanResponderGrant: () => {
        isDragging.current = false;
        position.extractOffset();
      },
      onPanResponderMove: (_, gs) => {
        if (Math.abs(gs.dx) > 3 || Math.abs(gs.dy) > 3) {
          isDragging.current = true;
        }
        position.setValue({ x: gs.dx, y: gs.dy });
      },
      onPanResponderRelease: (_, gs) => {
        position.flattenOffset();
        const vals = position as any;
        const cx = vals._value.x + gs.dx;
        const cy = vals._value.y + gs.dy;
        if (isDragging.current) {
          snapToEdge(cx, cy);
          setMenuOpen(false);
        }
      },
    })
  ).current;

  const toggleMenu = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const next = !menuOpen;
    setMenuOpen(next);
    Animated.spring(menuAnim, {
      toValue: next ? 1 : 0,
      useNativeDriver: true,
      tension: 80,
      friction: 10,
    }).start();
  };

  const handleToggle = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    toggleEnabled();
    setMenuOpen(false);
    Animated.spring(menuAnim, { toValue: 0, useNativeDriver: true }).start();
  };

  const handleSettings = () => {
    setMenuOpen(false);
    Animated.spring(menuAnim, { toValue: 0, useNativeDriver: true }).start();
    router.push("/(tabs)/settings");
  };

  const menuOpacity = menuAnim;
  const menuScale = menuAnim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const menuTranslate = menuAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });

  if (!settings.floatingButtonEnabled) return null;

  return (
    <Animated.View
      style={[styles.floatingContainer, position.getLayout()]}
      {...panResponder.panHandlers}
    >
      {menuOpen && (
        <Animated.View
          style={[
            styles.menu,
            {
              opacity: menuOpacity,
              transform: [{ scale: menuScale }, { translateY: menuTranslate }],
            },
          ]}
        >
          <Pressable style={styles.menuItem} onPress={handleToggle}>
            <Feather
              name={settings.isEnabled ? "power" : "power"}
              size={16}
              color={settings.isEnabled ? Colors.danger : Colors.success}
            />
            <View style={styles.menuItemDot} />
          </Pressable>
          <View style={styles.menuDivider} />
          <Pressable style={styles.menuItem} onPress={handleSettings}>
            <Feather name="settings" size={16} color={Colors.textSecondary} />
          </Pressable>
        </Animated.View>
      )}
      <Pressable
        style={[
          styles.button,
          { backgroundColor: settings.isEnabled ? Colors.accent : Colors.surface },
        ]}
        onPress={toggleMenu}
      >
        <Feather
          name="eye"
          size={22}
          color={settings.isEnabled ? Colors.navy : Colors.textSecondary}
        />
        {settings.isEnabled && <View style={styles.activeDot} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: "absolute",
    zIndex: 9999,
    alignItems: "center",
  },
  button: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1,
    borderColor: "rgba(0,217,192,0.3)",
  },
  activeDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.navy,
    borderWidth: 1.5,
    borderColor: Colors.navy,
  },
  menu: {
    position: "absolute",
    bottom: BTN_SIZE + 8,
    right: 0,
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 8,
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 20,
    minWidth: 48,
    alignItems: "center",
  },
  menuItem: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.surface,
  },
  menuItemDot: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  menuDivider: {
    width: "80%",
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 2,
  },
});

import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  StyleSheet,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

interface EyeAnimationProps {
  animIndex: number;
}

function EyeAnimation1() {
  const blinkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(blinkAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(blinkAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
      Animated.timing(blinkAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(blinkAnim, { toValue: 0, duration: 80, useNativeDriver: true }),
    ]).start();
  }, []);

  const scaleY = blinkAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.05] });

  return (
    <View style={styles.eyeContainer}>
      <Animated.View style={[styles.eyeOuter, { transform: [{ scaleY }] }]}>
        <View style={styles.eyeInner}>
          <View style={styles.pupil} />
        </View>
      </Animated.View>
      <View style={styles.lashRow}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.lash, { height: 14 + i * 3 }]} />
        ))}
      </View>
    </View>
  );
}

function EyeAnimation2() {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.3, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 0.05, duration: 200, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const opacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });

  return (
    <View style={styles.eyeContainer}>
      <Animated.View
        style={[styles.eyeOuter, { transform: [{ scale: scaleAnim }] }]}
      >
        <Animated.View style={[styles.eyeInner, { opacity }]}>
          <View style={styles.pupil} />
          <View style={styles.highlight} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

function EyeAnimation3() {
  const topLidAnim = useRef(new Animated.Value(0)).current;
  const bottomLidAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(topLidAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.timing(bottomLidAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]),
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(topLidAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
        Animated.timing(bottomLidAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const topTranslate = topLidAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 30] });
  const bottomTranslate = bottomLidAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -30] });

  return (
    <View style={styles.eyeContainer}>
      <View style={[styles.eyeOuter, { overflow: "hidden" }]}>
        <View style={styles.eyeInner}>
          <View style={styles.pupil} />
          <View style={styles.highlight} />
        </View>
        <Animated.View
          style={[
            styles.lid,
            styles.topLid,
            { transform: [{ translateY: topTranslate }] },
          ]}
        />
        <Animated.View
          style={[
            styles.lid,
            styles.bottomLid,
            { transform: [{ translateY: bottomTranslate }] },
          ]}
        />
      </View>
    </View>
  );
}

function EyeAnimation4() {
  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(spinAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.1, duration: 200, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const rotate = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <View style={styles.eyeContainer}>
      <Animated.View
        style={[
          styles.eyeOuter,
          { transform: [{ rotate }, { scale: scaleAnim }] },
        ]}
      >
        <View style={styles.eyeInner}>
          <View style={styles.pupil} />
        </View>
      </Animated.View>
      {[0, 60, 120, 180, 240, 300].map((angle, i) => (
        <View
          key={i}
          style={[
            styles.sparkle,
            {
              transform: [
                { rotate: `${angle}deg` },
                { translateX: 55 },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

function EyeAnimation5() {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const eyeScaleY = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(eyeScaleY, { toValue: 0.05, duration: 80, useNativeDriver: true }),
      Animated.timing(eyeScaleY, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(bounceAnim, { toValue: -20, duration: 120, useNativeDriver: true }),
      Animated.timing(eyeScaleY, { toValue: 0.05, duration: 60, useNativeDriver: true }),
      Animated.timing(eyeScaleY, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(bounceAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.eyeContainer}>
      <Animated.View
        style={[
          styles.eyeOuter,
          {
            transform: [
              { translateY: bounceAnim },
              { scaleY: eyeScaleY },
            ],
          },
        ]}
      >
        <View style={styles.eyeInner}>
          <View style={styles.pupil} />
          <View style={styles.highlight} />
        </View>
      </Animated.View>
    </View>
  );
}

const animations = [EyeAnimation1, EyeAnimation2, EyeAnimation3, EyeAnimation4, EyeAnimation5];

interface BlinkOverlayProps {
  visible: boolean;
  kidMode: boolean;
  animIndex: number;
}

export function BlinkOverlay({ visible, kidMode, animIndex }: BlinkOverlayProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, { toValue: 1, duration: 60, useNativeDriver: true }).start();
    } else {
      Animated.timing(fadeAnim, { toValue: 0, duration: 80, useNativeDriver: true }).start();
    }
  }, [visible]);

  const AnimComponent = animations[animIndex % animations.length];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      hardwareAccelerated
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        {kidMode && <AnimComponent />}
        {kidMode && (
          <View style={styles.blinkText}>
            {/* intentionally empty — icon-only */}
          </View>
        )}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  eyeContainer: {
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  eyeOuter: {
    width: 100,
    height: 60,
    borderRadius: 50,
    backgroundColor: "#001a14",
    borderWidth: 3,
    borderColor: "#00D9C0",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  eyeInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#00D9C0",
    justifyContent: "center",
    alignItems: "center",
  },
  pupil: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#000",
  },
  highlight: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  lashRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
  },
  lash: {
    width: 3,
    backgroundColor: "#00D9C0",
    borderRadius: 2,
  },
  lid: {
    position: "absolute",
    left: 0,
    right: 0,
    height: "60%",
    backgroundColor: "#000",
  },
  topLid: {
    top: 0,
  },
  bottomLid: {
    bottom: 0,
  },
  sparkle: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#00D9C0",
  },
  blinkText: {
    marginTop: 20,
  },
});

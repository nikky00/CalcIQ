import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  Timer as TimerIcon,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Flag,
} from "lucide-react-native";
import { AppBackground } from "@/components/app-background";
import { resolveUtilityTheme, type UtilityPalette } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type Tab = "stopwatch" | "countdown";

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor((ms % 1000) / 10);

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}.${pad(milliseconds)}`;
}

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

type TimerStyles = ReturnType<typeof createStyles>;

function Stopwatch({ theme, styles }: { theme: UtilityPalette; styles: TimerStyles }) {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);

  const start = useCallback(() => {
    startTimeRef.current = Date.now() - time;
    intervalRef.current = setInterval(() => {
      setTime(Date.now() - startTimeRef.current);
    }, 10);
    setIsRunning(true);
  }, [time]);

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
  }, []);

  const reset = () => {
    stop();
    setTime(0);
    setLaps([]);
  };

  const lap = () => {
    setLaps((prev) => [time, ...prev]);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Clock size={20} color={theme.accent} />
          </View>
          <Text style={styles.cardTitle}>Stopwatch</Text>
        </View>

        {/* Time Display */}
        <View style={styles.timeDisplay}>
          <Text style={styles.timeText}>{formatTime(time)}</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {!isRunning ? (
            <TouchableOpacity style={[styles.ctrlBtn, styles.primaryBtn]} onPress={start} activeOpacity={0.8}>
              <Play size={18} color="#fff" />
              <Text style={styles.ctrlBtnText}>Start</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.ctrlBtn, styles.secondaryBtn]} onPress={stop} activeOpacity={0.8}>
              <Pause size={18} color={theme.text} />
              <Text style={[styles.ctrlBtnText, { color: theme.text }]}>Stop</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.ctrlBtn, styles.outlineBtn, !isRunning && styles.disabledBtn]}
            onPress={lap}
            disabled={!isRunning}
            activeOpacity={0.8}
          >
            <Flag size={18} color={isRunning ? theme.text : theme.textMuted} />
            <Text style={[styles.ctrlBtnText, { color: isRunning ? theme.text : theme.textMuted }]}>Lap</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.ctrlBtn, styles.outlineBtn]} onPress={reset} activeOpacity={0.8}>
            <RotateCcw size={18} color={theme.text} />
            <Text style={[styles.ctrlBtnText, { color: theme.text }]}>Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Laps */}
        {laps.length > 0 && (
          <View style={styles.lapsContainer}>
            <Text style={styles.lapsTitle}>Laps</Text>
            {laps.map((lapTime, i) => (
              <View key={i} style={styles.lapRow}>
                <Text style={styles.lapLabel}>Lap {laps.length - i}</Text>
                <Text style={styles.lapTime}>{formatTime(lapTime)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function CountdownTimer({ theme, styles }: { theme: UtilityPalette; styles: TimerStyles }) {
  const QUICK_TIMES = [1, 5, 10, 15, 30];
  const [inputMinutes, setInputMinutes] = useState(5);
  const [timeLeft, setTimeLeft] = useState(5 * 60 * 1000);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
  }, []);

  const start = () => {
    setIsRunning(true);
    setIsFinished(false);
  };

  const reset = () => {
    stop();
    setTimeLeft(inputMinutes * 60 * 1000);
    setIsFinished(false);
  };

  const setQuickTime = (minutes: number) => {
    stop();
    setInputMinutes(minutes);
    setTimeLeft(minutes * 60 * 1000);
    setIsFinished(false);
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 10) {
            stop();
            setIsFinished(true);
            return 0;
          }
          return prev - 10;
        });
      }, 10);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const formatCountdown = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${pad(m)}:${pad(s)}`;
  };

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <TimerIcon size={20} color={theme.accent} />
          </View>
          <Text style={styles.cardTitle}>Countdown Timer</Text>
        </View>

        {/* Time Display */}
        <View style={styles.timeDisplay}>
          <Text style={[styles.timeText, isFinished && { color: theme.danger }]}> 
            {formatCountdown(timeLeft)}
          </Text>
          {isFinished && <Text style={styles.finishedText}>Time's up!</Text>}
        </View>

        {/* Quick Times */}
        <View style={styles.quickTimes}>
          {QUICK_TIMES.map((min) => (
            <TouchableOpacity
              key={min}
              style={[styles.quickBtn, isRunning && styles.disabledBtn]}
              onPress={() => setQuickTime(min)}
              disabled={isRunning}
              activeOpacity={0.8}
            >
              <Text style={[styles.quickBtnText, isRunning && { color: theme.textMuted }]}> 
                {min}m
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          {!isRunning ? (
            <TouchableOpacity style={[styles.ctrlBtn, styles.primaryBtn]} onPress={start} activeOpacity={0.8}>
              <Play size={18} color="#fff" />
              <Text style={styles.ctrlBtnText}>Start</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.ctrlBtn, styles.secondaryBtn]} onPress={stop} activeOpacity={0.8}>
              <Pause size={18} color={theme.text} />
              <Text style={[styles.ctrlBtnText, { color: theme.text }]}>Pause</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.ctrlBtn, styles.outlineBtn]} onPress={reset} activeOpacity={0.8}>
            <RotateCcw size={18} color={theme.text} />
            <Text style={[styles.ctrlBtnText, { color: theme.text }]}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export function Timer() {
  const [activeTab, setActiveTab] = useState<Tab>("stopwatch");
  const colorScheme = useColorScheme();
  const theme = resolveUtilityTheme(colorScheme);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppBackground>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Timer & Stopwatch</Text>
            <Text style={styles.subtitle}>Track time with precision</Text>
          </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "stopwatch" && styles.activeTab]}
            onPress={() => setActiveTab("stopwatch")}
            activeOpacity={0.8}
          >
            <Clock size={16} color={activeTab === "stopwatch" ? theme.accent : theme.textMuted} />
            <Text style={[styles.tabText, activeTab === "stopwatch" && styles.activeTabText]}>
              Stopwatch
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "countdown" && styles.activeTab]}
            onPress={() => setActiveTab("countdown")}
            activeOpacity={0.8}
          >
            <TimerIcon size={16} color={activeTab === "countdown" ? theme.accent : theme.textMuted} />
            <Text style={[styles.tabText, activeTab === "countdown" && styles.activeTabText]}>
              Countdown
            </Text>
          </TouchableOpacity>
        </View>

          {activeTab === "stopwatch" ? (
            <Stopwatch theme={theme} styles={styles} />
          ) : (
            <CountdownTimer theme={theme} styles={styles} />
          )}
        </ScrollView>
      </AppBackground>
    </SafeAreaView>
  );
}

// Provide a default export so Expo Router can render this screen.
export default Timer;

const createStyles = (theme: UtilityPalette) =>
  StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "transparent" },
  container: { padding: 18, paddingBottom: 36 },
  header: {
    marginBottom: 22,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
  },
  title: { fontSize: 24, fontWeight: "700", color: theme.text },
  subtitle: { fontSize: 13, color: theme.textSubtle, marginTop: 3 },
  tabBar: {
    flexDirection: "row",
    backgroundColor: theme.surface,
    borderRadius: 14,
    padding: 5,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  tab: {
    flex: 1, flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 6,
    paddingVertical: 10, borderRadius: 10,
  },
  activeTab: { backgroundColor: theme.accentSoft },
  tabText: { fontSize: 14, fontWeight: "600", color: theme.textMuted },
  activeTabText: { color: theme.accent },
  tabContent: {},
  card: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 20 },
  cardIcon: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: theme.accentSoft,
    alignItems: "center", justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: theme.text },
  timeDisplay: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
  },
  timeText: {
    fontSize: 56, fontWeight: "700", color: theme.text,
    fontVariant: ["tabular-nums"], letterSpacing: -1,
  },
  finishedText: { fontSize: 18, fontWeight: "600", color: theme.danger, marginTop: 8 },
  controls: { flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 8 },
  ctrlBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12,
  },
  ctrlBtnText: { fontSize: 15, fontWeight: "600", color: "#fff" },
  primaryBtn: { backgroundColor: theme.accent },
  secondaryBtn: { backgroundColor: theme.surfaceAlt },
  outlineBtn: { backgroundColor: "transparent", borderWidth: 1, borderColor: theme.border },
  disabledBtn: { opacity: 0.4 },
  lapsContainer: { marginTop: 20, gap: 6 },
  lapsTitle: { fontSize: 13, fontWeight: "500", color: theme.textMuted, marginBottom: 4 },
  lapRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: theme.surfaceAlt, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10,
  },
  lapLabel: { fontSize: 13, color: theme.textMuted },
  lapTime: { fontFamily: "monospace", fontSize: 14, fontWeight: "600", color: theme.text },
  quickTimes: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 16 },
  quickBtn: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20,
    borderWidth: 1, borderColor: theme.border, backgroundColor: "transparent",
  },
  quickBtnText: { fontSize: 13, fontWeight: "500", color: theme.text },
});

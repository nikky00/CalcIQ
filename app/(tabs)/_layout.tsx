import { Tabs } from "expo-router";
import { Moon, Sun } from "lucide-react-native";
import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { resolveUtilityTheme } from "@/constants/theme";
import { useColorScheme, useThemePreference } from "@/hooks/use-color-scheme";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const { preference, setPreference } = useThemePreference();
  const theme = resolveUtilityTheme(colorScheme);

  const isDark = colorScheme === "dark";
  const toggleTheme = () => {
    setPreference(isDark ? "light" : "dark");
  };

  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.textMuted,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "600",
            marginTop: 2,
          },
          tabBarStyle: {
            position: "absolute",
            left: 14,
            right: 14,
            bottom: 42,
            height: Platform.OS === "ios" ? 78 : 68,
            paddingTop: 8,
            paddingBottom: Platform.OS === "ios" ? 20 : 10,
            borderRadius: 22,
            borderTopWidth: 0,
            elevation: 0,
            backgroundColor: theme.surface,
            shadowColor: theme.shadow,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: colorScheme === "light" ? 0.08 : 0.18,
            shadowRadius: 20,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Converter",
            tabBarIcon: ({ color }) => (
              <IconSymbol
                size={24}
                name="arrow.left.arrow.right"
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="timer"
          options={{
            title: "Timer",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={24} name="timer" color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="calculator"
          options={{
            title: "Calculator",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={24} name="plus.slash.minus" color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="notes"
          options={{
            title: "Notes",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={24} name="note.text" color={color} />
            ),
          }}
        />
      </Tabs>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={toggleTheme}
        style={[
          styles.themeToggle,
          {
            top: insets.top + 10,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            shadowColor: theme.shadow,
          },
        ]}
      >
        {isDark ? (
          <Sun size={15} color={theme.text} />
        ) : (
          <Moon size={15} color={theme.text} />
        )}
        <Text style={[styles.themeToggleText, { color: theme.text }]}>
          {preference === "system" ? "System" : isDark ? "Dark" : "Light"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  themeToggle: {
    position: "absolute",
    right: 16,
    zIndex: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 2,
  },
  themeToggleText: {
    fontSize: 12,
    fontWeight: "700",
  },
});

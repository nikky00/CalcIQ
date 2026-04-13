import React, { type ReactNode } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";

import { useColorScheme } from "@/hooks/use-color-scheme";

const APP_BG_IMAGE = require("../assets/images/splash-icon.png");

export function AppBackground({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();

  return (
    <ImageBackground
      source={APP_BG_IMAGE}
      resizeMode="cover"
      style={styles.image}
    >
      <View
        style={[
          styles.overlay,
          {
            backgroundColor:
              colorScheme === "dark"
                ? "rgba(5, 5, 5, 0.86)"
                : "rgba(255, 245, 235, 0.88)",
          },
        ]}
      >
        {children}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  image: {
    flex: 1,
  },
  overlay: {
    flex: 1,
  },
});

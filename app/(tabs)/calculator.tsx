import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  Delete,
  Divide,
  Equal,
  Minus,
  Percent,
  Plus,
  X,
  Calculator as CalculatorIcon,
} from "lucide-react-native";
import { AppBackground } from "@/components/app-background";
import { resolveUtilityTheme, type UtilityPalette } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type Operator = "+" | "-" | "*" | "/" | null;

export function Calculator() {
  const colorScheme = useColorScheme();
  const theme = resolveUtilityTheme(colorScheme);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  const clear = () => {
    setDisplay("0");
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const toggleSign = () => {
    setDisplay(String(-parseFloat(display)));
  };

  const inputPercent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const performOperation = (nextOperator: Operator) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(display);
    } else if (operator) {
      const currentValue = parseFloat(previousValue);
      let result: number;

      switch (operator) {
        case "+": result = currentValue + inputValue; break;
        case "-": result = currentValue - inputValue; break;
        case "*": result = currentValue * inputValue; break;
        case "/": result = inputValue !== 0 ? currentValue / inputValue : 0; break;
        default: result = inputValue;
      }

      const entry = `${currentValue} ${operator} ${inputValue} = ${result}`;
      setHistory((prev) => [entry, ...prev.slice(0, 4)]);
      setDisplay(String(result));
      setPreviousValue(String(result));
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
  };

  const calculate = () => {
    if (!operator || previousValue === null) return;

    const inputValue = parseFloat(display);
    const currentValue = parseFloat(previousValue);
    let result: number;

    switch (operator) {
      case "+": result = currentValue + inputValue; break;
      case "-": result = currentValue - inputValue; break;
      case "*": result = currentValue * inputValue; break;
      case "/": result = inputValue !== 0 ? currentValue / inputValue : 0; break;
      default: result = inputValue;
    }

    const entry = `${currentValue} ${operator} ${inputValue} = ${result}`;
    setHistory((prev) => [entry, ...prev.slice(0, 4)]);
    setDisplay(String(result));
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  const backspace = () => {
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  };

  const formatDisplay = (val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) return val;
    return num.toLocaleString(undefined, { maximumFractionDigits: 10 });
  };

  const CalcButton = ({
    onPress,
    label,
    variant = "default",
    icon,
    wide = false,
  }: {
    onPress: () => void;
    label?: string;
    variant?: "default" | "operator" | "special";
    icon?: React.ReactNode;
    wide?: boolean;
  }) => {
    const bgColor =
      variant === "operator"
        ? styles.operatorBtn
        : variant === "special"
        ? styles.specialBtn
        : styles.defaultBtn;

    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.button, bgColor, wide && styles.wideButton]}
        activeOpacity={0.7}
      >
        {icon ? icon : <Text style={[styles.buttonText, variant === "special" && styles.specialBtnText]}>{label}</Text>}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppBackground>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.backdropOrbA} />
            <View style={styles.backdropOrbB} />
            <View style={styles.headerIcon}>
              <CalculatorIcon size={20} stroke={theme.accent} />
            </View>
            <View>
              <Text style={styles.title}>Calculator</Text>
              <Text style={styles.subtitle}>Reliable daily arithmetic at a glance</Text>
            </View>
          </View>

        {/* Display */}
        <View style={styles.displayCard}>
          <Text style={styles.expressionText}>
            {previousValue && operator ? `${previousValue} ${operator}` : ""}
          </Text>
          <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
            {formatDisplay(display)}
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonGrid}>
          {/* Row 1 */}
          <View style={styles.row}>
            <CalcButton onPress={clear} label="AC" variant="special" />
            <CalcButton onPress={toggleSign} label="+/-" variant="special" />
            <CalcButton onPress={inputPercent} icon={<Percent size={18} stroke={theme.text} />} variant="special" />
            <CalcButton onPress={() => performOperation("/")} icon={<Divide size={18} stroke="#fff" />} variant="operator" />
          </View>
          {/* Row 2 */}
          <View style={styles.row}>
            {["7", "8", "9"].map((d) => (
              <CalcButton key={d} onPress={() => inputDigit(d)} label={d} />
            ))}
            <CalcButton onPress={() => performOperation("*")} icon={<X size={18} stroke="#fff" />} variant="operator" />
          </View>
          {/* Row 3 */}
          <View style={styles.row}>
            {["4", "5", "6"].map((d) => (
              <CalcButton key={d} onPress={() => inputDigit(d)} label={d} />
            ))}
            <CalcButton onPress={() => performOperation("-")} icon={<Minus size={18} stroke="#fff" />} variant="operator" />
          </View>
          {/* Row 4 */}
          <View style={styles.row}>
            {["1", "2", "3"].map((d) => (
              <CalcButton key={d} onPress={() => inputDigit(d)} label={d} />
            ))}
            <CalcButton onPress={() => performOperation("+")} icon={<Plus size={18} stroke="#fff" />} variant="operator" />
          </View>
          {/* Row 5 */}
          <View style={styles.row}>
            <CalcButton onPress={backspace} icon={<Delete size={18} stroke={theme.text} />} />
            <CalcButton onPress={() => inputDigit("0")} label="0" />
            <CalcButton onPress={inputDecimal} label="." />
            <CalcButton onPress={calculate} icon={<Equal size={18} stroke="#fff" />} variant="operator" />
          </View>
        </View>

        {/* History */}
          {history.length > 0 && (
            <View style={styles.historyCard}>
              <Text style={styles.historyTitle}>History</Text>
              {history.map((entry, i) => (
                <View key={i} style={styles.historyItem}>
                  <Text style={styles.historyText}>{entry}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </AppBackground>
    </SafeAreaView>
  );
}

// Provide a default export so Expo Router can render this screen.
export default Calculator;

const BTN_SIZE = 76;

const createStyles = (theme: UtilityPalette) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "transparent" },
  container: { padding: 18, paddingBottom: 36 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    overflow: "hidden",
  },
  backdropOrbA: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    right: -60,
    top: -60,
    backgroundColor: theme.orbA,
  },
  backdropOrbB: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    left: -20,
    bottom: -40,
    backgroundColor: theme.orbB,
  },
  headerIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: theme.accentSoft,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "700", color: theme.text },
  subtitle: { fontSize: 13, color: theme.textSubtle },
  displayCard: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
    minHeight: 100,
    justifyContent: "flex-end",
  },
  expressionText: { fontSize: 14, color: theme.textMuted, textAlign: "right", marginBottom: 4 },
  displayText: { fontSize: 48, fontWeight: "700", color: theme.text, textAlign: "right" },
  buttonGrid: { gap: 10 },
  row: { flexDirection: "row", gap: 10, justifyContent: "center" },
  button: {
    width: BTN_SIZE, height: BTN_SIZE, borderRadius: BTN_SIZE / 2,
    alignItems: "center", justifyContent: "center",
  },
  wideButton: { width: BTN_SIZE * 2 + 10 },
  defaultBtn: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
  operatorBtn: { backgroundColor: theme.accent },
  specialBtn: { backgroundColor: theme.surfaceAlt },
  buttonText: { fontSize: 20, fontWeight: "600", color: theme.text },
  specialBtnText: { color: theme.text },
  historyCard: {
    marginTop: 20, backgroundColor: theme.surface,
    borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.border,
  },
  historyTitle: { fontSize: 16, fontWeight: "600", color: theme.text, marginBottom: 10 },
  historyItem: {
    backgroundColor: theme.surfaceAlt, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8, marginBottom: 6,
  },
  historyText: { fontFamily: "monospace", fontSize: 13, color: theme.textMuted },
});

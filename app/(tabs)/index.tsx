import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  ArrowRightLeft,
  Ruler,
  Thermometer,
  Weight,
  DollarSign,
} from "lucide-react-native";
import { AppBackground } from "@/components/app-background";
import { resolveUtilityTheme, type UtilityPalette } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

// ─── Unit Definitions ────────────────────────────────────────────────────────

const lengthUnits = [
  { value: "m", label: "Meters", factor: 1 },
  { value: "km", label: "Kilometers", factor: 1000 },
  { value: "cm", label: "Centimeters", factor: 0.01 },
  { value: "mm", label: "Millimeters", factor: 0.001 },
  { value: "mi", label: "Miles", factor: 1609.344 },
  { value: "yd", label: "Yards", factor: 0.9144 },
  { value: "ft", label: "Feet", factor: 0.3048 },
  { value: "in", label: "Inches", factor: 0.0254 },
];

const weightUnits = [
  { value: "kg", label: "Kilograms", factor: 1 },
  { value: "g", label: "Grams", factor: 0.001 },
  { value: "mg", label: "Milligrams", factor: 0.000001 },
  { value: "lb", label: "Pounds", factor: 0.453592 },
  { value: "oz", label: "Ounces", factor: 0.0283495 },
  { value: "t", label: "Metric Tons", factor: 1000 },
];

const temperatureUnits = [
  { value: "c", label: "Celsius" },
  { value: "f", label: "Fahrenheit" },
  { value: "k", label: "Kelvin" },
];

const currencies = [
  { value: "USD", label: "US Dollar", rate: 1 },
  { value: "EUR", label: "Euro", rate: 0.92 },
  { value: "GBP", label: "British Pound", rate: 0.79 },
  { value: "JPY", label: "Japanese Yen", rate: 149.5 },
  { value: "NGN", label: "Nigerian Naira", rate: 1550 },
  { value: "CAD", label: "Canadian Dollar", rate: 1.36 },
  { value: "AUD", label: "Australian Dollar", rate: 1.53 },
  { value: "INR", label: "Indian Rupee", rate: 83.12 },
];

// ─── Conversion Functions ─────────────────────────────────────────────────────

function convertLength(value: number, from: string, to: string): number {
  const f = lengthUnits.find((u) => u.value === from);
  const t = lengthUnits.find((u) => u.value === to);
  if (!f || !t) return 0;
  return (value * f.factor) / t.factor;
}

function convertWeight(value: number, from: string, to: string): number {
  const f = weightUnits.find((u) => u.value === from);
  const t = weightUnits.find((u) => u.value === to);
  if (!f || !t) return 0;
  return (value * f.factor) / t.factor;
}

function convertTemperature(value: number, from: string, to: string): number {
  let celsius =
    from === "f" ? (value - 32) * (5 / 9) : from === "k" ? value - 273.15 : value;
  if (to === "f") return celsius * (9 / 5) + 32;
  if (to === "k") return celsius + 273.15;
  return celsius;
}

function convertCurrency(value: number, from: string, to: string): number {
  const f = currencies.find((c) => c.value === from);
  const t = currencies.find((c) => c.value === to);
  if (!f || !t) return 0;
  return (value / f.rate) * t.rate;
}

// ─── Unit Picker ──────────────────────────────────────────────────────────────

interface Unit { value: string; label: string; }

interface UnitPickerProps {
  units: Unit[];
  selected: string;
  onSelect: (val: string) => void;
  theme: UtilityPalette;
}

function UnitPicker({ units, selected, onSelect, theme }: UnitPickerProps) {
  const [open, setOpen] = useState(false);
  const pickerStyles = useMemo(() => createPickerStyles(theme), [theme]);
  const current = units.find((u) => u.value === selected);

  return (
    <View style={pickerStyles.wrapper}>
      <TouchableOpacity
        style={pickerStyles.trigger}
        onPress={() => setOpen(!open)}
        activeOpacity={0.8}
      >
        <Text style={pickerStyles.triggerText} numberOfLines={1}>
          {current?.label ?? selected}
        </Text>
        <Text style={pickerStyles.chevron}>{open ? "▲" : "▼"}</Text>
      </TouchableOpacity>
      {open && (
        <View style={pickerStyles.dropdown}>
          <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled>
            {units.map((u) => (
              <TouchableOpacity
                key={u.value}
                style={[pickerStyles.option, u.value === selected && pickerStyles.selectedOption]}
                onPress={() => { onSelect(u.value); setOpen(false); }}
                activeOpacity={0.7}
              >
                <Text style={[pickerStyles.optionText, u.value === selected && pickerStyles.selectedOptionText]}>
                  {u.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ─── Converter Card ───────────────────────────────────────────────────────────

interface ConverterCardProps {
  units: Unit[];
  convert: (value: number, from: string, to: string) => number;
  icon: React.ReactNode;
  title: string;
  defaultFrom: string;
  defaultTo: string;
  theme: UtilityPalette;
  styles: ReturnType<typeof createStyles>;
}

function ConverterCard({ units, convert, icon, title, defaultFrom, defaultTo, theme, styles }: ConverterCardProps) {
  const [fromValue, setFromValue] = useState("");
  const [fromUnit, setFromUnit] = useState(defaultFrom);
  const [toUnit, setToUnit] = useState(defaultTo);

  const result = fromValue ? convert(parseFloat(fromValue) || 0, fromUnit, toUnit) : null;

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardIcon}>{icon}</View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>

      {/* From */}
      <Text style={styles.label}>From</Text>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1, marginRight: 8 }]}
          placeholder="Enter value"
          placeholderTextColor={theme.textMuted}
          keyboardType="numeric"
          value={fromValue}
          onChangeText={setFromValue}
        />
        <UnitPicker units={units} selected={fromUnit} onSelect={setFromUnit} theme={theme} />
      </View>

      {/* Swap */}
      <View style={styles.swapRow}>
        <TouchableOpacity style={styles.swapBtn} onPress={swapUnits} activeOpacity={0.7}>
          <ArrowRightLeft size={16} color={theme.accent} />
        </TouchableOpacity>
      </View>

      {/* To */}
      <Text style={styles.label}>To</Text>
      <View style={styles.row}>
        <View style={[styles.resultBox, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.resultText} numberOfLines={1} adjustsFontSizeToFit>
            {result !== null
              ? result.toLocaleString(undefined, { maximumFractionDigits: 6 })
              : "—"}
          </Text>
        </View>
        <UnitPicker units={units} selected={toUnit} onSelect={setToUnit} theme={theme} />
      </View>
    </View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

type TabKey = "length" | "weight" | "temperature" | "currency";

export function UnitConverter() {
  const colorScheme = useColorScheme();
  const theme = resolveUtilityTheme(colorScheme);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeTab, setActiveTab] = useState<TabKey>("length");
  const tabs: { key: TabKey; label: string; icon: (active: boolean) => React.ReactNode }[] = [
    { key: "length", label: "Length", icon: (active) => <Ruler size={16} color={active ? theme.accent : theme.textMuted} /> },
    { key: "weight", label: "Weight", icon: (active) => <Weight size={16} color={active ? theme.accent : theme.textMuted} /> },
    { key: "temperature", label: "Temp", icon: (active) => <Thermometer size={16} color={active ? theme.accent : theme.textMuted} /> },
    { key: "currency", label: "Currency", icon: (active) => <DollarSign size={16} color={active ? theme.accent : theme.textMuted} /> },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppBackground>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.backdropOrbA} />
            <View style={styles.backdropOrbB} />
            <Text style={styles.title}>Utility Converter</Text>
            <Text style={styles.subtitle}>Fast, accurate conversions for daily work</Text>
          </View>

        {/* Tab Bar */}
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, isActive && styles.activeTab]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                {tab.icon(isActive)}
                <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Converters */}
        {activeTab === "length" && (
          <ConverterCard
            units={lengthUnits} convert={convertLength}
            icon={<Ruler size={20} color={theme.accent} />}
            title="Length Converter" defaultFrom="m" defaultTo="ft"
            theme={theme}
            styles={styles}
          />
        )}
        {activeTab === "weight" && (
          <ConverterCard
            units={weightUnits} convert={convertWeight}
            icon={<Weight size={20} color={theme.accent} />}
            title="Weight Converter" defaultFrom="kg" defaultTo="lb"
            theme={theme}
            styles={styles}
          />
        )}
        {activeTab === "temperature" && (
          <ConverterCard
            units={temperatureUnits} convert={convertTemperature}
            icon={<Thermometer size={20} color={theme.accent} />}
            title="Temperature Converter" defaultFrom="c" defaultTo="f"
            theme={theme}
            styles={styles}
          />
        )}
          {activeTab === "currency" && (
            <ConverterCard
              units={currencies} convert={convertCurrency}
              icon={<DollarSign size={20} color={theme.accent} />}
              title="Currency Converter" defaultFrom="USD" defaultTo="NGN"
              theme={theme}
              styles={styles}
            />
          )}
        </ScrollView>
      </AppBackground>
    </SafeAreaView>
  );
}

// Expo Router requires a default export for each route file.
export default UnitConverter;

const createPickerStyles = (theme: UtilityPalette) =>
  StyleSheet.create({
    wrapper: { position: "relative", zIndex: 10, flex: 1 },
    trigger: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      backgroundColor: theme.surfaceAlt, borderRadius: 10,
      borderWidth: 1, borderColor: theme.border,
      paddingHorizontal: 10, paddingVertical: 10,
    },
    triggerText: { fontSize: 13, color: theme.text, flex: 1 },
    chevron: { fontSize: 10, color: theme.textMuted, marginLeft: 4 },
    dropdown: {
      position: "absolute", top: 46, left: 0, right: 0,
      backgroundColor: theme.surface, borderRadius: 10,
      borderWidth: 1, borderColor: theme.border,
      zIndex: 99, elevation: 10,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
    },
    option: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.surfaceAlt },
    selectedOption: { backgroundColor: theme.accentSoft },
    optionText: { fontSize: 13, color: theme.textMuted },
    selectedOptionText: { color: theme.accent, fontWeight: "600" },
  });

const createStyles = (theme: UtilityPalette) => StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "transparent" },
  container: { padding: 18, paddingBottom: 36 },
  header: {
    marginBottom: 22,
    position: "relative",
    overflow: "hidden",
    borderRadius: 18,
    padding: 16,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  backdropOrbA: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: theme.orbA,
    right: -70,
    top: -70,
  },
  backdropOrbB: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.orbB,
    left: -40,
    bottom: -45,
  },
  title: { fontSize: 24, fontWeight: "700", color: theme.text },
  subtitle: { fontSize: 13, color: theme.textSubtle, marginTop: 4 },
  tabBar: {
    flexDirection: "row",
    backgroundColor: theme.surface,
    borderRadius: 14, padding: 5,
    marginBottom: 16,
    borderWidth: 1, borderColor: theme.border,
  },
  tab: {
    flex: 1, flexDirection: "column", alignItems: "center",
    justifyContent: "center", gap: 4,
    paddingVertical: 8, borderRadius: 10,
  },
  activeTab: { backgroundColor: theme.accentSoft },
  tabText: { fontSize: 11, fontWeight: "600", color: theme.textMuted },
  activeTabText: { color: theme.accent },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 18, padding: 20,
    borderWidth: 1, borderColor: theme.border,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 20 },
  cardIcon: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: theme.accentSoft,
    alignItems: "center", justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: theme.text },
  label: { fontSize: 12, color: theme.textMuted, marginBottom: 6, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "flex-start", zIndex: 10 },
  input: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 10, borderWidth: 1, borderColor: theme.border,
    paddingHorizontal: 12, paddingVertical: 10,
    color: theme.text, fontSize: 15,
  },
  resultBox: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 10, borderWidth: 1, borderColor: theme.border,
    paddingHorizontal: 12, paddingVertical: 10,
    justifyContent: "center", minHeight: 44,
  },
  resultText: { fontSize: 18, fontWeight: "700", color: theme.accent },
  swapRow: { alignItems: "center", marginVertical: 12 },
  swapBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: theme.accentSoft,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: theme.accent,
  },
});

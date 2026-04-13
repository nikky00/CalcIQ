import { createContext, createElement, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme as useRNColorScheme, type ColorSchemeName } from 'react-native';

type ThemePreference = 'system' | 'light' | 'dark';

interface ThemePreferenceContextValue {
	preference: ThemePreference;
	setPreference: (next: ThemePreference) => void;
}

const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
	const [preference, setPreference] = useState<ThemePreference>('system');

	const value = useMemo(
		() => ({ preference, setPreference }),
		[preference]
	);

	return createElement(ThemePreferenceContext.Provider, { value }, children);
}

export function useThemePreference() {
	const context = useContext(ThemePreferenceContext);

	if (!context) {
		throw new Error('useThemePreference must be used within ThemePreferenceProvider');
	}

	return context;
}

export function useColorScheme(): NonNullable<ColorSchemeName> {
	const systemScheme = useRNColorScheme() ?? 'light';
	const context = useContext(ThemePreferenceContext);

	if (!context || context.preference === 'system') {
		return systemScheme;
	}

	return context.preference;
}

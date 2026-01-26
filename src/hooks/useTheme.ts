import { useColorScheme } from 'react-native';

export const useTheme = () => {
    const colorScheme = useColorScheme();
    const includesDarkMode = colorScheme === 'dark';

    return {
        isDark: includesDarkMode,
        colors: {
            background: includesDarkMode ? '#000000' : '#ffffff',
            text: includesDarkMode ? '#ffffff' : '#000000',
            primary: '#3b82f6', // blue-500
        },
    };
};

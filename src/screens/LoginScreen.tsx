import React from 'react';
import { View, Text, Button, SafeAreaView } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../hooks/useTheme';

export const LoginScreen = () => {
    const login = useAuthStore((state) => state.login);
    const { colors } = useTheme();

    const handleLogin = () => {
        // Simulate API call
        login('fake-token-123', { id: 1, name: 'User' });
    };

    return (
        <SafeAreaView className="flex-1 justify-center items-center" style={{ backgroundColor: colors.background }}>
            <Text className="text-xl mb-4" style={{ color: colors.text }}>Welcome to Antigravity App</Text>
            <Button title="Login" onPress={handleLogin} />
        </SafeAreaView>
    );
};

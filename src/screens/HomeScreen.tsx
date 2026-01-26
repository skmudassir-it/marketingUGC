import React from 'react';
import { View, Text, SafeAreaView } from 'react-native';
import { AntigravityWrapper } from '../components/AntigravityWrapper';
import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from 'react-native';

export const HomeScreen = () => {
    const { colors } = useTheme();
    const logout = useAuthStore((state) => state.logout);

    return (
        <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
            <View className="flex-1 items-center justify-center p-4">
                <Text className="text-2xl font-bold mb-8" style={{ color: colors.text }}>
                    Antigravity Demo
                </Text>

                <AntigravityWrapper style={{ padding: 20 }}>
                    <View className="w-32 h-32 bg-blue-500 rounded-2xl items-center justify-center shadow-lg">
                        <Text className="text-white font-bold">Drag Me</Text>
                    </View>
                </AntigravityWrapper>

                <View className="mt-20">
                    <Button title="Logout" onPress={logout} />
                </View>
            </View>
        </SafeAreaView>
    );
};

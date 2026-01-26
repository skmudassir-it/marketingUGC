import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withSequence,
    withTiming,
    withDelay,
    Easing
} from 'react-native-reanimated';
import { useTheme } from '../hooks/useTheme';

export const SplashScreen = () => {
    const { colors } = useTheme();

    const scale = useSharedValue(0.5);
    const opacity = useSharedValue(1);
    const textOpacity = useSharedValue(1);
    const textTranslateY = useSharedValue(0);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 10, stiffness: 100 });
    }, []);

    const logoStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    const textStyle = useAnimatedStyle(() => ({
        opacity: textOpacity.value,
        transform: [{ translateY: textTranslateY.value }],
    }));

    return (
        <View className="flex-1 justify-center items-center" style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
            <Animated.View style={[logoStyle, { marginBottom: 20 }]}>
                <View
                    className="w-32 h-32 bg-blue-500 rounded-full items-center justify-center shadow-2xl elevation-10"
                    style={{ width: 128, height: 128, backgroundColor: '#3b82f6', borderRadius: 999 }}
                >
                    <View className="w-24 h-24 bg-blue-400 rounded-full items-center justify-center border-4 border-white dark:border-gray-800"
                        style={{ width: 96, height: 96, backgroundColor: '#60a5fa', borderRadius: 999 }}
                    />
                </View>
            </Animated.View>

            <Animated.View style={textStyle}>
                <Text className="text-3xl font-bold tracking-widest text-center" style={{ color: colors.text, fontSize: 30, fontWeight: 'bold' }}>
                    ANTIGRAVITY
                </Text>
                <Text className="text-sm font-light tracking-widest mt-2 text-gray-500 text-center">
                    EXPERIENCE WEIGHTLESSNESS
                </Text>
            </Animated.View>
        </View>
    );
};

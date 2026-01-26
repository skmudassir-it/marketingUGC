import React, { useEffect } from 'react';
import { ViewStyle } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withSequence,
    withTiming,
    Easing,
    withDecay,
} from 'react-native-reanimated';

interface AntigravityWrapperProps {
    children: React.ReactNode;
    style?: ViewStyle;
    enableFloating?: boolean;
}

export const AntigravityWrapper: React.FC<AntigravityWrapperProps> = ({ children, style, enableFloating = true }) => {
    const offsetX = useSharedValue(0);
    const offsetY = useSharedValue(0);
    const contextX = useSharedValue(0);
    const contextY = useSharedValue(0);
    const floatY = useSharedValue(0);

    // Floating animation loop
    useEffect(() => {
        if (enableFloating) {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-10, { duration: 2000, easing: Easing.inOut(Easing.quad) }),
                    withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.quad) })
                ),
                -1,
                true
            );
        }
    }, [enableFloating]);

    const pan = Gesture.Pan()
        .onStart(() => {
            contextX.value = offsetX.value;
            contextY.value = offsetY.value;
            // Pause floating or combine? For now, we just add the offset.
        })
        .onUpdate((event) => {
            offsetX.value = contextX.value + event.translationX;
            offsetY.value = contextY.value + event.translationY;
        })
        .onEnd((event) => {
            // "Antigravity" - maybe we want it to drift a bit with momentum (decay) 
            // or spring to a stop. Let's use withDecay for that weightless drift feeling.
            // But user asked for "spring". 
            // "Physics-based spring animations (withSpring) to create a weightless... effect"
            // A spring with low stiffness and damping behaves like zero gravity drifting to a point if 0 force.
            // Let's just create a nice springy interaction. If we just leave it where it is:

            offsetX.value = withSpring(offsetX.value + event.velocityX * 0.1, {
                mass: 0.5,
                damping: 10,
                stiffness: 50,
            });
            offsetY.value = withSpring(offsetY.value + event.velocityY * 0.1, {
                mass: 0.5,
                damping: 10,
                stiffness: 50,
            });
        });

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { translateX: offsetX.value },
                { translateY: offsetY.value + floatY.value },
            ],
        };
    });

    return (
        <GestureDetector gesture={pan}>
            <Animated.View style={[style, animatedStyle]}>
                {children}
            </Animated.View>
        </GestureDetector>
    );
};

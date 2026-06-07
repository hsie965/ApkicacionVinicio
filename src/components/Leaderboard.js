import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from "react-native-reanimated";

export default function Leaderboard({ score }) {
  const progressX = useSharedValue(0);
  const progressO = useSharedValue(0);

  useEffect(() => {
    progressX.value = withSpring(score.X / 3);
    progressO.value = withSpring(score.O / 3);
  }, [score]);

  const styleX = useAnimatedStyle(() => ({
    width: `${progressX.value * 100}%`,
  }));

  const styleO = useAnimatedStyle(() => ({
    width: `${progressO.value * 100}%`,
  }));

  return (
    <View style={{ width: 250, marginVertical: 20 }}>
      <Text>X</Text>
      <View style={{ height: 10, backgroundColor: "#ccc" }}>
        <Animated.View style={[{ height: 10, backgroundColor: "blue" }, styleX]} />
      </View>

      <Text>O</Text>
      <View style={{ height: 10, backgroundColor: "#ccc" }}>
        <Animated.View style={[{ height: 10, backgroundColor: "red" }, styleO]} />
      </View>
    </View>
  );
}
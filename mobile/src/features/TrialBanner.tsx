import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ChevronRight, Sparkles } from "lucide-react-native";

import { usePurchases } from "@/store/purchases";
import { Row, Text, Touchable, alpha, colors, radius, space } from "@/ui";

/**
 * A quiet reminder of the Pro trial on the Today screen. Renders nothing for
 * paying users, and nothing once the trial is over — the paywall handles that.
 */
export function TrialBanner() {
  const { isPaidPro, trial } = usePurchases();
  const router = useRouter();

  if (isPaidPro || !trial.active) return null;

  const days = `${trial.daysLeft} ${trial.daysLeft === 1 ? "day" : "days"}`;
  const lastDays = trial.daysLeft <= 2;

  return (
    <Touchable
      haptic="none"
      onPress={() => router.push("/paywall")}
      accessibilityRole="button"
      accessibilityLabel={`Pro trial, ${days} left. Opens subscription options.`}
      style={[
        styles.banner,
        {
          borderColor: alpha(lastDays ? colors.amber : colors.emerald, 0.35),
          backgroundColor: alpha(lastDays ? colors.amber : colors.emerald, 0.08),
        },
      ]}
    >
      <Row gap={space.md} align="center">
        <Sparkles size={16} color={lastDays ? colors.amber : colors.emerald} strokeWidth={2.2} />
        <View style={styles.copy}>
          <Text variant="caption" weight="semibold" tone={lastDays ? "amber" : "emerald"}>
            Pro trial · {days} left
          </Text>
          <Text variant="micro" tone="muted">
            Everything is unlocked. No card needed.
          </Text>
        </View>
        <ChevronRight size={16} color={colors.mutedForeground} strokeWidth={2} />
      </Row>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderWidth: 1,
    borderRadius: radius["2xl"],
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  copy: { flex: 1, gap: 2 },
});

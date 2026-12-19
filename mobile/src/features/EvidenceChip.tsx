import { StyleSheet, View } from "react-native";

import { evidenceLabel, type Evidence } from "@/content/lexicon";
import { Text, colors } from "@/ui";

const evidenceTint: Record<Evidence, { ink: string; ground: string }> = {
  established: { ink: colors.emerald, ground: "#E3F3EC" },
  moderate: { ink: colors.cyan, ground: "#E1EDF6" },
  limited: { ink: colors.amber, ground: "#FFF1D6" },
};

export function EvidenceChip({ level }: { level: Evidence }) {
  const tint = evidenceTint[level];
  return (
    <View style={[styles.chip, { backgroundColor: tint.ground }]}>
      <Text variant="micro" weight="semibold" style={{ color: tint.ink }}>
        {evidenceLabel[level]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
});

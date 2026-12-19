import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { guide as findGuide } from "@/content/guides";
import { lexiconEntry } from "@/content/lexicon";
import { SourceList } from "@/features/SourceList";
import { PageHeader, Screen, Stack, Text, Touchable, colors, radius, space } from "@/ui";

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const g = findGuide(id);

  if (!g) {
    return (
      <>
        <PageHeader title="Not found" backLabel="Library" onBack={() => router.back()} />
        <Screen>
          <Text variant="body" tone="muted">
            This guide isn't available.
          </Text>
        </Screen>
      </>
    );
  }

  return (
    <>
      <PageHeader title={g.title} subtitle={`${g.minutes} min read`} backLabel="Library" onBack={() => router.back()} />
      <Screen>
        <Stack gap={space.xl}>
          <Text variant="bodyLg" tone="muted">
            {g.summary}
          </Text>
          {g.sections.map((s) => (
            <View key={s.heading} style={styles.section}>
              <Text variant="headline" weight="bold" accessibilityRole="header">
                {s.heading}
              </Text>
              <Text variant="bodyLg" style={styles.body}>
                {s.body}
              </Text>
              {s.related?.length ? (
                <View style={styles.related}>
                  {s.related.map((rid) => {
                    const e = lexiconEntry(rid);
                    if (!e) return null;
                    return (
                      <Touchable
                        key={rid}
                        onPress={() => router.push({ pathname: "/lexicon/[id]", params: { id: rid } })}
                        haptic="none"
                        accessibilityRole="link"
                        accessibilityLabel={`Open ${e.name} in the lexicon`}
                        style={styles.pill}
                      >
                        <Text variant="caption" weight="semibold">
                          {e.name}
                        </Text>
                      </Touchable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          ))}
          <SourceList sources={g.sources} />
        </Stack>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.sm },
  body: { lineHeight: 25 },
  related: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, marginTop: space.xs },
  pill: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: space.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
});

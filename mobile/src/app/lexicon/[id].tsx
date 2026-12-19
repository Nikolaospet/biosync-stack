import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { lexiconEntry } from "@/content/lexicon";
import { guides } from "@/content/guides";
import { EvidenceChip } from "@/features/EvidenceChip";
import { SourceList } from "@/features/SourceList";
import { useStack } from "@/store/stack-store";
import { ListGroup, ListRow, PageHeader, Screen, Stack, Text, codeColor, colors, radius, space } from "@/ui";

function Bullets({ title, lines }: { title: string; lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <ListGroup title={title}>
      {lines.map((line, i) => (
        <View key={line} style={[styles.bullet, i > 0 ? styles.hairline : null]}>
          <Text variant="bodyLg">{line}</Text>
        </View>
      ))}
    </ListGroup>
  );
}

export default function LexiconEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { items } = useStack();
  const entry = lexiconEntry(id);

  if (!entry) {
    return (
      <>
        <PageHeader title="Not found" backLabel="Library" onBack={() => router.back()} />
        <Screen>
          <Text variant="body" tone="muted">
            This entry isn't in the lexicon.
          </Text>
        </Screen>
      </>
    );
  }

  const mine = items.filter((i) => entry.match.test(i.name));
  const relatedGuides = guides.filter((g) => g.sections.some((s) => s.related?.includes(entry.id)));

  return (
    <>
      <PageHeader title={entry.name} subtitle={entry.kind} backLabel="Library" onBack={() => router.back()} />
      <Screen>
        <Stack gap={space.xl}>
          <View style={styles.intro}>
            <Text variant="bodyLg">{entry.summary}</Text>
            <View style={styles.evidence}>
              <EvidenceChip level={entry.evidence} />
              <Text variant="caption" tone="muted" style={styles.flex}>
                {entry.evidenceNote}
              </Text>
            </View>
          </View>

          <ListGroup title="Amounts for adults">
            {entry.amounts.map((a, i) => (
              <View key={a.label} style={[styles.amount, i > 0 ? styles.hairline : null]}>
                <Text variant="caption" tone="muted">
                  {a.label}
                </Text>
                <Text variant="bodyLg" weight="semibold" tabular>
                  {a.value}
                </Text>
              </View>
            ))}
          </ListGroup>

          <Bullets title="How to take it" lines={entry.howToTake} />
          <Bullets title="Watch out for" lines={entry.watchOut} />

          {mine.length > 0 ? (
            <ListGroup title="In your cabinet">
              {mine.map((item, i) => (
                <View key={item.id} style={[styles.mine, i > 0 ? styles.hairline : null]}>
                  <View style={[styles.code, { backgroundColor: codeColor(item.id) }]} />
                  <Text variant="bodyLg" style={styles.flex} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {item.dailyDose} a day
                  </Text>
                </View>
              ))}
            </ListGroup>
          ) : null}

          {relatedGuides.length > 0 ? (
            <ListGroup title="Related guides">
              {relatedGuides.map((g, i) => (
                <ListRow
                  key={g.id}
                  first={i === 0}
                  label={g.title}
                  detail={`${g.minutes} min read`}
                  onPress={() => router.push({ pathname: "/guide/[id]", params: { id: g.id } })}
                />
              ))}
            </ListGroup>
          ) : null}

          <SourceList sources={entry.sources} />
        </Stack>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { gap: space.md },
  evidence: { flexDirection: "row", alignItems: "center", gap: space.sm },
  hairline: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  bullet: { paddingHorizontal: space.lg, paddingVertical: space.md },
  amount: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: 2 },
  mine: { flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  code: { width: 20, height: 9, borderRadius: radius.full },
});

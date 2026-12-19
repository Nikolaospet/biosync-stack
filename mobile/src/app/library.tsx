import { useMemo, useState } from "react";
import { useRouter } from "expo-router";

import { guides } from "@/content/guides";
import { lexicon } from "@/content/lexicon";
import { EvidenceChip } from "@/features/EvidenceChip";
import { useStack } from "@/store/stack-store";
import { Field, ListGroup, ListRow, PageHeader, Screen, Segmented, Stack, Text, space } from "@/ui";

type Tab = "guides" | "lexicon";

export default function LibraryScreen() {
  const router = useRouter();
  const { items } = useStack();
  const [tab, setTab] = useState<Tab>("guides");
  const [query, setQuery] = useState("");

  const inCabinet = useMemo(
    () => new Set(lexicon.filter((e) => items.some((i) => e.match.test(i.name))).map((e) => e.id)),
    [items],
  );

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...lexicon]
      .filter((e) => !q || e.name.toLowerCase().includes(q) || e.summary.toLowerCase().includes(q))
      .sort((a, b) => Number(inCabinet.has(b.id)) - Number(inCabinet.has(a.id)) || a.name.localeCompare(b.name));
  }, [query, inCabinet]);

  return (
    <>
      <PageHeader
        title="Library"
        subtitle="Supplement facts and guides, each with its sources."
        backLabel="Back"
        onBack={() => router.back()}
      />
      <Screen>
        <Stack gap={space.xl}>
          <Segmented<Tab>
            label="Library section"
            value={tab}
            onChange={setTab}
            options={[
              { value: "guides", label: "Guides" },
              { value: "lexicon", label: "Lexicon" },
            ]}
          />

          {tab === "guides" ? (
            <ListGroup>
              {guides.map((g, i) => (
                <ListRow
                  key={g.id}
                  first={i === 0}
                  label={g.title}
                  detail={`${g.summary} · ${g.minutes} min read`}
                  onPress={() => router.push({ pathname: "/guide/[id]", params: { id: g.id } })}
                />
              ))}
            </ListGroup>
          ) : (
            <>
              <Field
                value={query}
                onChangeText={setQuery}
                placeholder={`Search ${lexicon.length} supplements`}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Search the lexicon"
              />
              {entries.length === 0 ? (
                <Text variant="body" tone="muted" center>
                  Nothing matches "{query}". The lexicon covers {lexicon.length} common supplements.
                </Text>
              ) : (
                <ListGroup {...(inCabinet.size > 0 ? { footer: "Supplements in your cabinet are listed first." } : {})}>
                  {entries.map((e, i) => (
                    <ListRow
                      key={e.id}
                      first={i === 0}
                      label={e.name}
                      detail={inCabinet.has(e.id) ? `${e.kind} · in your cabinet` : e.kind}
                      right={<EvidenceChip level={e.evidence} />}
                      onPress={() => router.push({ pathname: "/lexicon/[id]", params: { id: e.id } })}
                    />
                  ))}
                </ListGroup>
              )}
            </>
          )}
        </Stack>
      </Screen>
    </>
  );
}

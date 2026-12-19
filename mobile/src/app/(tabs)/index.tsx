import { useCallback, useMemo, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { Bell, Check, ChevronDown, Plus } from "lucide-react-native";

import { AddSupplementSheet } from "@/features/AddSupplementSheet";
import { SunPath } from "@/features/SunPath";
import { TrialBanner } from "@/features/TrialBanner";
import { buildBlockStatuses, formatTime, minutesOfDay, nextBlock, type BlockStatus } from "@/domain/schedule";
import { daysOfSupply, type SupplementItem, type TimeOfDay } from "@/domain/supplements";
import { useStack, useStackStats } from "@/store/stack-store";
import {
  Button,
  EmptyState,
  MIN_TOUCH,
  PageHeader,
  Screen,
  Stack,
  Text,
  Touchable,
  alpha,
  codeColor,
  colors,
  radius,
  sky,
  space,
  useToast,
} from "@/ui";

/** The block the clock is in right now (before the first block counts as morning). */
function clockBlock(blocks: BlockStatus[]): TimeOfDay {
  const now = minutesOfDay();
  let current: TimeOfDay = "morning";
  for (const b of blocks) if (now >= b.minutes) current = b.key;
  return current;
}

export default function TodayScreen() {
  const { items, reminders, toggleTaken, logBlock } = useStack();
  const stats = useStackStats();
  const toast = useToast();
  const router = useRouter();

  const blocks = useMemo(() => buildBlockStatuses(items, reminders), [items, reminders]);
  const upNext = useMemo(() => nextBlock(blocks), [blocks]);
  const focusKey: TimeOfDay = upNext?.key ?? clockBlock(blocks);
  const focus = blocks.find((b) => b.key === focusKey);
  const others = blocks.filter((b) => b.key !== focusKey && b.total > 0);
  const palette = sky[focusKey];

  // The evening sky needs light status-bar text; every other screen is light.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(focusKey === "evening" ? "light" : "dark");
      return () => setStatusBarStyle("dark");
    }, [focusKey]),
  );

  const [addOpen, setAddOpen] = useState(false);
  const [open, setOpen] = useState<Set<TimeOfDay>>(new Set());
  const toggleOpen = (key: TimeOfDay) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const handleLogAll = (block: BlockStatus) => {
    const count = logBlock(block.items.map((i) => i.id));
    if (count > 0) toast.success(`Logged ${count} dose${count > 1 ? "s" : ""}`);
  };

  const date = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const status =
    stats.total === 0
      ? "Nothing scheduled yet"
      : `${stats.taken} of ${stats.total} doses today` + (stats.streak > 0 ? ` · ${stats.streak}-day streak` : "");

  const headerButton = { backgroundColor: focusKey === "evening" ? alpha("#FFFFFF", 0.14) : alpha("#FFFFFF", 0.6) };

  return (
    <>
      <PageHeader
        title="Today"
        subtitle={date}
        ground={palette.ground}
        ink={palette.ink}
        soft={palette.soft}
        right={
          <>
            <Touchable
              onPress={() => router.push("/reminders")}
              accessibilityRole="button"
              accessibilityLabel="Reminders"
              style={[styles.roundButton, headerButton]}
            >
              <Bell size={20} color={palette.ink} strokeWidth={2} />
            </Touchable>
            <Touchable
              onPress={() => setAddOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Add supplement"
              style={[styles.roundButton, { backgroundColor: palette.ink }]}
            >
              <Plus size={20} color={palette.ground} strokeWidth={2.4} />
            </Touchable>
          </>
        }
      >
        {items.length > 0 ? <SunPath blocks={blocks} current={focusKey} /> : null}
        <Text variant="body" weight="semibold" style={{ color: palette.ink }}>
          {status}
        </Text>
      </PageHeader>

      <Screen contentStyle={styles.content}>
        <Stack gap={space.lg}>
          <TrialBanner />
          {items.length === 0 ? (
            <EmptyState
              icon={Plus}
              title="Your cabinet is empty"
              description="Add your first supplement to see it in today's schedule."
              actionLabel="Add supplement"
              onAction={() => setAddOpen(true)}
            />
          ) : (
            <>
              {focus ? (
                <View style={styles.group}>
                  <View style={styles.blockHeader}>
                    <View style={styles.blockTitle}>
                      <Text variant="headline" weight="bold" accessibilityRole="header">
                        {focus.label}
                      </Text>
                      {upNext ? (
                        <View style={styles.nowChip}>
                          <Text variant="caption" weight="bold" tone="onAccent">
                            Now
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text variant="body" weight="semibold" tone="muted" tabular>
                      {formatTime(focus.time)}
                    </Text>
                  </View>
                  {focus.items.length === 0 ? (
                    <Text variant="body" tone="muted" style={styles.blockNote}>
                      Nothing scheduled in this block.
                    </Text>
                  ) : (
                    focus.items.map((item) => (
                      <DoseRow key={item.id} item={item} current onToggle={() => toggleTaken(item.id)} />
                    ))
                  )}
                  {focus.total > focus.done ? (
                    <View style={styles.ctaWrap}>
                      <Button
                        label={`Log remaining ${focus.total - focus.done}`}
                        fullWidth
                        onPress={() => handleLogAll(focus)}
                        accessibilityHint={`Marks every ${focus.label} dose as taken`}
                        style={styles.emberButton}
                      />
                    </View>
                  ) : (
                    <Text variant="body" tone="emerald" weight="semibold" style={styles.blockNote}>
                      All {focus.label.toLowerCase()} doses logged.
                    </Text>
                  )}
                </View>
              ) : null}

              {others.length > 0 ? (
                <View>
                  <Text variant="eyebrow" tone="muted" style={styles.sectionLabel}>
                    {upNext ? "Rest of today" : "Today"}
                  </Text>
                  <View style={styles.group}>
                    {others.map((block, index) => {
                      const expanded = open.has(block.key);
                      return (
                        <View key={block.key}>
                          <Touchable
                            onPress={() => toggleOpen(block.key)}
                            haptic="none"
                            accessibilityRole="button"
                            accessibilityState={{ expanded }}
                            accessibilityLabel={`${block.label}, ${block.done} of ${block.total} logged`}
                            style={[styles.blockRow, index > 0 ? styles.hairline : null]}
                          >
                            <View style={[styles.skyDot, { backgroundColor: sky[block.key].ground, borderColor: sky[block.key].line }]} />
                            <View style={styles.flex}>
                              <Text variant="bodyLg" weight="semibold">
                                {block.label}
                              </Text>
                              <Text variant="caption" tone="muted" numberOfLines={1}>
                                {block.complete
                                  ? `${block.done} of ${block.total} taken`
                                  : `${block.total} dose${block.total === 1 ? "" : "s"} · ${block.items.map((i) => i.name).join(", ")}`}
                              </Text>
                            </View>
                            <Text variant="body" weight="semibold" tone="muted" tabular>
                              {formatTime(block.time)}
                            </Text>
                            <ChevronDown
                              size={18}
                              color={colors.mutedForeground}
                              style={expanded ? styles.chevronOpen : undefined}
                            />
                          </Touchable>
                          {expanded
                            ? block.items.map((item) => (
                                <DoseRow key={item.id} item={item} onToggle={() => toggleTaken(item.id)} />
                              ))
                            : null}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}
            </>
          )}
        </Stack>
      </Screen>

      <AddSupplementSheet open={addOpen} onClose={() => setAddOpen(false)} />
    </>
  );
}

function DoseRow({
  item,
  onToggle,
  current = false,
}: {
  item: SupplementItem;
  onToggle: () => void;
  current?: boolean;
}) {
  const supply = daysOfSupply(item);
  const low = supply <= 7;
  const fill = current ? colors.ember : colors.primary;
  const detail = item.takenToday
    ? "Taken today"
    : `${item.dailyDose} pill${item.dailyDose > 1 ? "s" : ""} · ${item.note ?? (item.takeWithFood ? "with food" : "empty stomach")}`;

  return (
    <View style={[styles.doseRow, styles.hairline]}>
      <Touchable
        onPress={onToggle}
        haptic={item.takenToday ? "light" : "success"}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.takenToday }}
        accessibilityLabel={`${item.name}, ${item.dailyDose} pill${item.dailyDose > 1 ? "s" : ""}`}
        accessibilityHint={item.takenToday ? "Marks this dose as not taken" : "Marks this dose as taken"}
        style={styles.checkHit}
      >
        <View
          style={[
            styles.check,
            item.takenToday ? { backgroundColor: fill, borderColor: fill } : { borderColor: "#B9BDC6" },
          ]}
        >
          {item.takenToday ? <Check size={15} color={colors.onAccent} strokeWidth={3} /> : null}
        </View>
      </Touchable>
      <View style={[styles.code, { backgroundColor: codeColor(item.id) }]} />
      <View style={styles.flex}>
        <Text variant="bodyLg" weight="semibold" numberOfLines={1}>
          {item.name}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <View style={styles.supply}>
        <Text variant="bodyLg" weight={low ? "bold" : "semibold"} tabular tone={low ? "crimson" : "default"}>
          {supply}
        </Text>
        <Text variant="micro" tone={low ? "crimson" : "muted"}>
          days left
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 0 },
  flex: { flex: 1, minWidth: 0 },
  roundButton: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: "hidden",
  },
  blockHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.lg,
    paddingTop: space.md + 2,
    paddingBottom: space.sm + 2,
  },
  blockTitle: { flexDirection: "row", alignItems: "center", gap: space.sm },
  nowChip: {
    backgroundColor: colors.ember,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  blockNote: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  ctaWrap: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.lg },
  emberButton: { backgroundColor: colors.ember },
  sectionLabel: { marginBottom: space.sm, marginLeft: space.lg },
  hairline: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  blockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    minHeight: MIN_TOUCH + space.md,
  },
  skyDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1 },
  chevronOpen: { transform: [{ rotate: "180deg" }] },
  doseRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingRight: space.lg,
    paddingLeft: space.xs,
    paddingVertical: space.xs,
  },
  checkHit: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: "center", justifyContent: "center" },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  code: { width: 20, height: 9, borderRadius: 4.5 },
  supply: { alignItems: "flex-end" },
});

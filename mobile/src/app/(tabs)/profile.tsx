import { useMemo } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Bell, BookOpen, CircleHelp, Cloud, CloudOff, Settings2, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react-native";

import { todayKey } from "@/domain/settings";
import { timeBlocks, type TimeOfDay } from "@/domain/supplements";
import { useAccount } from "@/store/account";
import { usePurchases } from "@/store/purchases";
import { useStack, useStackStats } from "@/store/stack-store";
import {
  Button,
  ListGroup,
  ListRow,
  MIN_TOUCH,
  PageHeader,
  Screen,
  Stack,
  Text,
  Touchable,
  colors,
  radius,
  sky,
  space,
} from "@/ui";

function initials(name: string | null, email: string | null) {
  const source = name?.trim() || email?.split("@")[0] || "";
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "B";
}

function syncedAgo(at: number | null) {
  if (!at) return "Not synced yet";
  const min = Math.round((Date.now() - at) / 60000);
  return min < 1 ? "Synced just now" : `Synced ${min} min ago`;
}

export default function ProfileScreen() {
  const router = useRouter();
  const account = useAccount();
  const { isPaidPro, trial } = usePurchases();
  const { items, logs, reminders } = useStack();
  const stats = useStackStats();

  // Last 7 days as three bands each (morning, afternoon, pre-bed): filled
  // when every dose of that block was logged that day.
  const week = useMemo(() => {
    const byBlock = new Map<TimeOfDay, string[]>(
      timeBlocks.map((b) => [b.key, items.filter((i) => i.timeOfDay === b.key).map((i) => i.id)]),
    );
    const byDate = new Map(logs.map((l) => [l.date, new Set(l.takenItems)]));
    return Array.from({ length: 7 }, (_, k) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - k));
      const key = todayKey(d);
      const taken = key === todayKey() ? new Set(items.filter((i) => i.takenToday).map((i) => i.id)) : byDate.get(key);
      const bands = timeBlocks.map((b) => {
        const ids = byBlock.get(b.key) ?? [];
        return ids.length > 0 && !!taken && ids.every((id) => taken.has(id));
      });
      return { key, label: k === 6 ? "Today" : d.toLocaleDateString(undefined, { weekday: "short" }), bands };
    });
  }, [items, logs]);

  const signedIn = account.status === "signedIn";
  const enabledBlocks = timeBlocks.filter((b) => reminders.blocks[b.key]).length;
  const planDetail = isPaidPro
    ? "Active subscription"
    : trial.active
      ? `${trial.daysLeft} day${trial.daysLeft === 1 ? "" : "s"} left of the trial`
      : "Free plan";

  return (
    <>
      <PageHeader
        title="Profile"
        right={
          <Touchable
            onPress={() => router.push("/settings")}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={styles.roundButton}
          >
            <Settings2 size={20} color={colors.foreground} strokeWidth={2} />
          </Touchable>
        }
      />
      <Screen>
        <Stack gap={space.xl}>
          {signedIn ? (
            <ListGroup>
              <View style={styles.identity}>
                <View style={styles.avatar}>
                  <Text variant="headline" weight="bold" style={{ color: sky.morning.soft }}>
                    {initials(account.name, account.email)}
                  </Text>
                </View>
                <View style={styles.flex}>
                  <Text variant="headline" weight="semibold" numberOfLines={1}>
                    {account.name || "Your account"}
                  </Text>
                  <Text variant="body" tone="muted" numberOfLines={1}>
                    {account.email}
                  </Text>
                </View>
              </View>
              <ListRow
                icon={account.sync.error ? CloudOff : Cloud}
                iconTint={account.sync.error ? colors.crimson : colors.emerald}
                iconGround={account.sync.error ? "#FDECEC" : "#E3F3EC"}
                label={account.sync.error ? "Sync paused" : account.sync.syncing ? "Syncing…" : "Synced"}
                detail={account.sync.error ?? syncedAgo(account.sync.lastSyncedAt)}
                onPress={() => void account.syncNow()}
                accessibilityHint="Syncs your cabinet now"
              />
              <ListRow
                icon={Sparkles}
                iconTint={sky.morning.soft}
                iconGround={sky.morning.ground}
                label={isPaidPro ? "BioSync Pro" : trial.active ? "BioSync Pro trial" : "BioSync Free"}
                detail={planDetail}
                {...(isPaidPro ? {} : { value: "Upgrade" })}
                onPress={() => router.push("/paywall")}
              />
            </ListGroup>
          ) : (
            <View style={styles.signInCard}>
              <Text variant="headline" weight="bold" style={{ color: sky.morning.ink }}>
                Keep your cabinet safe
              </Text>
              <Text variant="body" style={{ color: sky.morning.soft }}>
                Sign in to back up your supplements and history and sync them to your other devices.
                BioSync keeps working without an account.
              </Text>
              <Button label="Sign in or create an account" fullWidth onPress={() => router.push("/sign-in")} />
              {account.status === "unavailable" ? (
                <Text variant="caption" style={{ color: sky.morning.soft }}>
                  Accounts aren't switched on in this build yet.
                </Text>
              ) : null}
            </View>
          )}

          <ListGroup title={signedIn ? "Your rhythm" : "Your rhythm · on this phone"}>
            <View style={styles.rhythm}>
              <View style={styles.rhythmHead}>
                <Text variant="bodyLg" weight="semibold">
                  {stats.streak > 0 ? `${stats.streak}-day streak` : "No streak yet"}
                </Text>
                <Text variant="caption" tone="muted">
                  {stats.avgCompletion}% of doses logged on average
                </Text>
              </View>
              <View style={styles.days} accessibilityLabel={`Last 7 days. ${stats.streak}-day streak.`}>
                {week.map((day) => (
                  <View key={day.key} style={styles.day}>
                    <View style={[styles.bands, day.label === "Today" ? styles.today : null]}>
                      {day.bands.map((done, i) => {
                        const key = timeBlocks[i]!.key;
                        return (
                          <View
                            key={key}
                            style={[styles.band, { backgroundColor: done ? sky[key].ground : colors.muted }, done && key === "evening" ? { backgroundColor: sky.evening.ground } : null]}
                          />
                        );
                      })}
                    </View>
                    <Text variant="micro" tone={day.label === "Today" ? "default" : "muted"} weight={day.label === "Today" ? "bold" : "regular"}>
                      {day.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </ListGroup>

          <ListGroup>
            <ListRow first icon={BookOpen} label="Supplement library" detail="Lexicon and guides with sources" onPress={() => router.push("/library")} />
            <ListRow icon={Bell} label="Reminders" value={`${enabledBlocks} a day`} onPress={() => router.push("/reminders")} />
            <ListRow icon={SlidersHorizontal} label="Rule thresholds" onPress={() => router.push("/rule-settings")} />
            <ListRow icon={ShieldCheck} label="Data and privacy" onPress={() => router.push("/settings")} />
            <ListRow icon={CircleHelp} label="Help and feedback" onPress={() => router.push("/settings")} />
          </ListGroup>

          {signedIn ? (
            <ListGroup>
              <ListRow first destructive label="Sign out" onPress={() => void account.signOut()} />
            </ListGroup>
          ) : null}
        </Stack>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  roundButton: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  identity: { flexDirection: "row", alignItems: "center", gap: space.md + 2, padding: space.lg },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: sky.morning.ground,
    alignItems: "center",
    justifyContent: "center",
  },
  signInCard: {
    backgroundColor: sky.morning.ground,
    borderRadius: radius.lg,
    padding: space.lg + 2,
    gap: space.md,
  },
  rhythm: { padding: space.lg, gap: space.md },
  rhythmHead: { gap: 2 },
  days: { flexDirection: "row", justifyContent: "space-between" },
  day: { alignItems: "center", gap: 5 },
  bands: { width: 30, height: 36, borderRadius: 7, overflow: "hidden" },
  today: { borderWidth: 1.5, borderColor: colors.foreground },
  band: { flex: 1 },
});

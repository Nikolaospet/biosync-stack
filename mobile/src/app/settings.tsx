import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { Alert, Share } from "react-native";
import { Cloud, Download, RotateCcw, UserRound } from "lucide-react-native";

import { formatTime } from "@/domain/schedule";
import { timeBlocks } from "@/domain/supplements";
import { useAccount } from "@/store/account";
import { usePurchases } from "@/store/purchases";
import { useStack } from "@/store/stack-store";
import { ListGroup, ListRow, PageHeader, Screen, Stack, Text, Toggle, space, useToast } from "@/ui";

export default function SettingsScreen() {
  const router = useRouter();
  const toast = useToast();
  const account = useAccount();
  const { restore } = usePurchases();
  const { items, logs, settings, reminders, updateReminders, resetEverything } = useStack();
  const signedIn = account.status === "signedIn";

  const exportData = async () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), cabinet: items, logs, rules: settings, reminders }, null, 2);
    try {
      await Share.share({ title: "BioSync export", message: payload });
    } catch {
      toast.error("Couldn't open the share sheet", "Try again in a moment.");
    }
  };

  const restorePurchases = async () => {
    const ok = await restore();
    if (ok) toast.success("Purchases restored");
    else toast.info("No purchases to restore", "Nothing was found for this store account.");
  };

  const confirmDeleteAccount = () =>
    Alert.alert(
      "Delete your account?",
      "This deletes your account and the copy of your cabinet stored online. The data on this phone stays. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete account",
          style: "destructive",
          onPress: async () => {
            const { error } = await account.deleteAccount();
            if (error) toast.error("Couldn't delete the account", error);
            else toast.success("Account deleted");
          },
        },
      ],
    );

  const confirmErase = () =>
    Alert.alert(
      "Erase everything on this phone?",
      "Your cabinet, history and settings on this phone go back to the starting state." +
        (signedIn ? " Your online copy is kept until you delete your account." : " This can't be undone."),
      [
        { text: "Cancel", style: "cancel" },
        { text: "Erase", style: "destructive", onPress: () => void resetEverything() },
      ],
    );

  return (
    <>
      <PageHeader title="Settings" backLabel="Profile" onBack={() => router.back()} />
      <Screen>
        <Stack gap={space.xl}>
          <ListGroup title="Dose times" footer="Change times and which blocks remind you in Reminders.">
            {timeBlocks.map((b, i) => (
              <ListRow
                key={b.key}
                first={i === 0}
                label={b.label}
                value={reminders.blocks[b.key] ? formatTime(reminders.times[b.key]) : "Off"}
                onPress={() => router.push("/reminders")}
              />
            ))}
          </ListGroup>

          <ListGroup title="Notifications">
            <ListRow
              first
              label="Dose reminders"
              right={<Toggle label="Dose reminders" value={reminders.enabled} onChange={(v) => updateReminders({ enabled: v })} />}
            />
            <ListRow
              label="Running-low alerts"
              detail={`When fewer than ${reminders.lowStockDays} days are left`}
              right={<Toggle label="Running-low alerts" value={reminders.lowStockAlerts} onChange={(v) => updateReminders({ lowStockAlerts: v })} />}
            />
            <ListRow
              label="Expiry warnings"
              detail={`${reminders.expiryLeadDays} days before a bottle expires`}
              right={<Toggle label="Expiry warnings" value={reminders.expiryAlerts} onChange={(v) => updateReminders({ expiryAlerts: v })} />}
            />
          </ListGroup>

          <ListGroup title="Account and data">
            {signedIn ? (
              <ListRow first icon={UserRound} label="Account" value={account.email ?? ""} />
            ) : (
              <ListRow first icon={Cloud} label="Sign in to sync" onPress={() => router.push("/sign-in")} />
            )}
            <ListRow icon={Download} label="Export my data" onPress={() => void exportData()} />
            <ListRow icon={RotateCcw} label="Restore purchases" onPress={() => void restorePurchases()} />
          </ListGroup>

          <ListGroup>
            <ListRow first destructive label="Erase data on this phone" onPress={confirmErase} />
            {signedIn ? <ListRow destructive label="Delete account" onPress={confirmDeleteAccount} /> : null}
          </ListGroup>

          <Text variant="caption" tone="muted" center>
            BioSync {Constants.expoConfig?.version ?? ""} · Guidance, not medical advice.
          </Text>
        </Stack>
      </Screen>
    </>
  );
}

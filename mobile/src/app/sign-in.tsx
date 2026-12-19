import { useState } from "react";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAccount } from "@/store/account";
import { Button, Field, Text, Touchable, colors, space, useToast } from "@/ui";

type Mode = "signIn" | "signUp" | "reset";

const titles: Record<Mode, string> = { signIn: "Sign in", signUp: "Create account", reset: "Reset password" };

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const account = useAccount();

  const [mode, setMode] = useState<Mode>("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const disabled = account.status === "unavailable";
  const emailOk = /\S+@\S+\.\S+/.test(email.trim());
  const canSubmit = emailOk && (mode === "reset" || password.length >= 6) && !busy && !disabled;

  const submit = async () => {
    setBusy(true);
    setError(null);
    if (mode === "reset") {
      const r = await account.resetPassword(email);
      setBusy(false);
      if (r.error) return setError(r.error);
      toast.success("Check your email", "We sent a link to reset your password.");
      return setMode("signIn");
    }
    if (mode === "signUp") {
      const r = await account.signUp(email, password, name);
      setBusy(false);
      if (r.error) return setError(r.error);
      if (r.needsConfirm) {
        toast.success("Confirm your email", "Open the link we sent, then sign in.");
        return setMode("signIn");
      }
      return router.back();
    }
    const r = await account.signIn(email, password);
    setBusy(false);
    if (r.error) return setError(r.error);
    toast.success("Signed in", "Your cabinet will sync in a moment.");
    router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.bar, { paddingTop: Platform.OS === "android" ? insets.top + space.sm : space.md }]}>
        <Touchable onPress={() => router.back()} haptic="none" accessibilityRole="button" style={styles.barSide}>
          <Text variant="bodyLg">Cancel</Text>
        </Touchable>
        <Text variant="bodyLg" weight="semibold" accessibilityRole="header">
          {titles[mode]}
        </Text>
        <View style={styles.barSide} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space["2xl"] }]} keyboardShouldPersistTaps="handled">
        <Text variant="body" tone="muted">
          {mode === "reset"
            ? "Enter your email and we'll send a link to choose a new password."
            : "Sign in to back up your cabinet, history and reminders, and sync them to your other devices."}
        </Text>

        {disabled ? (
          <View style={styles.notice}>
            <Text variant="body" weight="semibold">
              Accounts aren't switched on yet
            </Text>
            <Text variant="caption" tone="muted">
              This build has no account server connected. Everything keeps working on this phone.
            </Text>
          </View>
        ) : null}

        {mode === "signUp" ? (
          <Field label="Name" value={name} onChangeText={setName} placeholder="Optional" autoComplete="name" textContentType="name" />
        ) : null}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        {mode !== "reset" ? (
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete={mode === "signUp" ? "new-password" : "current-password"}
            textContentType={mode === "signUp" ? "newPassword" : "password"}
            {...(mode === "signUp" ? { hint: "At least 6 characters." } : {})}
          />
        ) : null}

        {error ? (
          <Text variant="caption" tone="crimson" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}

        <Button label={busy ? "Working…" : titles[mode]} fullWidth disabled={!canSubmit} loading={busy} onPress={() => void submit()} />

        <View style={styles.links}>
          {mode === "signIn" ? (
            <>
              <Touchable onPress={() => setMode("reset")} haptic="none" accessibilityRole="button" style={styles.link}>
                <Text variant="body" weight="semibold">Reset password</Text>
              </Touchable>
              <Touchable onPress={() => setMode("signUp")} haptic="none" accessibilityRole="button" style={styles.link}>
                <Text variant="body" weight="semibold">Create an account</Text>
              </Touchable>
            </>
          ) : (
            <Touchable onPress={() => setMode("signIn")} haptic="none" accessibilityRole="button" style={styles.link}>
              <Text variant="body" weight="semibold">I already have an account</Text>
            </Touchable>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
  barSide: { minWidth: 64, minHeight: 44, justifyContent: "center" },
  body: { paddingHorizontal: space.xl, paddingTop: space.md, gap: space.lg },
  notice: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: space.md,
    gap: 2,
  },
  links: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" },
  link: { minHeight: 44, justifyContent: "center" },
});

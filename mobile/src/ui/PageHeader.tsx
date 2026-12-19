import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Touchable } from "./Pressable";
import { Text } from "./Text";
import { useResponsive } from "./responsive";
import { HIT_SLOP, MIN_TOUCH, colors, space } from "./theme";

export interface PageHeaderProps {
  title: string;
  /** @deprecated Labels above headings are not part of the design; ignored. */
  eyebrow?: string;
  /** One line under the title, e.g. a count or a date. */
  subtitle?: string;
  right?: ReactNode;
  children?: ReactNode;
  /** Pushed screens: shows a back control with this label. */
  backLabel?: string;
  onBack?: () => void;
  /** Ground colour behind the header (the dose block's sky on Today). */
  ground?: string;
  ink?: string;
  soft?: string;
}

/**
 * Large-title header. Top-level screens get a large title; pushed screens get
 * a back control above it.
 */
export function PageHeader({
  title,
  subtitle,
  right,
  children,
  backLabel,
  onBack,
  ground = colors.background,
  ink = colors.foreground,
  soft = colors.mutedForeground,
}: PageHeaderProps) {
  const insets = useSafeAreaInsets();
  const { gutter, contentWidth } = useResponsive();

  return (
    <View
      style={[
        styles.header,
        { backgroundColor: ground, paddingTop: insets.top + space.sm, paddingHorizontal: gutter },
      ]}
    >
      <View style={{ width: "100%", maxWidth: contentWidth, alignSelf: "center" }}>
        {onBack ? (
          <Touchable
            onPress={onBack}
            haptic="none"
            hitSlop={HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`Back to ${backLabel ?? "previous screen"}`}
            style={styles.back}
          >
            <ChevronLeft size={24} color={ink} strokeWidth={2.4} />
            {backLabel ? (
              <Text variant="bodyLg" style={{ color: ink }}>
                {backLabel}
              </Text>
            ) : null}
          </Touchable>
        ) : null}
        <View style={styles.top}>
          <Text
            variant="display"
            accessibilityRole="header"
            numberOfLines={1}
            style={[styles.title, { color: ink }]}
          >
            {title}
          </Text>
          {right ? <View style={styles.right}>{right}</View> : null}
        </View>
        {subtitle ? (
          <Text variant="body" style={{ color: soft }} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
        {children ? <View style={styles.children}>{children}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: space.md },
  back: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    minHeight: MIN_TOUCH,
    marginLeft: -space.sm,
    gap: 2,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.lg,
    minHeight: MIN_TOUCH,
  },
  title: { flexShrink: 1 },
  right: { flexDirection: "row", gap: space.sm, flexShrink: 0 },
  children: { marginTop: space.md },
});

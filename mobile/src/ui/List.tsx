import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";

import { Touchable } from "./Pressable";
import { Text } from "./Text";
import { MIN_TOUCH, colors, radius, space } from "./theme";

/** Inset grouped list, the settings-shaped container on both platforms. */
export function ListGroup({
  title,
  footer,
  children,
  style,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={style}>
      {title ? (
        <Text variant="eyebrow" tone="muted" style={styles.title}>
          {title}
        </Text>
      ) : null}
      <View style={styles.group}>{children}</View>
      {footer ? (
        <Text variant="caption" tone="muted" style={styles.footer}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

export interface ListRowProps {
  label: string;
  detail?: string;
  value?: string;
  icon?: LucideIcon;
  iconTint?: string;
  iconGround?: string;
  /** Custom trailing control (a switch); replaces value and chevron. */
  right?: ReactNode;
  onPress?: () => void;
  destructive?: boolean;
  first?: boolean;
  accessibilityHint?: string;
}

export function ListRow({
  label,
  detail,
  value,
  icon: Icon,
  iconTint = colors.foreground,
  iconGround = colors.muted,
  right,
  onPress,
  destructive,
  first,
  accessibilityHint,
}: ListRowProps) {
  const body = (
    <>
      {Icon ? (
        <View style={[styles.icon, { backgroundColor: iconGround }]}>
          <Icon size={17} color={iconTint} strokeWidth={2} />
        </View>
      ) : null}
      <View style={styles.copy}>
        <Text variant="bodyLg" tone={destructive ? "crimson" : "default"} center={!!destructive && !Icon} numberOfLines={1}>
          {label}
        </Text>
        {detail ? (
          <Text variant="caption" tone="muted" numberOfLines={2}>
            {detail}
          </Text>
        ) : null}
      </View>
      {right ?? (
        <>
          {value ? (
            <Text variant="bodyLg" tone="muted" numberOfLines={1} style={styles.value}>
              {value}
            </Text>
          ) : null}
          {onPress && !destructive ? <ChevronRight size={18} color="#B9BDC6" strokeWidth={2.2} /> : null}
        </>
      )}
    </>
  );

  const rowStyle = [styles.row, first ? null : styles.hairline, destructive && !Icon ? styles.center : null];

  if (!onPress) return <View style={rowStyle}>{body}</View>;
  return (
    <Touchable
      onPress={onPress}
      haptic="none"
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      {...(accessibilityHint ? { accessibilityHint } : {})}
      style={rowStyle}
    >
      {body}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: space.sm, marginLeft: space.lg },
  footer: { marginTop: space.sm, marginHorizontal: space.lg },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm + 2,
    minHeight: MIN_TOUCH + 4,
  },
  center: { justifyContent: "center" },
  hairline: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  icon: { width: 30, height: 30, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  copy: { flexShrink: 1, flexGrow: 1, gap: 1 },
  value: { flexShrink: 1, maxWidth: "55%", textAlign: "right" },
});

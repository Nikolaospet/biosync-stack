import { useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import type { BlockStatus } from "@/domain/schedule";
import { formatTime } from "@/domain/schedule";
import type { TimeOfDay } from "@/domain/supplements";
import { Text, colors, sky } from "@/ui";

const HEIGHT = 84;
const ARC_TOP = 14;
const ARC_BASE = 46;
/** Where each block sits along the day's arc, 0 = left edge, 1 = right edge. */
const POSITION: Record<TimeOfDay, number> = { morning: 0.15, afternoon: 0.5, evening: 0.86 };

/** Point on the quadratic arc from (0, base) through a control above the middle to (w, base). */
function arcY(t: number) {
  const control = 2 * ARC_TOP - ARC_BASE;
  return (1 - t) ** 2 * ARC_BASE + 2 * (1 - t) * t * control + t ** 2 * ARC_BASE;
}

/**
 * The day drawn as the sun's path: three dose blocks along a dashed arc, the
 * sun sitting on the current one. Purely a reading aid; the list below is the
 * accessible source of truth.
 */
export function SunPath({ blocks, current }: { blocks: BlockStatus[]; current: TimeOfDay }) {
  const [width, setWidth] = useState(0);
  const palette = sky[current];
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const control = 2 * ARC_TOP - ARC_BASE;

  return (
    <View style={styles.root} onLayout={onLayout} accessible={false} importantForAccessibility="no-hide-descendants">
      {width > 0 ? (
        <>
          <Svg width={width} height={HEIGHT} style={StyleSheet.absoluteFill}>
            <Path
              d={`M0 ${ARC_BASE} Q${width / 2} ${control} ${width} ${ARC_BASE}`}
              fill="none"
              stroke={palette.line}
              strokeWidth={1.5}
              strokeDasharray="3 4"
              strokeLinecap="round"
            />
            {blocks.map((b) => {
              const t = POSITION[b.key];
              const cx = t * width;
              const cy = arcY(t);
              return b.key === current ? (
                <Circle key={b.key} cx={cx} cy={cy} r={9} fill={colors.sun} />
              ) : (
                <Circle
                  key={b.key}
                  cx={cx}
                  cy={cy}
                  r={4.5}
                  fill={b.complete ? palette.line : palette.ground}
                  stroke={palette.line}
                  strokeWidth={1.5}
                />
              );
            })}
          </Svg>
          {blocks.map((b) => {
            const t = POSITION[b.key];
            const top = arcY(t) + 12;
            const isNow = b.key === current;
            return (
              <View key={b.key} style={[styles.label, { left: t * width - 45, top }]}>
                <Text
                  variant="caption"
                  weight={isNow ? "bold" : "semibold"}
                  tabular
                  center
                  style={{ color: isNow ? palette.now : palette.ink }}
                >
                  {formatTime(b.time)}
                </Text>
                <Text variant="micro" center style={{ color: palette.soft }}>
                  {b.label}
                </Text>
              </View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: HEIGHT + 8, marginTop: 4 },
  label: { position: "absolute", width: 90 },
});

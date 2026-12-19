import * as WebBrowser from "expo-web-browser";
import { ExternalLink } from "lucide-react-native";

import type { Source } from "@/content/lexicon";
import { ListGroup, ListRow, colors } from "@/ui";

/** Numbered sources; each opens in the in-app browser. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ListGroup title="Sources" footer="Summarised in our own words. Guidance, not medical advice.">
      {sources.map((s, i) => (
        <ListRow
          key={s.url}
          first={i === 0}
          label={s.label}
          detail={new URL(s.url).hostname.replace(/^www\./, "")}
          right={<ExternalLink size={16} color={colors.mutedForeground} />}
          onPress={() => void WebBrowser.openBrowserAsync(s.url)}
          accessibilityHint="Opens the source in a browser"
        />
      ))}
    </ListGroup>
  );
}

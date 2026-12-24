import {
  DEMO_CONTRIBUTORS,
  DEMO_TREE,
  FALLBACK_CHRISTMAS_MESSAGES,
} from "@/lib/constants";
import { TreeExperience } from "@/components/TreeExperience";

export const metadata = {
  title: "Interactive Demo Tree — GiftGlow",
  description:
    "Explore the GiftGlow Demo Tree with sample contributors, multi-payment QR previews, and live decoration customization.",
};

export default function DemoTreePage() {
  return (
    <TreeExperience
      tree={DEMO_TREE}
      contributors={DEMO_CONTRIBUTORS}
      messages={FALLBACK_CHRISTMAS_MESSAGES}
      isDemo
    />
  );
}

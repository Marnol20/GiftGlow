import { DEMO_TREE, FALLBACK_CHRISTMAS_MESSAGES } from "@/lib/constants";
import { TreeExperience } from "@/components/TreeExperience";

export const metadata = {
  title: "Demo Christmas Tree — GiftGlow",
  description: "Try unwrapping a glowing gift box on the GiftGlow Demo Tree.",
};

export default function DemoTreePage() {
  return (
    <TreeExperience
      tree={DEMO_TREE}
      messages={FALLBACK_CHRISTMAS_MESSAGES}
      isDemo
    />
  );
}

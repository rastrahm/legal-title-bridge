import { LocaleStatusScreen } from "@/components/LocaleStatusScreen";

export default function AssetNotFound() {
  return (
    <LocaleStatusScreen
      titleKey="assetNotFound"
      homeHref="/activos"
      homeKey="navExplorer"
    />
  );
}

import { LocaleStatusScreen } from "@/components/LocaleStatusScreen";

export default function CompradorNotFound() {
  return (
    <LocaleStatusScreen
      titleKey="notFound"
      homeHref="/comprador"
      homeKey="navBuyer"
    />
  );
}

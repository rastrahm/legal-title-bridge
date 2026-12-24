import { LocaleStatusScreen } from "@/components/LocaleStatusScreen";

export default function TourNotFound() {
  return (
    <LocaleStatusScreen
      titleKey="tourNotFound"
      homeHref="/tour/1"
      homeKey="homeStartTour"
    />
  );
}

import { LocaleStatusScreen } from "@/components/LocaleStatusScreen";

export default function TourStepNotFound() {
  return (
    <LocaleStatusScreen
      titleKey="tourNotFound"
      homeHref="/tour/1"
      homeKey="homeStartTour"
    />
  );
}

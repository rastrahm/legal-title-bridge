import { redirect } from "next/navigation";

/**
 * Visitor tour entry — first step of the eight-step walkthrough.
 */
export default function TourIndexPage() {
  redirect("/tour/1");
}

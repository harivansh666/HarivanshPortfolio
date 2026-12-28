import { notFound } from "next/navigation";

// Games are turned off: every /games route returns 404. Delete this file to turn them back on.
export default function GamesLayout() {
  notFound();
}

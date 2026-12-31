import { ArrowRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { useLayoutEffect, useRef } from "react";

import { en as labels } from "@/components/practice/labels";
import { useProgress } from "@/hooks/useProgress";

/** Ends the attempt, which opens the summary. */
export default function SeeResults({ variant }: { variant?: "ghost" }) {
  const { finish } = useProgress();

  return (
    <Button variant={variant} onPress={finish}>
      {labels.seeResults}
      <ArrowRight />
    </Button>
  );
}

/** What a view shows when there is nothing left to do: it ends the attempt by itself. */
export function Finished() {
  const finish = useRef(useProgress().finish);

  useLayoutEffect(() => finish.current(), []);

  return null;
}

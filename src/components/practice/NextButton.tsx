import { ArrowRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { useNavigate } from "react-router-dom";

import { useNextLink } from "@/providers/NextLinkProvider";

/** Goes to the next exercise. Shows nothing after the last one. */
export default function NextButton() {
  const next = useNextLink();
  const navigate = useNavigate();

  if (!next) return null;

  return (
    <Button onPress={() => navigate(next)}>
      Next exercise
      <ArrowRight />
    </Button>
  );
}

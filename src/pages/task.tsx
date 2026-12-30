import { useParams } from "react-router-dom";

import Task from "@/components/Task";

/** /task/{route}: the exercise whose content lives at that route. */
export default function TaskPage() {
  return <Task route={useParams()["*"] ?? ""} />;
}

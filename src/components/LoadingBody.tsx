import { Spinner } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

/** A page body with a centered spinner, while content or saved progress loads. */
export default function LoadingBody() {
  return (
    <Layout.Body className="flex-col">
      <Spinner className="m-auto" />
    </Layout.Body>
  );
}

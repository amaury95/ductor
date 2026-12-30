import type { ReactNode } from "react";

import { useEffect, useState } from "react";

import { storedKey } from "@/content/encryption";
import PasswordPage from "@/pages/password";

/** Renders its children with the saved content key, or asks for the password first. */
export default function AppPassword({
  children,
}: {
  children: (contentKey: CryptoKey) => ReactNode;
}) {
  const [contentKey, setContentKey] = useState<CryptoKey>();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    void storedKey().then((found) => {
      setContentKey(found);
      setChecked(true);
    });
  }, []);

  if (!checked) return null;

  return contentKey ? (
    children(contentKey)
  ) : (
    <PasswordPage onUnlock={setContentKey} />
  );
}

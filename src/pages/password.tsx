import type { FormEvent } from "react";

import { ArrowLeft } from "@gravity-ui/icons";
import { Button, FieldError, Input, Label, TextField } from "@heroui/react";
import { Layout } from "@amauryuh/ui";
import { useState } from "react";
import { Link, Route, Routes } from "react-router-dom";

import Logo from "@/components/Logo";
import { unlockContent } from "@/content/encryption";
import { PrivacyPage, TermsPage } from "@/pages/legal";

function PasswordForm({
  onUnlock,
}: {
  onUnlock: (contentKey: CryptoKey) => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!password || checking) return;

    setChecking(true);
    const result = await unlockContent(password);

    setChecking(false);
    if ("key" in result) onUnlock(result.key);
    else setError(result.error);
  };

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-8">
        <div>
          <h1>
            <Logo className="text-4xl" />
          </h1>
          <p className="mt-2 text-muted">
            Enter the course password. You only need to do this once on this
            device.
          </p>
        </div>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => void submit(event)}
        >
          <TextField
            fullWidth
            isInvalid={Boolean(error)}
            name="password"
            type="password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setError(undefined);
            }}
          >
            <Label>Password</Label>
            {/* eslint-disable-next-line jsx-a11y/no-autofocus -- The page exists for this field */}
            <Input autoFocus autoComplete="current-password" />
            <FieldError>{error}</FieldError>
          </TextField>
          <Button isDisabled={!password} isPending={checking} type="submit">
            Unlock
          </Button>
        </form>
        <div className="text-sm text-muted">
          <p>
            Ductor is an agentic learning platform. It’s free, and works online
            or offline. Your progress stays on this device.
          </p>
          <p className="mt-2 flex gap-4">
            <Link className="underline underline-offset-2" to="/privacy">
              Privacy Policy
            </Link>
            <Link className="underline underline-offset-2" to="/terms">
              Terms of Service
            </Link>
          </p>
        </div>
      </div>
    </Layout.Body>
  );
}

/** What a device without the key sees. The policies stay public. */
export default function PasswordPage({
  onUnlock,
}: {
  onUnlock: (contentKey: CryptoKey) => void;
}) {
  const back = (
    <Link
      aria-label="Back"
      className="flex size-10 items-center justify-center text-muted max-md:size-12"
      to="/"
    >
      <ArrowLeft className="max-md:size-6" />
    </Link>
  );

  return (
    <Layout className="bg-background text-foreground" edgeSwipe={false}>
      {/* On mobile the closed sidebar's width is what keeps the container in view */}
      <Layout.Sidebar className="md:hidden" />
      <Layout.Container>
        <Routes>
          <Route element={<PrivacyPage leading={back} />} path="/privacy" />
          <Route element={<TermsPage leading={back} />} path="/terms" />
          <Route element={<PasswordForm onUnlock={onUnlock} />} path="*" />
        </Routes>
      </Layout.Container>
    </Layout>
  );
}

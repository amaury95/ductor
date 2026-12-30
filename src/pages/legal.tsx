import type { ReactNode } from "react";

import { Layout } from "@amauryuh/ui";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import PageNavigation from "@/components/PageNavigation";
import { markdownComponents } from "@/exercises/ExplanationExercise";

const updated = "30 December 2026";

const privacy = `
# Privacy Policy

Last updated: ${updated}

Ductor is a free, agentic learning platform. It is run by Amaury Diaz, who is the data controller for it. For any privacy question or request, write to [amauryuh@gmail.com](mailto:amauryuh@gmail.com).

Ductor has no server of its own. Your data stays in your browser. Amaury Diaz never receives it. The app has no ads, no analytics and no tracking.

## Data the app uses

The app has no accounts. It keeps your progress and downloads only on your device.

**Stored on your device:**

- your learning progress: completed exercises, the answers you give and when you gave them
- exercises you download for offline use
- a key made from the course password, which opens the courses; the password itself isn't stored
- your light or dark theme choice

## Exercise logs

At the end of an exercise you can copy what is saved about it, including your answers, to your device's clipboard, for example to send to a tutor. Nothing is sent anywhere by the app. Who you share it with is up to you.

## Services the app relies on

Using the app connects your browser to these providers, which receive technical data such as your IP address:

- **GitHub Pages** hosts the app. See the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).
- **Google** provides the fonts, which load when you open the app. See the [Google Privacy Policy](https://policies.google.com/privacy).
- **Wikimedia** provides the pictures on some exercise cards, which load when a card is shown. See the [Wikimedia Foundation Privacy Policy](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy).

These providers may process data in countries outside your own, including the United States.

## Cookies and browser storage

The app sets no cookies of its own. It uses your browser's local storage and IndexedDB only for the data listed above, so the app can work offline and remember your settings.

## Keeping and deleting your data

Your data is kept until you delete it. You can do that at any time by removing a download with the trash button in the sidebar, or by clearing this site's data in your browser settings.

Earlier versions could back up your progress to a hidden app folder in your Google Drive. The app no longer reads or writes that backup, but it stays there until you delete it: in Google Drive on the web, open Settings, then Manage apps, find Language Builder (the app's earlier name), and choose Options, then Delete hidden app data. You can remove the app's access on your [Google Account connections](https://myaccount.google.com/connections) page.

## Your rights

If you are in the EU, the UK or another place with similar laws, you have the right to access, correct, delete, restrict or export your personal data, and to object to its processing. You can also complain to your data protection authority.

The legal basis for using your data is providing the service you asked for (GDPR Art. 6(1)(b)). Technical data sent to the hosting, font and picture providers is based on the legitimate interest in delivering the app (Art. 6(1)(f)).

Because your data is stored on your device, you can exercise most of these rights directly using the steps above. You can also write to the address at the top of this page.

## Security

Connections to the app use HTTPS. Anyone who can use your unlocked device or browser profile may be able to see the data stored there, so clear this site's data on shared devices.

## Children

The app isn't directed at children under 13. If you are under 16, ask a parent or guardian before using it.

## Changes to this policy

If this policy changes, the new version will be published on this page with a new date.
`;

const terms = `
# Terms of Service

Last updated: ${updated}

These terms apply to your use of Ductor, a free, agentic learning platform run by Amaury Diaz. By using the app, you agree to them. If you don't agree, please don't use it. For any question, write to [amauryuh@gmail.com](mailto:amauryuh@gmail.com).

## The service

Ductor offers courses and exercises that you can use online or download for offline use. You don't need an account. Your progress is kept only on your device.

The app is free. Features and courses may change, and the app may be paused or discontinued at any time.

## Acceptable use

Please use the app for personal learning. Don't:

- interfere with the app or try to disrupt its hosting
- copy or redistribute the course content in bulk, or sell it
- use the app in a way that breaks the law

## Content

The courses and exercises belong to Amaury Diaz or their respective owners, and you may use them for your own learning. Your learning progress remains yours.

Course content is provided as a study aid. It may contain errors, and it isn't affiliated with any exam provider. Using it doesn't guarantee a language level or an exam result.

## No warranty

The app is provided as it is and as available, without warranties of any kind, to the extent the law allows. There is no guarantee that it will always work, or that your progress won't be lost.

## Limitation of liability

To the extent the law allows, Amaury Diaz isn't liable for indirect or consequential losses, or for loss of data, arising from your use of the app. Nothing in these terms limits liability that can't be limited by law, or any mandatory consumer rights you have where you live.

## Changes to these terms

If these terms change, the new version will be published on this page with a new date. Continuing to use the app after that means you accept the new terms.
`;

type LegalPageProps = {
  /** Replaces the menu button where there's no sidebar to open. */
  leading?: ReactNode;
};

function LegalPage({
  title,
  markdown,
  leading,
}: LegalPageProps & { title: string; markdown: string }) {
  return (
    <>
      <PageNavigation leading={leading} title={title} />
      <Layout.Body className="flex-col">
        <article className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-4 pb-16 sm:px-8">
          <Markdown
            components={markdownComponents("en")}
            remarkPlugins={[remarkGfm]}
          >
            {markdown}
          </Markdown>
        </article>
      </Layout.Body>
    </>
  );
}

/** /privacy: what the app does with data. */
export function PrivacyPage(props: LegalPageProps) {
  return <LegalPage {...props} markdown={privacy} title="Privacy Policy" />;
}

/** /terms: the rules for using the app. */
export function TermsPage(props: LegalPageProps) {
  return <LegalPage {...props} markdown={terms} title="Terms of Service" />;
}

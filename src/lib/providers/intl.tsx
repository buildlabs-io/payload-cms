import { NextIntlClientProvider } from "next-intl";

import appConfig from "@/lib/core/config";
import { messages } from "@/lib/intl/request";
import type { ReactNode } from "react";

// Server components read every message on the server. The browser gets only what client components
// translate: the form ("blocks.form") and the shared labels ("general").
const clientMessages = {
  general: messages.general,
  blocks: { form: messages.blocks.form },
};

export default function IntlProvider({ children }: { children: ReactNode }) {
  return (
    <NextIntlClientProvider
      locale={appConfig.LOCAL.lang}
      messages={clientMessages}
    >
      {children}
    </NextIntlClientProvider>
  );
}

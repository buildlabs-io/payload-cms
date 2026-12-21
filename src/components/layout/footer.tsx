import BlockList from "@/components/blocks/block-list";
import { Logo } from "@/components/shared/elements-ssr";
import appConfig from "@/lib/core/config";
import type { Media, SiteSetting } from "@/payload-types";

export default function Footer({ settings }: { settings: SiteSetting }) {
  const { footer, general } = settings;

  return (
    <footer data-theme="dark" className="band mt-auto border-b-0">
      <div className="container pt-16 pb-8 lg:pt-20">
        <Logo resource={general.logo as Media} />

        <div className="site-footer">
          <BlockList blocks={footer?.blocks ?? []} />
        </div>

        <p className="mt-14 border-t border-border pt-6 text-sm text-muted-foreground">
          © 2027 {general.siteName || appConfig.SITE_NAME}
        </p>
      </div>
    </footer>
  );
}

import { useTranslation } from "react-i18next";
import Container from "../components/ui/Container";
import SectionHeading from "../components/ui/SectionHeading";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

const swatches = [
  ["ink", "#07090d"], ["navy-950", "#0a1220"], ["navy-900", "#0d1b30"], ["navy-800", "#12284a"],
  ["charcoal-900", "#14171d"], ["charcoal-700", "#262b35"], ["steel-400", "#8f9cb1"], ["volt-500", "#2f7bff"],
] as const;

export default function DesignSystem() {
  const { t } = useTranslation();
  return (
    <Container className="space-y-16 pt-16">
      <SectionHeading title={t("ds.title")} lead={t("ds.lead")} />

      <section aria-labelledby="ds-colors" className="space-y-4">
        <h3 id="ds-colors" className="text-xl font-semibold">{t("ds.colors")}</h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {swatches.map(([name, hex]) => (
            <li key={name}>
              <div className="h-16 rounded-md border border-white/10" style={{ background: hex }} />
              <p className="mt-2 text-sm text-white">{name}</p>
              <p className="text-xs text-steel-500" dir="ltr">{hex}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ds-type" className="space-y-3">
        <h3 id="ds-type" className="text-xl font-semibold">{t("ds.type")}</h3>
        <p className="font-display text-4xl font-semibold text-white">{t("ds.sample")}</p>
        <p className="max-w-prose">{t("ds.lead")}</p>
      </section>

      <section aria-labelledby="ds-buttons" className="space-y-4">
        <h3 id="ds-buttons" className="text-xl font-semibold">{t("ds.buttons")}</h3>
        <div className="flex flex-wrap gap-3">
          <Button>{t("ds.primary")}</Button>
          <Button variant="secondary">{t("ds.secondary")}</Button>
          <Button variant="ghost">{t("ds.ghost")}</Button>
        </div>
      </section>

      <section aria-labelledby="ds-cards" className="space-y-4">
        <h3 id="ds-cards" className="text-xl font-semibold">{t("ds.cards")}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <h4 className="font-display text-lg font-semibold text-white">{t("ds.cardTitle")}</h4>
            <p className="mt-2 text-steel-400">{t("ds.cardBody")}</p>
          </Card>
        </div>
      </section>
    </Container>
  );
}

export function HomeownerGuide({
  place,
  nation,
}: {
  place: string;
  nation?: "england" | "wales" | "scotland";
}) {
  const scotland = nation === "scotland";
  return (
    <section id="homeowner-guide" className="scroll-mt-20 rounded-3xl bg-moss-deep px-5 py-8 text-white sm:px-8 sm:py-10">
      <p className="text-sm font-semibold tracking-[0.14em] text-gold-soft uppercase">
        Homeowner guide
      </p>
      <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
        What to know before you book an installer in {place}
      </h2>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <GuideBlock title="What installs usually cost">
          <p>
            For a typical UK house, an air source heat pump installation is often quoted between{" "}
            <strong className="font-semibold text-white">£7,000 and £13,000 before any grant</strong>.
            The price moves with the heat-loss survey, the size of the heat pump, changes to radiators
            or pipework, and a new hot water cylinder. A smaller or already well-insulated home can sit
            toward the lower end. An older, larger house that needs extra emitters can sit higher.
          </p>
          <p>
            Use that range for planning only. A written quote after a survey of your own home is the
            figure that matters.
          </p>
        </GuideBlock>
        <GuideBlock title={scotland ? "How Home Energy Scotland funding works" : "How the £7,500 BUS grant works"}>
          {scotland ? (
            <p>
              {place} is in Scotland, so the England and Wales Boiler Upgrade Scheme does not apply.
              Home Energy Scotland offers a grant of up to{" "}
              <strong className="font-semibold text-white">£7,500</strong>, or £9,000 for an eligible
              rural home, plus an optional interest-free loan. Apply before funded work starts.
            </p>
          ) : (
            <>
              <p>
                The Boiler Upgrade Scheme is a government grant for properties in England and Wales. For an
                air-to-water heat pump, the usual air source system, the grant is{" "}
                <strong className="font-semibold text-white">£7,500 off the installation</strong>. You do
                not apply yourself and you do not pay it back. An Ofgem-registered installer applies, and
                the grant is deducted from your quote.
              </p>
              <p>
                The property is normally replacing fossil-fuel or direct electric heating, and the system
                has to meet the scheme standards. Until 31 March 2027, an eligible off-gas-grid home
                replacing oil or LPG can get £9,000 instead. Hybrid boiler and heat pump packages are not
                covered. Scotland and Northern Ireland have their own schemes.
              </p>
              <p>
                <a
                  href="https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get"
                  className="font-semibold text-gold-soft underline decoration-gold-soft/40 underline-offset-4"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Check the current grant on GOV.UK
                </a>
              </p>
            </>
          )}
          {scotland ? (
            <p>
              <a
                href="https://www.homeenergyscotland.org/"
                className="font-semibold text-gold-soft underline decoration-gold-soft/40 underline-offset-4"
                target="_blank"
                rel="noopener noreferrer"
              >
                Check Home Energy Scotland funding
              </a>
            </p>
          ) : null}
        </GuideBlock>
        <GuideBlock title="Why MCS certification is required">
          <p>
            MCS, the Microgeneration Certification Scheme, certifies the installer and the installation.
            A Boiler Upgrade Scheme grant requires an MCS-certified system from an installer who can
            apply to Ofgem. That certificate is also the record that the heat pump was designed and
            commissioned to published standards, which matters for the warranty, building control and a
            future sale.
          </p>
          <p>
            Ask for the MCS certificate when the job is commissioned, and check the company on the MCS
            register before you pay a deposit.
          </p>
          <p>
            <a
              href="https://mcscertified.com/find-an-installer/"
              className="font-semibold text-gold-soft underline decoration-gold-soft/40 underline-offset-4"
              target="_blank"
              rel="noopener noreferrer"
            >
              Search the MCS installer register
            </a>
          </p>
        </GuideBlock>
      </div>
    </section>
  );
}

function GuideBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="space-y-3 text-sm leading-6 text-white/85">
      <h3 className="font-serif text-2xl text-white">{title}</h3>
      {children}
    </article>
  );
}

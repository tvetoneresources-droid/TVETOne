
import Link from "next/link";

export default function ContributorTermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <article className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-md sm:p-10">
        <header className="mb-10 border-b border-slate-200 pb-8">
          <p className="mb-3 font-semibold uppercase tracking-wider text-orange-600">
            TVETOne Resource Hub
          </p>

          <h1 className="text-3xl font-extrabold text-blue-950 sm:text-4xl">
            Contributor Terms and Conditions
          </h1>

          <div className="mt-4 space-y-1 text-sm text-slate-500">
            <p>Version: contributor-terms-v1</p>
            <p>Effective date: 25 December 2026</p>
            <p>Platform: tvetone.com</p>
          </div>

          <p className="mt-6 leading-7 text-slate-700">
            These Terms and Conditions govern participation in the TVETOne
            Contributor Programme. By registering as a contributor, submitting
            resources, or participating in the programme, you agree to comply
            with these terms.
          </p>
        </header>

        <div className="space-y-9 text-slate-700">
          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              1. Introduction and Definitions
            </h2>
            <p className="leading-7">
              TVETOne Resource operates TVETOne Resource Hub, a platform
              intended to support the sharing, discovery and distribution of
              educational and vocational training materials within the
              Technical and Vocational Education and Training (TVET) community.
            </p>
            <p className="mt-3 leading-7">
              In these terms, "TVETOne", "we", "us" or "our" refers to
              TVETOne Resource as the platform operator. "Contributor" refers
              to an individual who registers and submits learning resources
              through the Contributor Programme. "Resource" refers to
              educational content submitted for publication or sale through
              the platform. "Platform" refers to the TVETOne website and its
              associated services.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              2. Eligibility and Registration
            </h2>
            <p className="leading-7">
              A contributor must provide accurate registration information,
              including their full name, email address, phone number and area
              of specialization. Contributors must have the legal capacity
              and authority to enter into these terms.
            </p>
            <p className="mt-3 leading-7">
              Registration does not automatically grant approval to publish
              or sell resources. Applications are subject to review by
              TVETOne administrators. Contributors are responsible for
              keeping their account credentials secure and notifying the
              platform of suspected unauthorized account access.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              3. Contributor Applications and Account Approval
            </h2>
            <p className="leading-7">
              All contributor applications are subject to administrative
              review. TVETOne aims to review applications within two business
              days, although this is not a guaranteed processing period.
            </p>
            <p className="mt-3 leading-7">
              TVETOne may approve, decline or request additional information
              about an application. Approval as a contributor does not
              guarantee that every submitted resource will be accepted.
              Contributors must provide truthful information and update
              relevant account details when they change.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              4. Contributor Responsibilities and Resource Standards
            </h2>
            <p className="leading-7">
              Contributors are responsible for ensuring that all resources
              they submit are accurate, relevant, appropriately prepared and
              suitable for educational or vocational training purposes.
            </p>
            <p className="mt-3 leading-7">
              Submitted resources should:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7">
              <li>Be relevant to the stated course, level or subject area.</li>
              <li>Be original or lawfully authorized for distribution.</li>
              <li>Be readable, properly organized and reasonably complete.</li>
              <li>Contain appropriate titles and descriptions.</li>
              <li>Not misrepresent qualifications, authorship or accreditation.</li>
              <li>Not contain misleading, harmful or unlawful material.</li>
              <li>Respect the privacy and intellectual property rights of others.</li>
            </ul>
            <p className="mt-3 leading-7">
              Contributors must promptly correct any errors or issues
              identified in their published resources.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              5. Pricing and Revenue Sharing
            </h2>
            <p className="leading-7">
              Contributors may propose selling prices for their resources
              within the pricing ranges or guidelines provided by TVETOne.
              All proposed prices are subject to review and approval before
              publication or sale.
            </p>

            <div className="my-5 rounded-xl border border-orange-200 bg-orange-50 p-5">
              <h3 className="mb-3 font-bold text-blue-950">
                Revenue-sharing arrangement
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-3xl font-extrabold text-green-700">
                    70%
                  </p>
                  <p className="text-sm font-medium text-slate-700">
                    Contributor share
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-blue-950">
                    30%
                  </p>
                  <p className="text-sm font-medium text-slate-700">
                    TVETOne share
                  </p>
                </div>
              </div>
            </div>

            <p className="leading-7">
              For each successful and verified paid sale, the approved
              selling price will be shared as follows: 70% to the contributor
              and 30% to TVETOne. The calculation is based on the actual
              approved selling price paid by the customer.
            </p>
            <p className="mt-3 leading-7">
              Where a promotion or discount is approved, the revenue share
              will be calculated using the actual discounted selling price.
              TVETOne will ordinarily bear normal platform operating and
              payment-processing costs unless a different arrangement is
              expressly agreed with the contributor.
            </p>
            <p className="mt-3 leading-7">
              For bundles containing resources from multiple contributors,
              the contributor allocation will ordinarily be based on the
              relative approved selling prices of the resources included.
              The applicable allocation will be disclosed before the bundle
              is offered for sale.
            </p>
            <p className="mt-3 leading-7">
              Changes to approved prices must be submitted for review.
              Approved price changes apply to future sales and do not
              retrospectively alter completed transactions.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              6. Earnings, Withdrawals and Payments
            </h2>
            <p className="leading-7">
              Contributor earnings will be credited following successful
              verification of eligible sales. The contributor dashboard is
              intended to display available balances, pending earnings,
              total earnings, previous payments and transaction records.
            </p>
            <p className="mt-3 leading-7">
              A contributor may request a withdrawal once their available
              verified balance reaches at least KSh 500.
            </p>
            <p className="mt-3 leading-7">
              Balances below KSh 500 will accumulate until the minimum
              withdrawal threshold is reached. These balances are not
              forfeited merely because they are below the withdrawal
              threshold.
            </p>
            <p className="mt-3 leading-7">
              TVETOne aims to process valid withdrawal requests within
              three business days, subject to account verification,
              transaction checks and payment-provider availability.
            </p>
            <p className="mt-3 leading-7">
              Contributors must provide accurate payment details and
              cooperate with reasonable verification requests. Contributors
              remain responsible for their own applicable tax obligations.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              7. Intellectual Property and Content Licence
            </h2>
            <p className="leading-7">
              Contributors retain ownership of intellectual property rights
              in resources they create or lawfully own. Submitting a resource
              does not transfer ownership of that resource to TVETOne.
            </p>
            <p className="mt-3 leading-7">
              By submitting a resource, the contributor grants TVETOne a
              non-exclusive licence to review, store, reproduce, display,
              promote, distribute and sell the resource through the platform
              for the purposes of operating the Contributor Programme.
            </p>
            <p className="mt-3 leading-7">
              This licence applies for as long as the resource is made
              available through the platform, subject to these terms and
              any applicable removal or termination process.
            </p>
            <p className="mt-3 leading-7">
              Contributors must not submit material for which they do not
              own the necessary rights or have the necessary permission.
              Where third-party content is lawfully included, appropriate
              permissions and acknowledgements must be obtained.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              8. Resource Review, Approval and Publication
            </h2>
            <p className="leading-7">
              All submitted resources are subject to review before
              publication. TVETOne may approve a resource, reject it or
              request revisions where necessary.
            </p>
            <p className="mt-3 leading-7">
              A contributor may revise and resubmit a rejected or returned
              resource for further consideration. Resubmission does not
              guarantee approval.
            </p>
            <p className="mt-3 leading-7">
              TVETOne may review published resources from time to time and
              may request corrections or additional information where
              quality, accuracy, copyright or compliance concerns arise.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              9. Prohibited Content and Activities
            </h2>
            <p className="leading-7">
              Contributors must not use the platform to upload, distribute
              or promote content or activities that:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7">
              <li>Infringe copyright, trademarks or other intellectual property rights.</li>
              <li>Contain fraudulent, plagiarized or deliberately misleading material.</li>
              <li>Promote unlawful activities or facilitate academic dishonesty.</li>
              <li>Contain malicious software, harmful links or unauthorized access tools.</li>
              <li>Violate another person's privacy or confidentiality.</li>
              <li>Are abusive, discriminatory, threatening or otherwise unlawful.</li>
              <li>Misrepresent official examination, certification or accreditation status.</li>
            </ul>
            <p className="mt-3 leading-7">
              TVETOne may restrict or remove content that violates these
              requirements or presents a reasonable risk to the platform
              or its users.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              10. Refunds, Reversals and Disputed Transactions
            </h2>
            <p className="leading-7">
              Revenue shares apply only to successful and verified paid
              transactions. Refunded, reversed, fraudulent or successfully
              disputed transactions are not eligible for commission.
            </p>
            <p className="mt-3 leading-7">
              Where earnings have already been credited for a transaction
              that is subsequently refunded, reversed or successfully
              disputed, TVETOne may reverse the corresponding earnings
              adjustment in the contributor's account.
            </p>
            <p className="mt-3 leading-7">
              Contributors may be asked to provide information reasonably
              required to investigate a transaction dispute or suspected
              fraudulent activity.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              11. Suspension, Resource Removal and Termination
            </h2>
            <p className="leading-7">
              TVETOne may temporarily suspend an account, restrict access,
              withhold disputed earnings pending investigation or remove
              resources where there is reasonable concern about fraud,
              infringement, misconduct, inaccurate information or breach
              of these terms.
            </p>
            <p className="mt-3 leading-7">
              Where reasonably practicable, TVETOne will communicate the
              reason for the action and allow the contributor an opportunity
              to respond or correct the issue.
            </p>
            <p className="mt-3 leading-7">
              A contributor may request termination of their participation
              by contacting TVETOne. Termination does not automatically
              cancel legitimate outstanding payment obligations, although
              unresolved disputes, refunds and verification requirements
              may affect payment processing.
            </p>
            <p className="mt-3 leading-7">
              Any continuing use of a resource after termination will be
              subject to the applicable licence, outstanding transactions
              and any agreed removal arrangements.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              12. Platform Availability, Liability and Changes to Terms
            </h2>
            <p className="leading-7">
              TVETOne will make reasonable efforts to maintain the platform
              and its services. However, uninterrupted availability cannot
              be guaranteed. Maintenance, technical problems, security
              incidents or third-party service interruptions may temporarily
              affect access.
            </p>
            <p className="mt-3 leading-7">
              Contributors are responsible for maintaining their own copies
              of submitted resources and ensuring that they have the rights
              necessary to distribute them. TVETOne does not guarantee a
              particular level of sales, earnings, traffic or commercial
              success.
            </p>
            <p className="mt-3 leading-7">
              Nothing in these terms excludes or limits any liability that
              cannot lawfully be excluded or limited under applicable law.
            </p>
            <p className="mt-3 leading-7">
              TVETOne may update these terms to reflect changes in the
              platform, services, business arrangements or applicable
              requirements. Material changes will be communicated through
              appropriate platform notices or other reasonable channels.
              Where a change materially affects contributor rights or
              obligations, contributors may be required to accept the
              updated terms before continuing to participate.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold text-blue-950">
              13. Governing Law, Disputes and Acceptance
            </h2>
            <p className="leading-7">
              These terms are governed by the laws of Kenya. The parties
              should first make reasonable efforts to resolve any
              disagreement through good-faith communication and discussion.
              Where an amicable resolution cannot be reached, either party
              may pursue the remedies available under Kenyan law.
            </p>
            <p className="mt-3 leading-7">
              By registering as a TVETOne contributor and ticking the
              acceptance checkbox, you confirm that:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7">
              <li>You have read and understood these Terms and Conditions.</li>
              <li>You agree to comply with the contributor responsibilities and platform rules.</li>
              <li>You understand and accept the 70% contributor and 30% TVETOne revenue-sharing arrangement.</li>
              <li>You understand the KSh 500 minimum withdrawal threshold and accumulation of smaller balances.</li>
              <li>You confirm that you have the necessary rights to submit your resources.</li>
              <li>You understand that applications and submitted resources are subject to review and approval.</li>
            </ul>
          </section>
        </div>

        <footer className="mt-12 border-t border-slate-200 pt-8">
          <p className="text-sm leading-6 text-slate-500">
            These terms form the basis of participation in the TVETOne
            Contributor Programme. Please retain a copy for your records.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/contributor/register"
              className="rounded-lg bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600"
            >
              Return to Registration
            </Link>

            <Link
              href="/"
              className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Back to Home
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}

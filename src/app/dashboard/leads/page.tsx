import { notFound } from 'next/navigation';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForDashboard } from '@/db/queries/dashboard';
import { getLeadsByBusiness } from '@/db/queries/leads';

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default async function LeadsPage() {
  const session = await requireAuth();
  const business = await getBusinessForDashboard(session.userId);

  if (!business) {
    notFound();
  }

  const leads = await getLeadsByBusiness(business.id);

  return (
    <div>
      {/* Heading with count badge */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-text-heading">Leads</h1>
        <span className="inline-flex items-center rounded-full bg-[#e87722]/10 px-2.5 py-0.5 text-sm font-semibold text-[#e87722]">
          {leads.length}
        </span>
      </div>

      {/* Empty state */}
      {leads.length === 0 && (
        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-8 text-center shadow-sm">
          <svg
            className="mx-auto h-12 w-12 text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.75 9v.906a2.25 2.25 0 01-1.183 1.981l-6.478 3.488M2.25 9v.906a2.25 2.25 0 001.183 1.981l6.478 3.488m8.839 2.51l-4.66-2.51m0 0l-1.023-.55a2.25 2.25 0 00-2.134 0l-1.022.55m0 0l-4.661 2.51m16.5 1.615a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V8.844a2.25 2.25 0 011.183-1.981l7.5-4.039a2.25 2.25 0 012.134 0l7.5 4.039a2.25 2.25 0 011.183 1.98V19.5z"
            />
          </svg>
          <p className="mt-4 text-sm text-text-muted">
            No leads yet. When homeowners request quotes from your listing, they
            will appear here.
          </p>
        </div>
      )}

      {/* Lead cards */}
      {leads.length > 0 && (
        <div className="mt-6 space-y-4">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
            >
              {/* Header: name + date */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-text-heading">{lead.name}</p>
                <p className="text-sm text-text-muted">
                  {formatDate(lead.createdAt)}
                </p>
              </div>

              {/* Service badge */}
              <div className="mt-2">
                <span className="inline-block rounded-full bg-[#e87722]/10 px-2.5 py-0.5 text-xs font-medium text-[#e87722]">
                  {lead.serviceNeeded}
                </span>
              </div>

              {/* Message (expandable with details/summary for zero-JS) */}
              {lead.message && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm text-text-muted hover:text-text-heading">
                    Show message
                  </summary>
                  <p className="mt-2 text-sm text-text-body">{lead.message}</p>
                </details>
              )}

              {/* Contact info */}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-text-muted">
                {/* Email */}
                <span className="inline-flex items-center gap-1">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                  {lead.email}
                </span>

                {/* Phone */}
                {lead.phone && (
                  <span className="inline-flex items-center gap-1">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                      />
                    </svg>
                    {lead.phone}
                  </span>
                )}

                {/* Zip code */}
                <span className="inline-flex items-center gap-1">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  {lead.zipCode}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

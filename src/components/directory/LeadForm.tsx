'use client';

import { useActionState, useState } from 'react';
import { submitLead, type SubmitLeadState } from '@/lib/actions/submitLead';
import { leadFormSchema } from '@/lib/schemas/lead';
import { SiteIcon } from '@/components/icons/SiteIcon';

interface LeadFormProps {
  businessId: string;
  businessName: string;
  services: Array<{ id: string; name: string; category: string }>;
}

export function LeadForm({ businessId, businessName, services }: LeadFormProps) {
  const [state, formAction, isPending] = useActionState<SubmitLeadState | null, FormData>(submitLead, null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Group services by category
  const grouped = services.reduce<Record<string, Array<{ id: string; name: string }>>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push({ id: s.id, name: s.name });
    return acc;
  }, {});

  const categoryOrder = Object.keys(grouped).sort();

  function validateField(name: string, value: string) {
    // Build a partial object for single-field validation
    const partial: Record<string, string> = { [name]: value };
    // For required fields, parse just that field's constraint
    const fieldResult = leadFormSchema.shape[name as keyof typeof leadFormSchema.shape];
    if (!fieldResult) return;

    const result = fieldResult.safeParse(value);
    setErrors((prev) => {
      const next = { ...prev };
      if (result.success) {
        delete next[name];
      } else {
        next[name] = result.error.issues[0]?.message || 'Invalid';
      }
      return next;
    });
  }

  function handleSubmit(formData: FormData) {
    // Client-side validation before submitting
    const raw = {
      businessId: formData.get('businessId') as string,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      zipCode: formData.get('zipCode') as string,
      serviceNeeded: formData.get('serviceNeeded') as string,
      message: formData.get('message') as string,
      honeypot: formData.get('website_url') as string,
    };

    const result = leadFormSchema.safeParse(raw);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    // Clear client errors and submit
    setErrors({});
    formAction(formData);
  }

  function getFieldError(fieldName: string): string | undefined {
    if (errors[fieldName]) return errors[fieldName];
    if (state?.fieldErrors?.[fieldName]) return state.fieldErrors[fieldName][0];
    return undefined;
  }

  function inputClassName(fieldName: string): string {
    const base = 'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1';
    const error = getFieldError(fieldName);
    if (error) {
      return `${base} border-red-400 focus:border-red-400 focus:ring-red-400`;
    }
    return `${base} border-gray-300 focus:border-amber focus:ring-amber`;
  }

  // Success state
  if (state?.success) {
    return (
      <div className="rounded-xl border border-gray-200 border-t-4 border-t-amber bg-warm-white p-6 shadow-md">
        <div className="rounded-lg border border-green-200 bg-green-50 p-6">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-text-heading">Thank you!</h3>
            <p className="mt-2 text-sm text-text-muted">
              {businessName} will receive your request. You should hear back within 1-2 business days.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="quote" className="rounded-xl border border-gray-200 border-t-4 border-t-amber bg-warm-white p-6 shadow-md scroll-mt-28">
      <SiteIcon className="h-8 w-8 text-amber mb-2" />
      <h2 className="text-xl font-bold text-text-heading">Request a Free Quote</h2>
      <p className="mt-1 text-sm text-text-muted">Get a quote from {businessName}</p>

      {state?.error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <form action={handleSubmit} className="mt-6 space-y-4">
        {/* Hidden fields */}
        <input type="hidden" name="businessId" value={businessId} />
        <input type="hidden" name="businessName" value={businessName} />

        {/* Honeypot - LEAD-05 */}
        <div className="absolute opacity-0 pointer-events-none -z-10" aria-hidden="true" tabIndex={-1}>
          <input type="text" name="website_url" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Your Name */}
        <div>
          <label htmlFor="lead-name" className="block text-base font-medium text-text-heading">
            Your Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            id="lead-name"
            className={inputClassName('name')}
            onBlur={(e) => validateField('name', e.target.value)}
          />
          {getFieldError('name') && (
            <p className="mt-1 text-xs text-red-600">{getFieldError('name')}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="lead-email" className="block text-base font-medium text-text-heading">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            id="lead-email"
            className={inputClassName('email')}
            onBlur={(e) => validateField('email', e.target.value)}
          />
          {getFieldError('email') && (
            <p className="mt-1 text-xs text-red-600">{getFieldError('email')}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="lead-phone" className="block text-base font-medium text-text-heading">
            Phone <span className="text-gray-400">(optional)</span>
          </label>
          <input
            type="tel"
            name="phone"
            id="lead-phone"
            placeholder="(555) 123-4567"
            className={inputClassName('phone')}
          />
          {getFieldError('phone') && (
            <p className="mt-1 text-xs text-red-600">{getFieldError('phone')}</p>
          )}
        </div>

        {/* Zip Code */}
        <div>
          <label htmlFor="lead-zip" className="block text-base font-medium text-text-heading">
            Zip Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="zipCode"
            id="lead-zip"
            inputMode="numeric"
            maxLength={10}
            className={inputClassName('zipCode')}
            onBlur={(e) => validateField('zipCode', e.target.value)}
          />
          {getFieldError('zipCode') && (
            <p className="mt-1 text-xs text-red-600">{getFieldError('zipCode')}</p>
          )}
        </div>

        {/* Service Needed */}
        <div>
          <label htmlFor="lead-service" className="block text-base font-medium text-text-heading">
            What do you need? <span className="text-red-500">*</span>
          </label>
          <select
            name="serviceNeeded"
            id="lead-service"
            className={inputClassName('serviceNeeded')}
            onBlur={(e) => validateField('serviceNeeded', e.target.value)}
          >
            <option value="">Select a service...</option>
            {categoryOrder.map((category) => (
              <optgroup key={category} label={category}>
                {grouped[category].map((service) => (
                  <option key={service.id} value={service.name}>
                    {service.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {getFieldError('serviceNeeded') && (
            <p className="mt-1 text-xs text-red-600">{getFieldError('serviceNeeded')}</p>
          )}
        </div>

        {/* Additional Details */}
        <div>
          <label htmlFor="lead-message" className="block text-base font-medium text-text-heading">
            Additional details <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            name="message"
            id="lead-message"
            rows={3}
            maxLength={1000}
            className={inputClassName('message')}
          />
          {getFieldError('message') && (
            <p className="mt-1 text-xs text-red-600">{getFieldError('message')}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-gradient-to-r from-amber to-amber-dark px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? 'Sending...' : 'Request a Quote'}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-text-muted">
        Your information is sent directly to this business. SITE_NAME does not share your data.
      </p>
    </div>
  );
}

import { ShieldCheck, ShieldX } from 'lucide-react';
import { CertificationBadges } from '@/components/ui/CertificationBadge';
import { ServicesByCategory } from '@/components/directory/ServicesByCategory';
import { ContactInfo } from '@/components/directory/ContactInfo';

interface BusinessProfileProps {
  business: {
    name: string;
    description: string;
    certifications: Array<{ name: string; abbreviation: string; organization: string }>;
    yearsInBusiness: number | null;
    insuranceVerified: boolean;
    licenseNumber: string | null;
    serviceAreaMiles: number | null;
    phone: string;
    address: string;
    website: string | null;
    email: string | null;
    cityName: string;
    services: Array<{ id: string; name: string; slug: string; category: string }>;
  };
}

export function BusinessProfile({ business }: BusinessProfileProps) {
  return (
    <div>
      {/* About */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-text-heading">About</h2>
        <p className="mt-2 text-text-body leading-relaxed">
          {business.description}
        </p>
      </section>

      {/* Credentials */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-text-heading">Credentials</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CertificationBadges certifications={business.certifications} />
          </div>
          <div className="flex items-center gap-2">
            {business.insuranceVerified ? (
              <>
                <ShieldCheck className="h-5 w-5 text-green" />
                <span className="text-sm text-text-body">
                  Insurance Verified
                </span>
              </>
            ) : (
              <>
                <ShieldX className="h-5 w-5 text-text-muted" />
                <span className="text-sm text-text-body">
                  Insurance Not Verified
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {business.licenseNumber ? (
              <span className="text-sm text-text-body">
                License #{business.licenseNumber}
              </span>
            ) : (
              <span className="text-sm text-text-muted">
                No License on File
              </span>
            )}
          </div>
          {business.yearsInBusiness && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-body">
                {business.yearsInBusiness}+ Years in Business
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Services Offered */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-text-heading">
          Services Offered
        </h2>
        <div className="mt-3">
          <ServicesByCategory services={business.services} />
        </div>
      </section>

      {/* Service Area */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-text-heading">Service Area</h2>
        <p className="mt-2 text-base text-text-body">
          Serves {business.cityName} and surrounding areas
        </p>
        {business.serviceAreaMiles && (
          <p className="mt-1 text-sm text-text-muted">
            Service radius: {business.serviceAreaMiles} miles
          </p>
        )}
      </section>

      {/* Contact Information */}
      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-text-heading">
          Contact Information
        </h2>
        <div className="mt-3">
          <ContactInfo
            phone={business.phone}
            address={business.address}
            website={business.website}
            email={business.email}
          />
        </div>
      </section>
    </div>
  );
}

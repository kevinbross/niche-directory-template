import { Phone, MapPin, Globe, Mail } from 'lucide-react';
import { formatPhone } from '@/lib/utils';

interface ContactInfoProps {
  phone: string;
  address: string;
  website: string | null;
  email: string | null;
}

export function ContactInfo({ phone, address, website, email }: ContactInfoProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Phone className="h-5 w-5 shrink-0 text-navy" />
        <a
          href={`tel:${phone}`}
          className="text-base font-medium text-text-body hover:text-amber"
        >
          {formatPhone(phone)}
        </a>
      </div>
      <div className="flex items-center gap-3">
        <MapPin className="h-5 w-5 shrink-0 text-navy" />
        <span className="text-base text-text-body">{address}</span>
      </div>
      {website && (
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5 shrink-0 text-navy" />
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-base text-amber hover:underline"
          >
            {new URL(website).hostname}
          </a>
        </div>
      )}
      {email && (
        <div className="flex items-center gap-3">
          <Mail className="h-5 w-5 shrink-0 text-navy" />
          <a
            href={`mailto:${email}`}
            className="text-base text-text-body hover:text-amber"
          >
            {email}
          </a>
        </div>
      )}
    </div>
  );
}

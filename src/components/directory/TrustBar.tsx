import { ShieldCheck, CheckCircle, AlertTriangle } from 'lucide-react';
import { IconContainer } from '@/components/ui/IconContainer';

// TODO: Customize trust signals for your niche

export function TrustBar() {
  return (
    <section className="bg-gradient-to-r from-amber-50 to-white py-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-8 px-4 sm:gap-12">
        {/* Credentials Verified */}
        <div className="flex items-center gap-3 border-r border-gray-200 pr-8">
          <IconContainer size="md">
            <ShieldCheck className="h-6 w-6 text-navy" />
          </IconContainer>
          <div>
            <p className="text-sm font-bold text-text-heading">Credentials Verified</p>
            <p className="text-xs text-text-body">Certification checked</p>
          </div>
        </div>

        {/* License Checked */}
        <div className="flex items-center gap-3 border-r border-gray-200 pr-8">
          <IconContainer size="md">
            <CheckCircle className="h-6 w-6 text-navy" />
          </IconContainer>
          <div>
            <p className="text-sm font-bold text-text-heading">License Checked</p>
            <p className="text-xs text-text-body">State license verified</p>
          </div>
        </div>

        {/* Scam Prevention */}
        <div className="flex items-center gap-3">
          <IconContainer size="md">
            <AlertTriangle className="h-6 w-6 text-navy" />
          </IconContainer>
          <div>
            <p className="text-sm font-bold text-text-heading">Scam Prevention</p>
            <p className="text-xs text-text-body">We flag suspicious listings</p>
          </div>
        </div>
      </div>
    </section>
  );
}

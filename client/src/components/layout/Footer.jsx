import growoWordmark from '../../assets/brand/wordmark-light.svg';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
        <img src={growoWordmark} alt="GrowO" className="h-7 w-auto mx-auto mb-2" />
        <p className="text-xs font-medium text-brand-forest">Grow every day. Go every day.</p>
        <p className="text-xs text-brand-gray mt-2">
          © {new Date().getFullYear()} GrowO. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

interface SiteHeaderProps {
  onApplyClick: () => void;
  hideApplyButton?: boolean;
}

export default function SiteHeader({ onApplyClick, hideApplyButton = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        {/* Desktop layout: single row */}
        <div className="hidden md:flex items-center justify-between h-20">
          <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src="/assets/generated/sr-financial-logo.dim_512x512.png"
              alt="S.R Financial Solutions"
              className="h-12 w-12 object-contain"
            />
            <span className="text-xl font-bold text-foreground">S.R Financial Solutions</span>
          </a>
          
          <div className="flex items-center gap-4">
            {/* Admin Dashboard - tertiary styling */}
            <a
              href="#/admin"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline"
            >
              Admin Dashboard
            </a>
            
            {!hideApplyButton && (
              <>
                <button
                  onClick={onApplyClick}
                  className="px-5 py-2 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors"
                >
                  Free Consultation
                </button>
                <button
                  onClick={onApplyClick}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
                >
                  Apply Now
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile/Tablet layout: stacked rows */}
        <div className="md:hidden py-3">
          <div className="flex items-center justify-between mb-2">
            <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <img
                src="/assets/generated/sr-financial-logo.dim_512x512.png"
                alt="S.R Financial Solutions"
                className="h-10 w-10 object-contain"
              />
              <span className="text-lg font-bold text-foreground">S.R Financial</span>
            </a>
            
            {/* Admin Dashboard - small, subtle */}
            <a
              href="#/admin"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
            >
              Admin
            </a>
          </div>
          
          {!hideApplyButton && (
            <div className="flex items-center gap-2">
              <button
                onClick={onApplyClick}
                className="flex-1 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors"
              >
                Free Consultation
              </button>
              <button
                onClick={onApplyClick}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Apply Now
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

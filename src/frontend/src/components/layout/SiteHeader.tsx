interface SiteHeaderProps {
  onApplyClick: () => void;
  hideApplyButton?: boolean;
}

export default function SiteHeader({ onApplyClick, hideApplyButton = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src="/assets/generated/sr-financial-logo.dim_512x512.png"
              alt="S.R Financial Solutions"
              className="h-12 w-12 object-contain"
            />
            <span className="text-xl font-bold text-foreground">S.R Financial Solutions</span>
          </a>
          
          <div className="flex items-center gap-3">
            <a
              href="#/admin"
              className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Admin
            </a>
            
            {!hideApplyButton && (
              <>
                <button
                  onClick={onApplyClick}
                  className="hidden sm:block px-6 py-2.5 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/80 transition-colors"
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
      </div>
    </header>
  );
}

import { useState, useEffect } from 'react';
import { useCreateLead } from '../../hooks/useQueries';
import { useActor } from '../../hooks/useActor';
import { LoanType } from '../../backend';

export default function LeadCaptureForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    loanType: '' as LoanType | '',
    amount: '',
    message: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { actor, isFetching: actorLoading } = useActor();
  const createLeadMutation = useCreateLead();

  // Clear error state when user starts editing
  useEffect(() => {
    if (createLeadMutation.isError) {
      createLeadMutation.reset();
    }
  }, [formData]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.loanType) {
      newErrors.loanType = 'Please select a loan type';
    }

    // Validate amount if provided
    if (formData.amount && formData.amount.trim()) {
      const amountNum = parseFloat(formData.amount);
      if (isNaN(amountNum) || amountNum < 0) {
        newErrors.amount = 'Please enter a valid amount';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent submission if actor is not ready
    if (!actor || actorLoading) {
      console.warn('[LeadCaptureForm] Submission blocked: Actor not ready');
      return;
    }

    if (!validateForm()) {
      return;
    }

    // Safely convert amount to BigInt
    let amountBigInt: bigint | null = null;
    if (formData.amount && formData.amount.trim()) {
      try {
        const amountNum = parseFloat(formData.amount);
        if (!isNaN(amountNum) && amountNum >= 0) {
          amountBigInt = BigInt(Math.floor(amountNum));
        }
      } catch (error) {
        console.error('Amount conversion error:', error);
        setErrors(prev => ({ ...prev, amount: 'Invalid amount format' }));
        return;
      }
    }

    // Prepare email: convert empty string to null
    const emailValue = formData.email.trim() || null;
    
    // Prepare message: convert empty string to null
    const messageValue = formData.message.trim() || null;

    try {
      console.log('[LeadCaptureForm] Submitting lead with:', {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: emailValue,
        loanType: formData.loanType,
        amount: amountBigInt?.toString() || null,
        message: messageValue
      });

      await createLeadMutation.mutateAsync({
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: emailValue,
        loanType: formData.loanType as LoanType,
        amount: amountBigInt,
        message: messageValue
      });

      setIsSubmitted(true);
      setFormData({
        fullName: '',
        phone: '',
        email: '',
        loanType: '',
        amount: '',
        message: ''
      });
      setErrors({});
    } catch (error) {
      console.error('[LeadCaptureForm] Failed to submit lead:', error);
      // Error is handled by the mutation's onError callback
      // and will be displayed via createLeadMutation.isError
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-card border border-border rounded-xl p-8 shadow-lg text-center space-y-4">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-foreground">Thank You!</h3>
        <p className="text-muted-foreground">
          Your application has been submitted successfully. Our team will contact you shortly to discuss your loan requirements.
        </p>
        <button
          onClick={() => setIsSubmitted(false)}
          className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  const isActorReady = !!actor && !actorLoading;
  const isSubmitDisabled = createLeadMutation.isPending || !isActorReady;

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-8 shadow-lg space-y-6">
      {!isActorReady && (
        <div className="bg-muted/50 border border-border rounded-lg p-3 text-sm text-muted-foreground text-center">
          Initializing form... Please wait a moment.
        </div>
      )}

      {createLeadMutation.isError && (
        <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4 text-sm text-destructive">
          <p className="font-semibold mb-1">Submission Failed</p>
          <p>We couldn't process your application. Please try again or contact us directly at the phone number below.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-foreground mb-2">
            Full Name <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            id="fullName"
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            className={`w-full px-4 py-2.5 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
              errors.fullName ? 'border-destructive' : 'border-border'
            }`}
            placeholder="Enter your full name"
          />
          {errors.fullName && (
            <p className="mt-1 text-sm text-destructive">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
            Phone Number <span className="text-destructive">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            className={`w-full px-4 py-2.5 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
              errors.phone ? 'border-destructive' : 'border-border'
            }`}
            placeholder="+91 XXXXXXXXXX"
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-destructive">{errors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
          Email Address <span className="text-muted-foreground text-xs">(Optional)</span>
        </label>
        <input
          type="email"
          id="email"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="your.email@example.com"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="loanType" className="block text-sm font-medium text-foreground mb-2">
            Loan Type <span className="text-destructive">*</span>
          </label>
          <select
            id="loanType"
            value={formData.loanType}
            onChange={(e) => handleChange('loanType', e.target.value)}
            className={`w-full px-4 py-2.5 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
              errors.loanType ? 'border-destructive' : 'border-border'
            }`}
          >
            <option value="">Select loan type</option>
            <option value={LoanType.personal}>Personal Loan</option>
            <option value={LoanType.business}>Business Loan</option>
            <option value={LoanType.emergency}>Emergency Loan</option>
            <option value={LoanType.debtConsolidation}>Debt Consolidation</option>
          </select>
          {errors.loanType && (
            <p className="mt-1 text-sm text-destructive">{errors.loanType}</p>
          )}
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-foreground mb-2">
            Desired Amount (₹) <span className="text-muted-foreground text-xs">(Optional)</span>
          </label>
          <input
            type="number"
            id="amount"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            className={`w-full px-4 py-2.5 border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
              errors.amount ? 'border-destructive' : 'border-border'
            }`}
            placeholder="50000"
            min="0"
            step="1"
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-destructive">{errors.amount}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
          Additional Message <span className="text-muted-foreground text-xs">(Optional)</span>
        </label>
        <textarea
          id="message"
          value={formData.message}
          onChange={(e) => handleChange('message', e.target.value)}
          rows={4}
          className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          placeholder="Tell us more about your requirements..."
        />
      </div>

      <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground">
        <p>
          By submitting this form, you consent to S.R Financial Solutions contacting you regarding your loan application. 
          Your information will be kept confidential and used only for processing your request.
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitDisabled}
        className="w-full px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {createLeadMutation.isPending ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Submitting...
          </span>
        ) : !isActorReady ? (
          'Loading...'
        ) : (
          'Submit Application'
        )}
      </button>
    </form>
  );
}

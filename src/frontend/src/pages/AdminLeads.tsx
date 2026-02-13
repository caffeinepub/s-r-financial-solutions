import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAllLeads, useUpdateLeadStatus, useIsCallerAdmin } from '../hooks/useQueries';
import { LeadStatus, type Lead } from '../backend';
import LoginButton from '../components/auth/LoginButton';
import SiteHeader from '../components/layout/SiteHeader';
import SiteFooter from '../components/layout/SiteFooter';
import { hasParameter } from '../utils/urlParams';
import { Copy, Check } from 'lucide-react';

export default function AdminLeads() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: isAdminLoading, isFetched: isAdminFetched } = useIsCallerAdmin();
  const { data: leads, isLoading: leadsLoading, error: leadsError } = useGetAllLeads(isAdmin === true);
  const updateStatusMutation = useUpdateLeadStatus();
  const [copiedPrincipal, setCopiedPrincipal] = useState(false);

  const isAuthenticated = !!identity;
  const hasAdminToken = hasParameter('caffeineAdminToken');

  const handleStatusChange = async (leadId: bigint, newStatus: LeadStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id: leadId, status: newStatus });
    } catch (err) {
      console.error('Failed to update lead status:', err);
    }
  };

  const handleCopyPrincipal = async () => {
    if (!identity) return;
    
    const principal = identity.getPrincipal().toString();
    try {
      await navigator.clipboard.writeText(principal);
      setCopiedPrincipal(true);
      setTimeout(() => setCopiedPrincipal(false), 2000);
    } catch (err) {
      console.error('Failed to copy principal:', err);
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatLoanType = (loanType: string) => {
    const types: Record<string, string> = {
      personal: 'Personal Loan',
      business: 'Business Loan',
      emergency: 'Emergency Loan',
      debtConsolidation: 'Debt Consolidation'
    };
    return types[loanType] || loanType;
  };

  const formatStatus = (status: string) => {
    const statuses: Record<string, string> = {
      new_: 'New',
      contacted: 'Contacted',
      closed: 'Closed'
    };
    return statuses[status] || status;
  };

  // Not logged in - show login prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader onApplyClick={() => {}} hideApplyButton />
        <main className="flex-1 flex items-center justify-center bg-secondary/20">
          <div className="max-w-md w-full mx-4">
            <div className="bg-card border border-border rounded-xl p-8 shadow-lg text-center space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">Admin Access Required</h2>
                <p className="text-muted-foreground">
                  Please log in to access the leads management dashboard.
                </p>
              </div>
              <LoginButton />
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  // Logged in but checking admin status
  if (isAdminLoading || !isAdminFetched) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader onApplyClick={() => {}} hideApplyButton />
        <main className="flex-1 flex items-center justify-center bg-secondary/20">
          <div className="max-w-md w-full mx-4">
            <div className="bg-card border border-border rounded-xl p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
              <p className="mt-4 text-muted-foreground">Checking permissions...</p>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  // Logged in but not an admin - show access denied with principal
  if (isAdmin === false) {
    const principal = identity.getPrincipal().toString();
    
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader onApplyClick={() => {}} hideApplyButton />
        <main className="flex-1 flex items-center justify-center bg-secondary/20 py-8">
          <div className="max-w-2xl w-full mx-4">
            <div className="bg-card border border-destructive/50 rounded-xl p-8 shadow-lg space-y-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">Access Denied</h2>
                  <p className="text-muted-foreground">
                    Your Principal is not in the admin allowlist. To gain access, please contact the site administrator and provide them with your Principal ID.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-foreground">
                  Your Principal ID:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={principal}
                    readOnly
                    className="flex-1 px-4 py-2 text-sm bg-muted border border-border rounded-lg text-foreground font-mono"
                  />
                  <button
                    onClick={handleCopyPrincipal}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
                  >
                    {copiedPrincipal ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Share this Principal ID with the site administrator to request admin access.
                </p>
              </div>

              {!hasAdminToken && (
                <div className="bg-muted/50 border border-border rounded-lg p-4 space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Site Owner Setup Note:
                  </p>
                  <p className="text-sm text-muted-foreground">
                    If you are the site owner setting up admin access for the first time, you may need to open this admin page with the <code className="px-1.5 py-0.5 bg-background rounded text-xs font-mono">caffeineAdminToken</code> URL parameter while logged in.
                  </p>
                </div>
              )}

              <div className="flex justify-center pt-2">
                <LoginButton />
              </div>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  // Admin user - show dashboard
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader onApplyClick={() => {}} hideApplyButton />
      
      <main className="flex-1 bg-secondary/20 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Leads Management</h1>
              <p className="text-muted-foreground">View and manage loan application leads</p>
            </div>
            <LoginButton />
          </div>

          {leadsLoading ? (
            <div className="bg-card border border-border rounded-xl p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading leads...</p>
            </div>
          ) : leadsError ? (
            <div className="bg-card border border-destructive/50 rounded-xl p-8 text-center space-y-4">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Error Loading Leads</h3>
                <p className="text-muted-foreground">
                  {leadsError instanceof Error ? leadsError.message : 'An unexpected error occurred'}
                </p>
              </div>
            </div>
          ) : leads && leads.length > 0 ? (
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Date</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Phone</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Loan Type</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Amount</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {leads.map((lead) => (
                      <tr key={lead.id.toString()} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                          {formatDate(lead.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-foreground">
                          {lead.fullName}
                        </td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          <a href={`tel:${lead.phone}`} className="hover:text-primary transition-colors">
                            {lead.phone}
                          </a>
                        </td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          {lead.email ? (
                            <a href={`mailto:${lead.email}`} className="hover:text-primary transition-colors">
                              {lead.email}
                            </a>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          {formatLoanType(lead.loanType)}
                        </td>
                        <td className="px-6 py-4 text-sm text-foreground">
                          {lead.amount ? `₹${lead.amount.toLocaleString()}` : <span className="text-muted-foreground">—</span>}
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                            disabled={updateStatusMutation.isPending}
                            className="px-3 py-1.5 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                          >
                            <option value="new_">{formatStatus('new_')}</option>
                            <option value="contacted">{formatStatus('contacted')}</option>
                            <option value="closed">{formatStatus('closed')}</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No Leads Yet</h3>
              <p className="text-muted-foreground">Lead submissions will appear here.</p>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

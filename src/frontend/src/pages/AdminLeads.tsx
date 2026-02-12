import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAllLeads, useUpdateLeadStatus } from '../hooks/useQueries';
import { LeadStatus, type Lead } from '../backend';
import LoginButton from '../components/auth/LoginButton';
import SiteHeader from '../components/layout/SiteHeader';
import SiteFooter from '../components/layout/SiteFooter';

export default function AdminLeads() {
  const { identity } = useInternetIdentity();
  const { data: leads, isLoading, error, refetch } = useGetAllLeads();
  const updateStatusMutation = useUpdateLeadStatus();

  const isAuthenticated = !!identity;

  const handleStatusChange = async (leadId: bigint, newStatus: LeadStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id: leadId, status: newStatus });
      refetch();
    } catch (err) {
      console.error('Failed to update lead status:', err);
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

  if (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const isUnauthorized = errorMessage.includes('Unauthorized') || errorMessage.includes('admin');

    if (isUnauthorized) {
      return (
        <div className="min-h-screen flex flex-col">
          <SiteHeader onApplyClick={() => {}} hideApplyButton />
          <main className="flex-1 flex items-center justify-center bg-secondary/20">
            <div className="max-w-md w-full mx-4">
              <div className="bg-card border border-destructive/50 rounded-xl p-8 shadow-lg text-center space-y-6">
                <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">Access Denied</h2>
                  <p className="text-muted-foreground mb-4">
                    You do not have permission to access the admin dashboard. Please contact the system administrator.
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
  }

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

          {isLoading ? (
            <div className="bg-card border border-border rounded-xl p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading leads...</p>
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

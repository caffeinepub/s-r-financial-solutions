import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { type Lead, type LeadStatus, type LoanType } from '../backend';
import { logStructuredError } from '../utils/normalizeIcError';

export function useCreateLead() {
  const { actor, isFetching: actorFetching } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      fullName: string;
      phone: string;
      email: string | null;
      loanType: LoanType;
      amount: bigint | null;
      message: string | null;
    }) => {
      if (!actor) {
        const error = new Error('Actor not initialized. Please wait for the connection to be established.');
        logStructuredError('useCreateLead', error);
        throw error;
      }

      if (actorFetching) {
        const error = new Error('Actor is still initializing. Please wait a moment.');
        logStructuredError('useCreateLead', error);
        throw error;
      }

      // Log the data being sent for debugging
      console.log('[useCreateLead] Submitting lead with data:', {
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        loanType: data.loanType,
        amount: data.amount?.toString(),
        message: data.message
      });

      try {
        const result = await actor.createLead(
          data.fullName,
          data.phone,
          data.email,
          data.loanType,
          data.amount,
          data.message
        );
        
        console.log('[useCreateLead] Lead created successfully with ID:', result.toString());
        return result;
      } catch (error) {
        logStructuredError('useCreateLead - actor.createLead', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
    onError: (error) => {
      // Additional top-level error logging
      logStructuredError('useCreateLead - mutation', error);
    }
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
    staleTime: 30000, // Cache for 30 seconds
  });
}

export function useGetAllLeads(enabled: boolean = true) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Lead[]>({
    queryKey: ['leads'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllLeads();
    },
    enabled: !!actor && !actorFetching && enabled,
    retry: false
  });
}

export function useUpdateLeadStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: bigint; status: LeadStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateLeadStatus(data.id, data.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    }
  });
}

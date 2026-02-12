import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { type Lead, type LeadStatus, type LoanType } from '../backend';

export function useCreateLead() {
  const { actor } = useActor();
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
      if (!actor) throw new Error('Actor not available');
      return actor.createLead(
        data.fullName,
        data.phone,
        data.email,
        data.loanType,
        data.amount,
        data.message
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    }
  });
}

export function useGetAllLeads() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Lead[]>({
    queryKey: ['leads'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllLeads();
    },
    enabled: !!actor && !actorFetching,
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

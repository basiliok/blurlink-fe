import { useIsAuthenticated } from '@azure/msal-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../stores/toast.store';
import {
    createBulkLinks,
    createChain,
    updateChain,
    deleteChain,
    deleteSimpleLink,
    getChainsBySpaceId,
    getNotesBySpaceId,
    getLinksByChainId,
    getSpace,
    updateSimpleLink,
} from './services';
import type { Space, Chain, Note, SimpleLink } from '../types/space';

export const useSpace = () => {
    const isAuthenticated = useIsAuthenticated();

    return useQuery<Space[]>({
        queryKey: ['space'],
        queryFn: getSpace,
        enabled: isAuthenticated,
    });
};

export const useChainsBySpaceId = (spaceId?: string) => {
    return useQuery<Chain[]>({
        queryKey: ['chains', spaceId],
        queryFn: () => getChainsBySpaceId(spaceId as string),
        enabled: Boolean(spaceId),
    });
};

export const useNotesBySpaceId = (spaceId?: string) => {
    return useQuery<Note[]>({
        queryKey: ['notes', spaceId],
        queryFn: () => getNotesBySpaceId(spaceId as string),
        enabled: Boolean(spaceId),
    });
};

export const useCreateChain = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: createChain,
        onSuccess: () => {
            toast.success('Group created successfully');
        },
        onError: () => {
            toast.error('Failed to create group');
        },
        onSettled: (_data, _error, { spaceId }) => {
            queryClient.invalidateQueries({ queryKey: ['chains', spaceId] });
        },
    });
};

export const useUpdateChain = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: updateChain,
        onSuccess: () => {
            toast.success('Group updated successfully');
        },
        onError: () => {
            toast.error('Failed to update group');
        },
        onSettled: (_data, _error, { spaceId }) => {
            queryClient.invalidateQueries({ queryKey: ['chains', spaceId] });
        },
    });
};

export const useDeleteChain = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: deleteChain,
        onSuccess: () => {
            toast.success('Group deleted successfully');
        },
        onError: () => {
            toast.error('Failed to delete group');
        },
        onSettled: (_data, _error, { spaceId }) => {
            queryClient.invalidateQueries({ queryKey: ['chains', spaceId] });
        },
    });
};

export const useLinksByChainId = (chainId?: string) => {
    return useQuery<SimpleLink[]>({
        queryKey: ['links', chainId],
        queryFn: () => getLinksByChainId(chainId as string),
        enabled: Boolean(chainId),
    });
};

export const useCreateBulkLinks = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: createBulkLinks,
        onSuccess: () => {
            toast.success('Links created successfully');
        },
        onError: () => {
            toast.error('Failed to create links');
        },
        onSettled: (_data, _error, { chainId }) => {
            queryClient.invalidateQueries({ queryKey: ['links', chainId] });
        },
    });
};

export const useUpdateSimpleLink = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: updateSimpleLink,
        onSuccess: (_data, { chainId }) => {
            toast.success('Link updated successfully');
            queryClient.invalidateQueries({ queryKey: ['links', chainId] });
        },
    });
};

export const useMoveLink = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: updateSimpleLink,
        onSuccess: () => {
            toast.success('Link moved successfully');
        },
        onError: () => {
            toast.error('Failed to move link');
        },
        onSettled: (_data, _error, { chainId, body }) => {
            queryClient.invalidateQueries({ queryKey: ['links', chainId] });
            queryClient.invalidateQueries({ queryKey: ['links', body.groupId] });
        },
    });
};

export const useReorderSimpleLink = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: updateSimpleLink,
        onError: () => {
            toast.error('Failed to reorder link');
        },
        onSettled: (_data, _error, { chainId }) => {
            queryClient.invalidateQueries({ queryKey: ['links', chainId] });
        },
    });
};

export const useDeleteSimpleLink = () => {
    const queryClient = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: deleteSimpleLink,
        onSuccess: (_data, { chainId }) => {
            toast.success('Link deleted successfully');
            queryClient.invalidateQueries({ queryKey: ['links', chainId] });
        },
    });
};

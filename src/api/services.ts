import { api } from '../config/axios';
import type {
    ApiResponse,
    AuthToken,
    Chain,
    CreateBulkLinksParams,
    CreateChainParams,
    UpdateChainParams,
    DeleteChainParams,
    DeleteSimpleLinkParams,
    LoginRequest,
    Note,
    RegisterRequest,
    SimpleLink,
    Space,
    UpdateSimpleLinkParams,
    UserWithoutPassword,
} from '../types';

export const login = async (credentials: LoginRequest): Promise<AuthToken> => {
    const { data } = await api.post<ApiResponse<AuthToken>>('/sign-in', credentials);
    return data.result;
};

export const register = async (request: RegisterRequest): Promise<UserWithoutPassword> => {
    const { data } = await api.post<ApiResponse<UserWithoutPassword>>('/user', request);
    return data.result;
};

export const getSpace = async (): Promise<Space[]> => {
    const { data } = await api.get<Space[]>('/space');
    return data;
};

export const getChainsBySpaceId = async (spaceId: string): Promise<Chain[]> => {
    const { data } = await api.get<Chain[]>(`/space/${spaceId}/group`);
    return data;
};

export const getNotesBySpaceId = async (spaceId: string): Promise<Note[]> => {
    const { data } = await api.get<Note[]>(`/space/${spaceId}/note`);
    return data;
};

export const createChain = async ({ spaceId, body }: CreateChainParams): Promise<Chain> => {
    const { data } = await api.post<Chain>(`/space/${spaceId}/group`, body);
    return data;
};

export const updateChain = async ({ chainId, body }: UpdateChainParams): Promise<Chain> => {
    const { data } = await api.patch<Chain>(`/group/${chainId}`, body);
    return data;
};

export const deleteChain = async ({ chainId }: DeleteChainParams): Promise<void> => {
    await api.delete(`/group/${chainId}`);
};

export const getLinksByChainId = async (chainId: string): Promise<SimpleLink[]> => {
    const { data } = await api.get<SimpleLink[]>(`/group/${chainId}/link`);
    return data;
};

export const createBulkLinks = async ({ chainId, body }: CreateBulkLinksParams): Promise<SimpleLink[]> => {
    const { data } = await api.post<SimpleLink[]>(`/group/${chainId}/link`, body);
    return data;
};

export const updateSimpleLink = async ({ linkId, body }: UpdateSimpleLinkParams): Promise<SimpleLink> => {
    const { data } = await api.patch<SimpleLink>(`/link/${linkId}`, body);
    return data;
};

export const deleteSimpleLink = async ({ linkId }: DeleteSimpleLinkParams): Promise<void> => {
    await api.delete(`/link/${linkId}`);
};

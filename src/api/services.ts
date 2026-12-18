import { api } from '../config/axios';
import type {
    ApiResponse,
    AuthToken,
    BulkSimpleLinksResponse,
    Chain,
    CreateBulkLinksRequest,
    CreateChainRequest,
    UpdateChainParams,
    DeleteChainParams,
    MoveSimpleLinkParams,
    DeleteSimpleLinkParams,
    LinkItem,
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
    const { data } = await api.get<Chain[]>(`/space/${spaceId}/chain`);
    return data;
};

export const getNotesBySpaceId = async (spaceId: string): Promise<Note[]> => {
    const { data } = await api.get<Note[]>(`/space/${spaceId}/note`);
    return data;
};

export const createChain = async (request: CreateChainRequest): Promise<Chain> => {
    const { data } = await api.post<Chain>('/chain', request);
    return data;
};

export const updateChain = async ({ chainId, body }: UpdateChainParams): Promise<Chain> => {
    const { data } = await api.patch<Chain>(`/chain/${chainId}`, body);
    return data;
};

export const deleteChain = async ({ chainId, body }: DeleteChainParams): Promise<void> => {
    await api.delete(`/chain/${chainId}`, { data: body });
};

export const getLinksByChainId = async (spaceId: string, chainId: string): Promise<LinkItem[]> => {
    const { data } = await api.get<LinkItem[]>(`/space/${spaceId}/chain/${chainId}/link`);
    return data;
};

export const createBulkLinks = async (request: CreateBulkLinksRequest): Promise<BulkSimpleLinksResponse> => {
    const { data } = await api.post<BulkSimpleLinksResponse>('/link/simple/bulk', request);
    return data;
};

export const updateSimpleLink = async ({ linkId, body }: UpdateSimpleLinkParams): Promise<SimpleLink> => {
    const { data } = await api.patch<SimpleLink>(`/link/simple/${linkId}`, body);
    return data;
};

export const moveSimpleLink = async ({ linkId, body }: MoveSimpleLinkParams): Promise<SimpleLink> => {
    const { data } = await api.post<SimpleLink>(`/link/simple/${linkId}/move`, body);
    return data;
};

export const deleteSimpleLink = async ({ linkId, body }: DeleteSimpleLinkParams): Promise<void> => {
    await api.delete(`/link/${linkId}`, { data: body });
};

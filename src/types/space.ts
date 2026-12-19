export interface Space {
    id: string;
    userId: string;
    name: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
}

export interface Note {
    id: string;
    spaceId: string;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
}

export interface Chain {
    id: string;
    spaceId: string;
    name: string;
    rank: number;
    width: number;
    linkStyle: 'card' | 'compact' | 'tile';
    isNameVisible: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateChainRequest {
    name: string;
    rank: number;
}

export interface CreateChainParams {
    spaceId: string;
    body: CreateChainRequest;
}

export interface UpdateChainRequest {
    name: string;
}

export interface UpdateChainParams {
    chainId: string;
    spaceId: string;
    body: UpdateChainRequest;
}

export interface DeleteChainParams {
    chainId: string;
    spaceId: string;
}

export interface SimpleLink {
    id: string;
    groupId: string;
    name: string;
    url: string;
    icon: string;
    subIcon: string;
    rank: string;
    createdAt: string;
    updatedAt: string;
}

/**
 * Bulk Simple Link Creation
 */
export interface LinkFormItem {
    name: string;
    url: string;
    icon: string;
}

export interface BulkSimpleLinkItem {
    name: string;
    url: string;
    rank: string;
    icon: string;
    subIcon: string;
}

export interface CreateBulkLinksRequest {
    links: BulkSimpleLinkItem[];
}

export interface CreateBulkLinksParams {
    chainId: string;
    body: CreateBulkLinksRequest;
}

export interface UpdateSimpleLinkRequest {
    name?: string;
    url?: string;
    icon?: string;
    subIcon?: string;
    rank?: string;
    groupId?: string;
}

export interface UpdateSimpleLinkParams {
    linkId: string;
    chainId: string;
    body: UpdateSimpleLinkRequest;
}

export interface DeleteSimpleLinkParams {
    linkId: string;
    chainId: string;
}

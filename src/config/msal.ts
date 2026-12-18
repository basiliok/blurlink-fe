import {
    type AccountInfo,
    BrowserCacheLocation,
    type EventMessage,
    EventType,
    PromptValue,
    PublicClientApplication,
    type RedirectRequest,
    type SilentRequest,
} from '@azure/msal-browser';
import { BLURLINKS_READ_WRITE_SCOPE } from '../constants';
import { env } from './env';

const entraAuthority = `https://${env.VITE_ENTRA_TENANT_SUBDOMAIN}.ciamlogin.com/${env.VITE_ENTRA_TENANT_ID}`;
const apiReadWriteScope = `api://${env.VITE_ENTRA_API_CLIENT_ID}/${BLURLINKS_READ_WRITE_SCOPE}`;

export const msalInstance = new PublicClientApplication({
    auth: {
        clientId: env.VITE_ENTRA_SPA_CLIENT_ID,
        authority: entraAuthority,
        redirectUri: '/redirect',
        postLogoutRedirectUri: '/redirect',
    },
    cache: {
        cacheLocation: BrowserCacheLocation.LocalStorage,
    },
});

export const loginRequest: RedirectRequest = {
    scopes: [],
};

export const signUpRequest: RedirectRequest = {
    ...loginRequest,
    prompt: PromptValue.CREATE,
};

export const apiTokenRequest: SilentRequest = {
    scopes: [apiReadWriteScope],
};

const setSignedInAccountAsActive = (event: EventMessage) => {
    const signedInAccount = event.payload as AccountInfo;
    msalInstance.setActiveAccount(signedInAccount);
};

msalInstance.addEventCallback(setSignedInAccountAsActive, [EventType.LOGIN_SUCCESS]);

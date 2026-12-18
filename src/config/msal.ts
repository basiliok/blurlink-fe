import {
    type AccountInfo,
    BrowserCacheLocation,
    type EventMessage,
    EventType,
    PromptValue,
    PublicClientApplication,
    type RedirectRequest,
} from '@azure/msal-browser';
import { env } from './env';

const entraAuthority = `https://${env.VITE_ENTRA_TENANT_SUBDOMAIN}.ciamlogin.com/${env.VITE_ENTRA_TENANT_ID}`;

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

const setSignedInAccountAsActive = (event: EventMessage) => {
    const signedInAccount = event.payload as AccountInfo;
    msalInstance.setActiveAccount(signedInAccount);
};

msalInstance.addEventCallback(setSignedInAccountAsActive, [EventType.LOGIN_SUCCESS]);

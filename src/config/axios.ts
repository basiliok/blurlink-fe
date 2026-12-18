import { InteractionRequiredAuthError } from '@azure/msal-browser';
import axios from 'axios';
import { env } from './env';
import { apiTokenRequest, msalInstance } from './msal';

export const api = axios.create({
    baseURL: env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

const acquireApiAccessToken = async () => {
    try {
        const authenticationResult = await msalInstance.acquireTokenSilent(apiTokenRequest);
        return authenticationResult.accessToken;
    } catch (error) {
        if (error instanceof InteractionRequiredAuthError) await msalInstance.acquireTokenRedirect(apiTokenRequest);
        throw error;
    }
};

api.interceptors.request.use(async (config) => {
    const accessToken = await acquireApiAccessToken();
    config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
});

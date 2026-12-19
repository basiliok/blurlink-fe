import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { App } from './App.tsx';
import { msalInstance } from './config/msal';
import { queryPersister } from './config/queryPersister';
import { PERSIST_BUSTER, PERSIST_MAX_AGE, STALE_TIME } from './constants';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: STALE_TIME,
            gcTime: PERSIST_MAX_AGE,
        },
    },
});

await msalInstance.initialize();

if (msalInstance.getAllAccounts().length === 0) await queryPersister.removeClient();

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{
                persister: queryPersister,
                maxAge: PERSIST_MAX_AGE,
                buster: PERSIST_BUSTER,
            }}
        >
            <App />
        </PersistQueryClientProvider>
    </StrictMode>,
);

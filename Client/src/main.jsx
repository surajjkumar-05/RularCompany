import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider, LanguageSwitcher } from './context/LanguageContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import router from './router.jsx';
import './index.css';
import { Toaster } from "react-hot-toast"; 

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: false,
    },
  },
});
 
createRoot(document.getElementById('root')).render(
  <StrictMode> 
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
      <AuthProvider>
          
        <Toaster 
          position="top-center" 
          toastOptions={{
            duration: 3000,
            style: {
              background: '#333',
              color: '#fff',
              borderRadius: '10px',
              fontWeight: 'bold',
            },
          }} 
        />
          
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          <RouterProvider router={router} />
        </Suspense>
      </AuthProvider>
      <LanguageSwitcher />
      </LanguageProvider>
    </QueryClientProvider>
  </StrictMode>,
);
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase-client';

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    // Handle the OAuth callback or OTP verification
    const handleAuthCallback = async () => {
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error during auth callback:', error);
        router.push('/login?error=Authentication failed');
        return;
      }
      
      if (data.session) {
        // Check if the user's email is from the Thapar domain
        const email = data.session.user.email;
        if (email && !email.endsWith('@thapar.edu')) {
          // Sign out if not a Thapar email
          await supabase.auth.signOut();
          router.push('/login?error=Please use your Thapar University email (@thapar.edu)');
          return;
        }
        
        // Redirect to dashboard on successful authentication
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      <p className="ml-3 text-indigo-600">Completing authentication...</p>
    </div>
  );
}

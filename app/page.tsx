'use client';

import React from 'react';
import { authClient } from '@/lib/auth/client';
import NotebookPage from './notebook/page';
import LandingPage from './landing/page';

export default function Home() {
  const { data: session, isPending } = authClient.useSession();

  // Show neutral dark background during initial auth state verification
  if (isPending) {
    return <div className="min-h-screen bg-[#000000]" />;
  }

  // Render Notebook Canvas for logged-in users, Landing Page for guests
  return session?.user ? <NotebookPage /> : <LandingPage />;
}

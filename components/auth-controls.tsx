'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export function AuthControls() {
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    try {
      const supabase = createSupabaseBrowserClient();
      supabase.auth.getUser().then(({ data, error: userError }) => {
        if (!active) return;
        if (userError) {
          setError(userError.message);
          return;
        }
        setEmail(data.user?.email ?? null);
      });
    } catch (clientError) {
      if (clientError instanceof Error) {
        setError(clientError.message);
      }
    }

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <Button variant="outline">Auth 설정 필요</Button>;
  }

  if (!email) {
    return (
      <Link href="/auth">
        <Button variant="outline">Login</Button>
      </Link>
    );
  }

  return <Button variant="outline">{email}</Button>;
}

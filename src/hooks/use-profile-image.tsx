/**
 * ============================================================================
 * HOOK DE PERFIL DE USUÁRIO - IMPLEMENTAÇÃO TEMPORÁRIA
 * ============================================================================
 * 
 * TODO: [BACKEND-INTEGRATION] Este hook usa localStorage como persistência temporária
 * 
 * IMPLEMENTAÇÃO ATUAL (Mock):
 * - Dados salvos no navegador (localStorage)
 * - Foto em base64 (limite de ~5MB por navegador)
 * - Sem sincronização entre dispositivos
 * - Dados perdidos ao limpar cache
 * 
 * IMPLEMENTAÇÃO FUTURA (Supabase):
 * 1. Autenticação: supabase.auth.getUser() para obter ID do usuário
 * 
 * 2. Tabela 'profiles':
 *    CREATE TABLE profiles (
 *      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 *      first_name TEXT,
 *      last_name TEXT,
 *      avatar_url TEXT,
 *      created_at TIMESTAMP DEFAULT NOW(),
 *      updated_at TIMESTAMP DEFAULT NOW()
 *    );
 * 
 * 3. Storage bucket 'profile-images':
 *    - RLS: usuário só acessa suas próprias imagens
 *    - Public: false (apenas autenticados)
 * 
 * 4. Endpoints necessários:
 *    - GET /api/profile → fetch profile data
 *    - PATCH /api/profile → update profile
 *    - POST /api/profile/upload-avatar → upload image to storage
 * 
 * 5. RLS Policies:
 *    - SELECT: users can view own profile
 *    - UPDATE: users can update own profile
 *    - INSERT: auto-create on user signup (trigger)
 * 
 * 6. Sincronização em tempo real:
 *    - Usar supabase.from('profiles').on('UPDATE', ...) para real-time sync
 *    - Remover eventos customizados do window
 * 
 * ============================================================================
 */

import { useState, useEffect } from 'react';

interface ProfileImageData {
  url: string;
  firstName: string;
  lastName: string;
  initials: string;
}

export const useProfileImage = (userType: 'admin' | 'system-admin' | 'user') => {
  const [profileImage, setProfileImage] = useState<string>('');
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [updateTrigger, setUpdateTrigger] = useState(0);
  
  // Dados mock baseados no tipo de usuário
  const getUserData = (): ProfileImageData => {
    const getInitials = (first: string, last: string) => {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
    };

    if (userType === 'system-admin') {
      const first = firstName || 'System';
      const last = lastName || 'Administrator';
      return {
        url: profileImage,
        firstName: first,
        lastName: last,
        initials: getInitials(first, last)
      };
    }
    if (userType === 'admin') {
      const first = firstName || 'Administrator';
      const last = lastName || '';
      return {
        url: profileImage,
        firstName: first,
        lastName: last,
        initials: getInitials(first, last || 'Admin')
      };
    }
    const first = firstName || 'João';
    const last = lastName || 'Silva';
    return {
      url: profileImage,
      firstName: first,
      lastName: last,
      initials: getInitials(first, last)
    };
  };

  const updateProfileImage = (newImageUrl: string) => {
    setProfileImage(newImageUrl);
    setUpdateTrigger(prev => prev + 1);
    // TODO: [BACKEND-INTEGRATION] Substituir por: await supabase.storage.from('profile-images').upload()
    localStorage.setItem(`profile-image-${userType}`, newImageUrl);
    
    window.dispatchEvent(new CustomEvent('profileImageUpdated', { 
      detail: { userType, imageUrl: newImageUrl } 
    }));
  };

  const updateProfile = (first: string, last: string, imageUrl?: string) => {
    setFirstName(first);
    setLastName(last);
    if (imageUrl !== undefined) {
      setProfileImage(imageUrl);
      // TODO: [BACKEND-INTEGRATION] Substituir por: await supabase.storage.from('profile-images').upload()
      localStorage.setItem(`profile-image-${userType}`, imageUrl);
    }
    setUpdateTrigger(prev => prev + 1);
    
    // TODO: [BACKEND-INTEGRATION] Substituir por: await supabase.from('profiles').update({ first_name, last_name })
    localStorage.setItem(`profile-firstname-${userType}`, first);
    localStorage.setItem(`profile-lastname-${userType}`, last);
    
    window.dispatchEvent(new CustomEvent('profileUpdated', { 
      detail: { userType, firstName: first, lastName: last, imageUrl } 
    }));
  };

  // Carregar dados salvos ao inicializar
  // TODO: [BACKEND-INTEGRATION] Substituir por: const { data } = await supabase.from('profiles').select().single()
  useEffect(() => {
    const savedImage = localStorage.getItem(`profile-image-${userType}`);
    const savedFirstName = localStorage.getItem(`profile-firstname-${userType}`);
    const savedLastName = localStorage.getItem(`profile-lastname-${userType}`);
    
    if (savedImage) setProfileImage(savedImage);
    if (savedFirstName) setFirstName(savedFirstName);
    if (savedLastName) setLastName(savedLastName);
  }, [userType]);

  // Escutar eventos de atualização
  useEffect(() => {
    const handleImageUpdate = (event: CustomEvent) => {
      if (event.detail.userType === userType) {
        setProfileImage(event.detail.imageUrl);
        setUpdateTrigger(prev => prev + 1);
      }
    };

    const handleProfileUpdate = (event: CustomEvent) => {
      if (event.detail.userType === userType) {
        setFirstName(event.detail.firstName);
        setLastName(event.detail.lastName);
        if (event.detail.imageUrl) {
          setProfileImage(event.detail.imageUrl);
        }
        setUpdateTrigger(prev => prev + 1);
      }
    };

    window.addEventListener('profileImageUpdated', handleImageUpdate as EventListener);
    window.addEventListener('profileUpdated', handleProfileUpdate as EventListener);
    
    return () => {
      window.removeEventListener('profileImageUpdated', handleImageUpdate as EventListener);
      window.removeEventListener('profileUpdated', handleProfileUpdate as EventListener);
    };
  }, [userType]);

  return {
    ...getUserData(),
    updateProfileImage,
    updateProfile,
    updateTrigger
  };
};
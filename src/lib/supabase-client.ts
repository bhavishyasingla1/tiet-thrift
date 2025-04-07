// This file sets up the Supabase client with authentication listeners
// and provides utility functions for working with Supabase

import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/supabase';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Set up auth state change listener
export const initSupabaseAuth = (callback: (session: any) => void) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
      callback(session);
    }
  });

  return () => {
    subscription.unsubscribe();
  };
};

// Helper function to check if email is from Thapar domain
export const isThaparEmail = (email: string) => {
  return email.endsWith('@thapar.edu');
};

// Storage helpers
export const getPublicUrl = (bucket: string, path: string) => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

// Database helpers
export const fetchUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  return { data, error };
};

export const updateUserProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);
  
  return { data, error };
};

export const fetchListings = async (filters?: any) => {
  let query = supabase
    .from('listings')
    .select('*')
    .lt('expires_at', new Date().toISOString());
  
  if (filters?.category) {
    query = query.eq('category', filters.category);
  }
  
  if (filters?.minPrice !== undefined) {
    query = query.gte('price', filters.minPrice);
  }
  
  if (filters?.maxPrice !== undefined) {
    query = query.lte('price', filters.maxPrice);
  }
  
  if (filters?.tags && filters.tags.length > 0) {
    query = query.contains('tags', filters.tags);
  }
  
  if (filters?.search) {
    query = query.ilike('title', `%${filters.search}%`);
  }
  
  const { data, error } = await query;
  return { data, error };
};

export const fetchListingById = async (id: string) => {
  const { data, error } = await supabase
    .from('listings')
    .select('*, profiles(*)')
    .eq('id', id)
    .single();
  
  return { data, error };
};

export const fetchUserListings = async (userId: string) => {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('user_id', userId);
  
  return { data, error };
};

export const createListing = async (listing: any) => {
  const { data, error } = await supabase
    .from('listings')
    .insert(listing)
    .select()
    .single();
  
  return { data, error };
};

export const updateListing = async (id: string, updates: any) => {
  const { data, error } = await supabase
    .from('listings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  return { data, error };
};

export const deleteListing = async (id: string) => {
  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('id', id);
  
  return { error };
};

export const uploadImage = async (file: File, userId: string) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('listing-images')
    .upload(fileName, file);
  
  if (error) {
    return { error };
  }
  
  const url = getPublicUrl('listing-images', fileName);
  return { data: url, error: null };
};

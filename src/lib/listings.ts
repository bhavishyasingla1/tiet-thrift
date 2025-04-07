import { supabase } from '@/lib/supabase';
import { Listing } from '@/types';

export async function createListing(listing: Omit<Listing, 'id' | 'created_at' | 'expires_at'>) {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + 30);
  
  const { data, error } = await supabase
    .from('listings')
    .insert({
      ...listing,
      created_at: new Date().toISOString(),
      expires_at: expiryDate.toISOString()
    })
    .select()
    .single();
  
  return { data, error };
}

export async function getListings(filters?: {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string[];
}) {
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
  
  const { data, error } = await query;
  return { data, error };
}

export async function getListingById(id: string) {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', id)
    .single();
  
  return { data, error };
}

export async function getListingsByUserId(userId: string) {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('user_id', userId)
    .lt('expires_at', new Date().toISOString());
  
  return { data, error };
}

export async function updateListing(id: string, updates: Partial<Omit<Listing, 'id' | 'created_at' | 'expires_at'>>) {
  const { data, error } = await supabase
    .from('listings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  return { data, error };
}

export async function deleteListing(id: string) {
  const { error } = await supabase
    .from('listings')
    .delete()
    .eq('id', id);
  
  return { error };
}

export async function uploadListingImage(file: File, userId: string) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('listing-images')
    .upload(fileName, file);
  
  if (error) {
    return { error };
  }
  
  const { data: { publicUrl } } = supabase.storage
    .from('listing-images')
    .getPublicUrl(fileName);
  
  return { data: publicUrl, error: null };
}

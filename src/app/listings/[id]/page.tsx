'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/auth-context';
import { fetchListingById, deleteListing, fetchUserProfile } from '@/lib/supabase-client';
import { Listing, User } from '@/types';

export default function ListingDetail({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [seller, setSeller] = useState<User | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch listing data
        const { data: listingData, error: listingError } = await fetchListingById(params.id);
        
        if (listingError) {
          throw new Error(`Failed to fetch listing: ${listingError.message}`);
        }
        
        if (!listingData) {
          throw new Error('Listing not found');
        }
        
        setListing(listingData);
        
        // Fetch seller profile
        const { data: sellerData, error: sellerError } = await fetchUserProfile(listingData.user_id);
        
        if (sellerError) {
          throw new Error(`Failed to fetch seller profile: ${sellerError.message}`);
        }
        
        if (!sellerData) {
          throw new Error('Seller profile not found');
        }
        
        setSeller(sellerData);
        
      } catch (err) {
        console.error(err);
        setError('Failed to load listing details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [params.id]);

  const handleDelete = async () => {
    if (!listing || !user || user.id !== listing.user_id) {
      return;
    }
    
    if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }
    
    try {
      setIsDeleting(true);
      const { error: deleteError } = await deleteListing(listing.id);
      
      if (deleteError) {
        throw new Error(`Failed to delete listing: ${deleteError.message}`);
      }
      
      router.push('/dashboard');
      
    } catch (err) {
      console.error(err);
      setError('Failed to delete listing. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatWhatsAppMessage = () => {
    if (!listing) return '';
    
    const message = `Hi, I'm interested in your listing "${listing.title}" for ₹${listing.price} on Tiet Thrift. Is it still available?`;
    return encodeURIComponent(message);
  };

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </>
    );
  }

  if (error || !listing || !seller) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <svg className="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            {error || "Listing not found"}
          </h1>
          <Link href="/listings" className="mt-4 text-indigo-600 hover:text-indigo-500">
            Back to listings
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-white">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8">
            {/* Image gallery */}
            <div className="flex flex-col-reverse">
              <div className="aspect-h-1 aspect-w-1 w-full">
                {listing.image_urls && listing.image_urls.length > 0 ? (
                  <img
                    src={listing.image_urls[activeImage]}
                    alt={listing.title}
                    className="h-full w-full object-cover object-center sm:rounded-lg"
                  />
                ) : (
                  <div className="h-96 w-full bg-gray-100 flex items-center justify-center sm:rounded-lg">
                    <svg className="h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              {listing.image_urls && listing.image_urls.length > 1 && (
                <div className="mx-auto mt-6 hidden w-full max-w-2xl sm:block lg:max-w-none">
                  <div className="grid grid-cols-4 gap-6">
                    {listing.image_urls.map((url, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={`relative flex h-24 cursor-pointer items-center justify-center rounded-md bg-white text-sm font-medium uppercase text-gray-900 hover:bg-gray-50 ${
                          activeImage === i ? 'ring-2 ring-indigo-500 ring-offset-2' : 'ring-1 ring-gray-200'
                        }`}
                      >
                        <span className="sr-only">Image {i + 1}</span>
                        <img
                          src={url}
                          alt=""
                          className="h-full w-full object-cover object-center"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Listing details */}
            <div className="mt-10 px-4 sm:mt-16 sm:px-0 lg:mt-0">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">{listing.title}</h1>
              
              <div className="mt-3">
                <h2 className="sr-only">Listing information</h2>
                <p className="text-3xl tracking-tight text-gray-900">₹{listing.price}</p>
              </div>

              <div className="mt-3">
                <div className="flex items-center">
                  <div className="flex items-center">
                    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                      {listing.quality}
                    </span>
                  </div>
                  <div className="ml-4 border-l border-gray-300 pl-4">
                    <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                      {listing.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="sr-only">Description</h3>
                <div className="space-y-6 text-base text-gray-700">
                  <p>{listing.description}</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center">
                  <h4 className="text-sm font-medium text-gray-900">Tags:</h4>
                  <div className="ml-2 flex flex-wrap gap-2">
                    {listing.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center">
                  <h4 className="text-sm font-medium text-gray-900">Listed:</h4>
                  <p className="ml-2 text-sm text-gray-500">
                    {new Date(listing.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="mt-1 flex items-center">
                  <h4 className="text-sm font-medium text-gray-900">Expires:</h4>
                  <p className="ml-2 text-sm text-gray-500">
                    {new Date(listing.expires_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-200 pt-6">
                <h3 className="text-sm font-medium text-gray-900">Seller Information</h3>
                <div className="mt-3 flex items-center">
                  <div className="h-10 w-10 flex-shrink-0 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-indigo-800 font-medium">{seller.name.charAt(0)}</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{seller.name}</p>
                    <p className="text-sm text-gray-500">{seller.bio || 'No bio provided'}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <Link
                    href={`/profile/${seller.id}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    View seller profile and other listings
                  </Link>
                </div>
              </div>

              <div className="mt-6">
                {user && user.id === listing.user_id ? (
                  <div className="mt-10 flex space-x-4">
                    <Link
                      href={`/listings/edit/${listing.id}`}
                      className="flex max-w-xs flex-1 items-center justify-center rounded-md border border-transparent bg-indigo-600 px-8 py-3 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-50 sm:w-full"
                    >
                      Edit Listing
                    </Link>
                    <button
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="flex max-w-xs flex-1 items-center justify-center rounded-md border border-transparent bg-red-600 px-8 py-3 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-50 sm:w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDeleting ? 'Deleting...' : 'Delete Listing'}
                    </button>
                  </div>
                ) : (
                  <div className="mt-10 flex">
                    <a
                      href={`https://wa.me/?text=${formatWhatsAppMessage()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex max-w-xs flex-1 items-center justify-center rounded-md border border-transparent bg-green-600 px-8 py-3 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-50 sm:w-full"
                    >
                      <svg className="mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      Contact via WhatsApp
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      </>
    );
  }

  if (error || !listing || !seller) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <svg className="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            {error || "Listing not found"}
          </h1>
          <Link href="/listings" className="mt-4 text-indigo-600 hover:text-indigo-500">
            Back to listings
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-white">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8">
            {/* Image gallery */}
            <div className="flex flex-col-reverse">
              <div className="aspect-h-1 aspect-w-1 w-full">
                {listing.image_urls && listing.image_urls.length > 0 ? (
                  <img
                    src={listing.image_urls[activeImage]}
                    alt={listing.title}
                    className="h-full w-full object-cover object-center sm:rounded-lg"
                  />
                ) : (
                  <div className="h-96 w-full bg-gray-100 flex items-center justify-center sm:rounded-lg">
                    <svg className="h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              {listing.image_urls && listing.image_urls.length > 1 && (
                <div className="mx-auto mt-6 hidden w-full max-w-2xl sm:block lg:max-w-none">
                  <div className="grid grid-cols-4 gap-6">
                    {listing.image_urls.map((url, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={`relative flex h-24 cursor-pointer items-center justify-center rounded-md bg-white text-sm font-medium uppercase text-gray-900 hover:bg-gray-50 ${
                          activeImage === i ? 'ring-2 ring-indigo-500 ring-offset-2' : 'ring-1 ring-gray-200'
                        }`}
                      >
                        <span className="sr-only">Image {i + 1}</span>
                        <img
                          src={url}
                          alt=""
                          className="h-full w-full object-cover object-center"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Listing details */}
            <div className="mt-10 px-4 sm:mt-16 sm:px-0 lg:mt-0">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">{listing.title}</h1>
              
              <div className="mt-3">
                <h2 className="sr-only">Listing information</h2>
                <p className="text-3xl tracking-tight text-gray-900">₹{listing.price}</p>
              </div>

              <div className="mt-3">
                <div className="flex items-center">
                  <div className="flex items-center">
                    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                      {listing.quality}
                    </span>
                  </div>
                  <div className="ml-4 border-l border-gray-300 pl-4">
                    <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                      {listing.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="sr-only">Description</h3>
                <div className="space-y-6 text-base text-gray-700">
                  <p>{listing.description}</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center">
                  <h4 className="text-sm font-medium text-gray-900">Tags:</h4>
                  <div className="ml-2 flex flex-wrap gap-2">
                    {listing.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-center">
                  <h4 className="text-sm font-medium text-gray-900">Listed:</h4>
                  <p className="ml-2 text-sm text-gray-500">
                    {new Date(listing.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="mt-1 flex items-center">
                  <h4 className="text-sm font-medium text-gray-900">Expires:</h4>
                  <p className="ml-2 text-sm text-gray-500">
                    {new Date(listing.expires_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-200 pt-6">
                <h3 className="text-sm font-medium text-gray-900">Seller Information</h3>
                <div className="mt-3 flex items-center">
                  <div className="h-10 w-10 flex-shrink-0 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-indigo-800 font-medium">{seller.name.charAt(0)}</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{seller.name}</p>
                    <p className="text-sm text-gray-500">{seller.bio || 'No bio provided'}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <Link
                    href={`/profile/${seller.id}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    View seller profile and other listings
                  </Link>
                </div>
              </div>

              <div className="mt-6">
                <div className="mt-10 flex">
                  <a
                    href={`https://wa.me/?text=${formatWhatsAppMessage()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex max-w-xs flex-1 items-center justify-center rounded-md border border-transparent bg-green-600 px-8 py-3 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-50 sm:w-full"
                  >
                    <svg className="mr-2 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Contact via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

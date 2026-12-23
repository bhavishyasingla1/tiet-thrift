'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import Navbar from '@/components/Navbar';
import { fetchListingById, updateListing, uploadImage } from '@/lib/supabase-client';

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quality, setQuality] = useState('Like New');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);

  const qualityOptions = ['Like New', 'Good', 'Fair'];
  const categoryOptions = [
    'Books',
    'Electronics',
    'Furniture',
    'Clothing',
    'Stationery',
    'Sports',
    'Other',
  ];

  useEffect(() => {
    // Redirect if not logged in
    if (!authLoading && !user) {
      router.push('/login?error=You must be logged in to edit a listing');
      return;
    }

    const fetchListing = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await fetchListingById(id);
        
        if (error) {
          throw new Error(`Failed to fetch listing: ${error.message}`);
        }
        
        if (!data) {
          throw new Error('Listing not found');
        }
        
        // Check if the user is the owner of the listing
        if (user && data.user_id !== user.id) {
          router.push('/listings?error=You can only edit your own listings');
          return;
        }
        
        // Set form data
        setTitle(data.title);
        setDescription(data.description);
        setPrice(data.price.toString());
        setQuality(data.quality);
        setCategory(data.category);
        setTags(data.tags.join(', '));
        setExistingImages(data.image_urls || []);
        
      } catch (err) {
        console.error(err);
        setError('Failed to load listing. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchListing();
    }
  }, [user, authLoading, router, id]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    
    const files = e.target.files;
    if (!files) return;
    
    // Limit to 3 images total (existing + new)
    if (existingImages.length + newImages.length + files.length > 3) {
      setError('You can only have up to 3 images total');
      return;
    }
    
    const updatedNewImages = [...newImages];
    const updatedImagePreviewUrls = [...imagePreviewUrls];
    
    Array.from(files).forEach(file => {
      updatedNewImages.push(file);
      updatedImagePreviewUrls.push(URL.createObjectURL(file));
    });
    
    setNewImages(updatedNewImages);
    setImagePreviewUrls(updatedImagePreviewUrls);
  };

  const removeExistingImage = (index: number) => {
    const updatedExistingImages = [...existingImages];
    updatedExistingImages.splice(index, 1);
    setExistingImages(updatedExistingImages);
  };

  const removeNewImage = (index: number) => {
    const updatedNewImages = [...newImages];
    const updatedImagePreviewUrls = [...imagePreviewUrls];
    
    updatedNewImages.splice(index, 1);
    URL.revokeObjectURL(updatedImagePreviewUrls[index]);
    updatedImagePreviewUrls.splice(index, 1);
    
    setNewImages(updatedNewImages);
    setImagePreviewUrls(updatedImagePreviewUrls);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    // Basic validation
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    
    if (!description.trim()) {
      setError('Description is required');
      return;
    }
    
    if (!price || isNaN(Number(price)) || Number(price) <= 0) {
      setError('Please enter a valid price');
      return;
    }
    
    if (!category) {
      setError('Please select a category');
      return;
    }

    if (!user) {
      setError('You must be logged in to edit a listing');
      return;
    }
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      // Upload new images to Supabase storage
      const newImageUrls: string[] = [];
      
      for (const image of newImages) {
        const { data: imageUrl, error: uploadError } = await uploadImage(image, user.id);
        
        if (uploadError) {
          throw new Error(`Failed to upload image: ${uploadError.message}`);
        }
        
        if (imageUrl) {
          newImageUrls.push(imageUrl);
        }
      }
      
      // Combine existing and new image URLs
      const allImageUrls = [...existingImages, ...newImageUrls];
      
      // Parse tags
      const tagList = tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)
        .slice(0, 5); // Limit to 5 tags
      
      // Update listing in Supabase
      const { data, error: listingError } = await updateListing(id, {
        title,
        description,
        price: Number(price),
        quality,
        category,
        tags: tagList,
        image_urls: allImageUrls,
      });
      
      if (listingError) {
        throw new Error(`Failed to update listing: ${listingError.message}`);
      }
      
      // Redirect to the listing page
      router.push(`/listings/${id}`);
      
    } catch (err) {
      setError('An error occurred while updating your listing. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-white">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
          <div className="space-y-10 divide-y divide-gray-900/10">
            <div className="grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-3">
              <div className="px-4 sm:px-0">
                <h2 className="text-base font-semibold leading-7 text-gray-900">Edit Listing</h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Update your listing information.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl md:col-span-2">
                {error && (
                  <div className="m-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
                    <span className="block sm:inline">{error}</span>
                  </div>
                )}
                
                <div className="px-4 py-6 sm:p-8">
                  <div className="grid max-w-2xl grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                    <div className="sm:col-span-4">
                      <label htmlFor="title" className="block text-sm font-medium leading-6 text-gray-900">
                        Title
                      </label>
                      <div className="mt-2">
                        <input
                          type="text"
                          name="title"
                          id="title"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>

                    <div className="col-span-full">
                      <label htmlFor="description" className="block text-sm font-medium leading-6 text-gray-900">
                        Description
                      </label>
                      <div className="mt-2">
                        <textarea
                          id="description"
                          name="description"
                          rows={3}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="price" className="block text-sm font-medium leading-6 text-gray-900">
                        Price (₹)
                      </label>
                      <div className="mt-2">
                        <input
                          type="number"
                          name="price"
                          id="price"
                          min="0"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="quality" className="block text-sm font-medium leading-6 text-gray-900">
                        Quality
                      </label>
                      <div className="mt-2">
                        <select
                          id="quality"
                          name="quality"
                          value={quality}
                          onChange={(e) => setQuality(e.target.value)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        >
                          {qualityOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="category" className="block text-sm font-medium leading-6 text-gray-900">
                        Category
                      </label>
                      <div className="mt-2">
                        <select
                          id="category"
                          name="category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        >
                          <option value="">Select a category</option>
                          {categoryOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="sm:col-span-4">
                      <label htmlFor="tags" className="block text-sm font-medium leading-6 text-gray-900">
                        Tags (comma separated, max 5)
                      </label>
                      <div className="mt-2">
                        <input
                          type="text"
                          name="tags"
                          id="tags"
                          value={tags}
                          onChange={(e) => setTags(e.target.value)}
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>

                    <div className="col-span-full">
                      <label className="block text-sm font-medium leading-6 text-gray-900">
                        Current Images
                      </label>
                      {existingImages.length > 0 ? (
                        <div className="mt-2 grid grid-cols-3 gap-4">
                          {existingImages.map((url, index) => (
                            <div key={`existing-${index}`} className="relative">
                              <img
                                src={url}
                                alt={`Image ${index + 1}`}
                                className="h-24 w-24 object-cover rounded-md"
                              />
                              <button
                                type="button"
                                onClick={() => removeExistingImage(index)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                              >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-gray-500">No images currently uploaded.</p>
                      )}

                      <label className="block text-sm font-medium leading-6 text-gray-900 mt-6">
                        Add New Images (max 3 total)
                      </label>
                      <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                        <div className="text-center">
                          <svg className="mx-auto h-12 w-12 text-gray-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" />
                          </svg>
                          <div className="mt-4 flex text-sm leading-6 text-gray-600">
                            <label
                              htmlFor="file-upload"
                              className="relative cursor-pointer rounded-md bg-white font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500"
                            >
                              <span>Upload images</span>
                              <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                accept="image/*"
                                multiple
                                className="sr-only"
                                onChange={handleImageChange}
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs leading-5 text-gray-600">PNG, JPG, GIF up to 5MB each</p>
                        </div>
                      </div>
                      
                      {imagePreviewUrls.length > 0 && (
                        <div className="mt-4 grid grid-cols-3 gap-4">
                          {imagePreviewUrls.map((url, index) => (
                            <div key={`new-${index}`} className="relative">
                              <img
                                src={url}
                                alt={`New Preview ${index + 1}`}
                                className="h-24 w-24 object-cover rounded-md"
                              />
                              <button
                                type="button"
                                onClick={() => removeNewImage(index)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                              >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-x-6 border-t border-gray-900/10 px-4 py-4 sm:px-8">
                  <button
                    type="button"
                    onClick={() => router.push(`/listings/${id}`)}
                    className="text-sm font-semibold leading-6 text-gray-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

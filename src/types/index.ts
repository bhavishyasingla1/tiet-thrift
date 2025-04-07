export type User = {
  id: string;
  name: string;
  email: string;
  bio?: string;
  username?: string;
};

export type Listing = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  quality: 'Like New' | 'Good' | 'Fair';
  tags: string[];
  category: string;
  image_urls: string[];
  created_at: string;
  expires_at: string;
};

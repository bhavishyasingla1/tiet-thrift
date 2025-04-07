# Tiet Thrift

A student-led platform for buying and selling secondhand goods within Thapar University. Reduce waste, save money, and connect with your campus community.

## Features

- **Google Authentication**: Secure login with @thapar.edu email domain restriction
- **Email OTP Fallback**: Alternative authentication method with email verification
- **Listing Management**: Create, edit, and delete listings with image uploads
- **Search & Filters**: Find items by category, price range, and tags
- **User Dashboard**: Manage your profile and listings
- **WhatsApp Integration**: Contact sellers directly with pre-filled messages
- **Responsive Design**: Works on all devices from mobile to desktop

## Tech Stack

- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Backend**: Supabase (Authentication, Database, Storage)
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Vercel account (for deployment)

### Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment

This project is configured for easy deployment on Vercel.

## License

This project is licensed under the MIT License.

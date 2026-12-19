# Gee Innovixus - Academic Project Consultancy Platform



A comprehensive web application for academic project consultancy and research publication services, built with Next.js 16.4.6, MongoDB, and modern web technologies.

## Run on this Windows PC

Double-click **START-WINDOWS.cmd** or run the following in PowerShell.

```powershell
cd F:\Gee-Innovixus-Verified
npm.cmd run start:local
```

Wait for Ready, then open the [homepage](http://127.0.0.1:4301) or [sign in](http://127.0.0.1:4301/auth/signin).
Keep the terminal open. Press Ctrl+C to stop the website.
Keep `F:\geeinnovixus-main` in place for the existing database.

See [daily startup](START-HERE.txt), [Windows setup](docs/WINDOWS-SETUP.md) and [WhatsApp setup](docs/WHATSAPP_SETUP.md).

## 🚀 Features

### Public Website

- **Modern Homepage** with animated statistics and service showcase
- **Project Gallery** with advanced filtering and search
- **Service Pages** for different consultancy offerings
- **Contact Forms** with inquiry management
- **Blog System** for content marketing
- **Testimonials** with approval workflow

### Admin Portal

- **Dashboard** with analytics and KPIs
- **Project Management** with CRUD operations
- **Order Management** with status tracking
- **Excel Import** for bulk data management
- **User Management** with role-based access
- **Content Management** for all website content

### Technical Features

- **Authentication** with NextAuth.js
- **File Storage** with Tigris S3
- **Analytics** with Firebase and Vercel
- **Real-time Updates** with WebSocket support
- **Responsive Design** with Tailwind CSS
- **SEO Optimized** with meta tags and structured data

## 🛠️ Technology Stack

### Frontend

- **Next.js 16.4.6** with App Router
- **React 19** with hooks and context
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **NextUI** for UI components
- **Lucide React** for icons

### Backend

- **Next.js API Routes** for serverless functions
- **MongoDB** with Mongoose ODM
- **NextAuth.js** for authentication
- **Joi/Yup** for validation
- **Multer** for file uploads

### Storage & Analytics

- **Tigris S3** for file storage
- **Firebase Analytics** for user behavior
- **Vercel Analytics** for performance
- **Cloudinary** for image optimization

### Development Tools

- **ESLint** for code linting
- **Prettier** for code formatting
- **TypeScript** for type safety
- **Git** for version control

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 24.x** (required by the project and used for Vercel deployments)
- **npm** or **yarn** or **pnpm**
- **MongoDB** (local or Atlas)
- **Git**

## 🚀 Getting Started on a Fresh Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gee-innovations
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment Setup

Copy the environment template to the ignored local environment file and configure
your local MongoDB URI, a unique NextAuth secret, and private admin credentials:

```bash
cp env.example .env.local
```

Use a local MongoDB instance and the dedicated development database:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/geeinnovixus_dev
NEXTAUTH_SECRET=<unique-local-secret>
NEXTAUTH_URL=http://localhost:3000
ADMIN_EMAIL=<your-private-admin-email>
ADMIN_PASSWORD=<your-private-password-at-least-12-characters>
```

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are developer-supplied provisioning inputs. Do not
commit `.env.local` or paste its values into client-side code. Google and other
third-party sign-in are not enabled. Admin accounts can only be created by the local
provisioning script; the script hashes the password, never prints it, and refuses to
run if any admin already exists.

### 4. Provision the single admin account

Start MongoDB locally, then explicitly create the admin:

```bash
npm run provision:admin
```

For an existing administrator, edit `ADMIN_EMAIL` and `ADMIN_PASSWORD` in
`.env.local`, then run `npm run update:admin` with MongoDB running. This
updates the same account and invalidates its previous login sessions.
See [START-HERE.txt](START-HERE.txt) for Windows launch and setup instructions.

### Seed local content

After provisioning the admin, optionally set `SEED_GALLERY_IMAGE_URL_1` and
`SEED_GALLERY_IMAGE_URL_2` in `.env.local` to publicly viewable Google Drive file
links. Then run:

```bash
npm run seed:content
```

This command inserts sample Research, Projects, Services, and Learning Hub records,
plus Gallery examples when public Drive links are configured. It is restricted to the
local `geeinnovixus_dev` database, seeds only empty collections, and skips collections
that already contain records. Replace sample captions and details with accurate content
before publishing.

Run the production build and server:

```bash
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
Sign in at `/auth/signin` with the credentials configured in your ignored `.env.local`.
For development, use `npm run dev` instead of `npm start`.

## Project structure

```text
Gee-Innovixus-Verified/
  START-WINDOWS.cmd    Windows launcher
  START-HERE.txt       Daily startup instructions
  src/
    app/               Pages, layouts and styles
      page.js          Homepage
      admin/           Admin portal
      api/             Server endpoints
      auth/            Sign-in pages
      learning-hub/    Learning Hub pages
      projects/        Project catalogue
    components/        Shared interface components
    data/              Application data files
    hooks/             React hooks
    lib/               Shared logic and integrations
    models/            Database models
    proxy.js           Next.js request proxy
  public/              Static assets
  scripts/             Startup, admin and data utilities
  apps-script/         Certificate generator
  tests/               Node.js tests
  docs/                Setup guides
  specs/               Feature specifications
  package.json         Commands and dependencies
  package-lock.json    Locked dependency versions
  next.config.mjs      Next.js configuration
  env.example          Configuration template
  .env.local           Private local configuration
```

Next.js generates `.next/` and npm installs dependencies in `node_modules/`.

## 🔧 Configuration

### Database Models

The application includes comprehensive MongoDB models:

- **User**: Authentication and user management
- **Project**: Academic project listings
- **Service**: Service offerings
- **Order**: Order management
- **Testimonial**: Client reviews
- **Blog**: Content management
- **Inquiry**: Contact form submissions

### API Routes

- `/api/projects` - Project CRUD operations
- `/api/services` - Service management
- `/api/contact` - Contact form handling
- `/api/testimonials` - Testimonial management
- `/api/upload` - File upload handling
- `/api/admin/excel-import` - Bulk data import

### Authentication

The application uses NextAuth.js with:

- **Credentials Provider** for email/password
- **Google Provider** for OAuth
- **Role-based Access Control** (Admin, Client, Editor)
- **Protected Routes** with middleware

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Environment Variables for Production

Ensure all environment variables are configured in your deployment platform:

- Database connection strings
- Authentication secrets
- File storage credentials
- Email service configuration
- Analytics keys

## 📊 Analytics Setup

### Firebase Analytics

1. Create a Firebase project
2. Enable Analytics
3. Add your domain to authorized domains
4. Configure the Firebase config in your environment

### Vercel Analytics

Analytics are automatically enabled when deployed on Vercel.

## 🔒 Security Features

- **CSRF Protection** with NextAuth.js
- **Input Validation** with Joi schemas
- **File Upload Security** with type and size validation
- **Rate Limiting** on API routes
- **Environment Variable Protection**
- **SQL Injection Prevention** with Mongoose

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
node --test --watch

# Run tests with coverage
node --test --experimental-test-coverage
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@geeinnovixus.com or create an issue in the repository.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- MongoDB for the database solution
- Vercel for hosting and deployment
- All the open-source contributors

---

**Gee Innovixus** - Transforming ideas into groundbreaking solutions with cutting-edge technology.
# Certificate generation setup

Certificate generation requires MongoDB and a deployed Google Apps Script web
app. The script source is in `apps-script/certificate-generator.gs`.

1. Create a Google Docs certificate template with these exact placeholders:
   `{{studentName}}`, `{{domain}}`, `{{duration}}`, `{{startDate}}`,
   `{{endDate}}`, `{{issuedAt}}`, `{{provider}}`, `{{certificateId}}`, and
   `{{certificateUrl}}` (the public verification page link).
2. In the Apps Script project, set Script Properties for
   `CERTIFICATE_TEMPLATE_ID` and `CERTIFICATE_FOLDER_ID`.
3. Deploy the script as a Web App that executes as the script owner. Copy its
   deployment URL into `CERTIFICATE_APPS_SCRIPT_URL` in the Next.js server
   environment.
4. Redeploy the Apps Script version after code changes. Generated PDFs are
   created in the configured Drive folder and shared with anyone who has the
   link; the returned URL is stored with the certificate record in MongoDB.

The public verification endpoint is `GET /api/certificates?id=<certificateId>`.
The creation endpoint is admin-only: `POST /api/certificates`.

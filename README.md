This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## AWS Cognito Configuration (Admin Access)

This project uses AWS Cognito for **admin-only** authentication. This is a restricted admin portal.

### Setting up Admin Authentication

1. **Create a Cognito User Pool** in the AWS Console:
   - Go to AWS Cognito Console
   - Create a new User Pool
   - Enable email authentication
   - Configure password policies as needed

2. **Create a User Pool Client**:
   - In your User Pool, create a new App Client
   - Enable authentication flows (Authorization code flow, etc.)
   - Note the Client ID

3. **Create an Admin User**:
   - In your User Pool, create a new user
   - Set the email and temporary password
   - **Important**: This user will be your admin user for the portal

4. **Configure Environment Variables**:
   Create a `.env.local` file in the project root with the following content:

```env
# AWS Cognito Configuration (Your Configured Values)
NEXT_PUBLIC_COGNITO_USER_POOL_ID=us-east-1_2Q6sf693Y
NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID=18d26gogpndqfuakri36q56d5b
NEXT_PUBLIC_AWS_REGION=us-east-1

# Encryption Key (generate a secure 64-character hex key)
# Use: openssl rand -hex 32 (on macOS/Linux) or generate online
ENCRYPTION_KEY=your-64-character-hex-key-here
```

**Your Cognito Configuration is Ready!**
- ✅ User Pool ID: `us-east-1_2Q6sf693Y`
- ✅ Client ID: `18d26gogpndqfuakri36q56d5b`
- ✅ Region: `us-east-1`

**Note**: Your Cognito credentials are already configured in the project! The application is ready to use with your AWS Cognito User Pool.

5. **Create Admin User in AWS Cognito** (Required Next Step):
   - Go to: https://console.aws.amazon.com/cognito/v2/idp/user-pools?region=us-east-1
   - Select your User Pool: `us-east-1_2Q6sf693Y`
   - Create a new user with admin email and password
   - Verify the user via email

6. **Test Admin Login**:
   - Use the admin email and password you created in Cognito
   - The application will authenticate against your real AWS Cognito User Pool
   - The portal will redirect to admin-only sections

### Admin Portal Features
- ✅ Restricted admin access only
- ✅ Secure AWS Cognito authentication
- ✅ Admin-specific UI indicators
- ✅ Protected routes with middleware validation

**Note**: This portal is designed exclusively for authorized administrators. Regular users should not have access to this system.

## AWS Amplify Deployment (Dev Branch Auto-Deployment)

This project is configured for automatic deployment to AWS Amplify when commits are pushed to the `dev` branch.

### Setting up Auto-Deployment

1. **Create an AWS Amplify Application**:
   - Go to the AWS Amplify Console
   - Click "New app" > "Host web app"
   - Connect your GitHub repository
   - Select the `dev` branch for auto-deployment

2. **Configure Repository Secrets**:
   Add the following secrets to your GitHub repository (Settings > Secrets and variables > Actions):

   ```bash
   # AWS Credentials (required for deployment)
   AWS_ACCESS_KEY_ID=your-access-key-id
   AWS_SECRET_ACCESS_KEY=your-secret-access-key
   AWS_REGION=us-east-1

   # Amplify Configuration (required)
   AMPLIFY_APP_ID=your-amplify-app-id
   ```

   **Note**: Environment variables (Cognito settings, encryption key) are configured directly in the AWS Amplify console, not as repository secrets.

3. **Configure Build Settings in Amplify**:
   - Build command: `npm run build`
   - Base directory: `/` (root)
   - Environment variables: Set the following in the Amplify console:
     - `NEXT_PUBLIC_COGNITO_USER_POOL_ID`
     - `NEXT_PUBLIC_COGNITO_USER_POOL_CLIENT_ID`
     - `NEXT_PUBLIC_AWS_REGION`
     - `ENCRYPTION_KEY` (for sensitive data encryption)

### Deployment Process

- **Trigger**: Pushes to the `dev` branch automatically trigger deployment
- **Build**: Amplify runs `npm ci` and `npm run build` using the configuration in `amplify.yml`
- **Deploy**: The built application is deployed to the development environment
- **URL**: Access your app at `https://dev.{app-id}.amplifyapp.com`

### Manual Deployment

You can also trigger deployment manually:
- Go to the Actions tab in GitHub
- Select the "Deploy to AWS Amplify (Dev Branch)" workflow
- Click "Run workflow"

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# Team Members Management Setup

## Database Migration

Run these commands to set up the team members table:

```bash
# Generate Prisma client with the new TeamMember model
npx prisma generate

# Create and apply the migration
npx prisma migrate dev --name add_team_members

# Or if using production
npx prisma migrate deploy
```

## Admin Panel Access

After running the migration, access the team members management at:

```
Dashboard > Admin > Site Settings > Team Members tab
```

## Features

- ✅ Add new team members with name, role, and image
- ✅ Edit existing team members
- ✅ Delete team members
- ✅ Reorder team members (using the order field)
- ✅ Toggle active/inactive status
- ✅ Upload images via URL
- ✅ Integrated into Site Settings panel

## API Endpoints

- `GET /api/team-members` - Fetch all team members
- `GET /api/team-members?activeOnly=true` - Fetch only active members
- `POST /api/team-members` - Create a new team member (admin only)
- `PUT /api/team-members/[id]` - Update a team member (admin only)
- `DELETE /api/team-members/[id]` - Delete a team member (admin only)

## Database Schema

```prisma
model TeamMember {
  id        String   @id @default(cuid())
  name      String
  role      String
  image     String?
  order     Int      @default(0)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([order])
  @@index([isActive])
}
```

## Usage

1. Run the migration commands above
2. Log in as an admin user
3. Navigate to Dashboard > Admin > Site Settings
4. Click on the "Team Members" tab
5. Add your team members with their details
6. The `/people` page will automatically display active team members

## Notes

- Only admin users can manage team members
- The people page shows only active team members
- Team members are ordered by the `order` field (ascending)
- Images are stored as URLs (you can use Cloudinary or any image hosting service)
- Team members management is integrated into the Site Settings panel for easier access

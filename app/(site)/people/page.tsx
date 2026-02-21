import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
  title: 'Our People | Nodesail',
  description: 'Meet the people behind Nodesail',
};

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string | null;
}

async function getTeamMembers(): Promise<TeamMember[]> {
  try {
    // Check if the teamMember table exists by attempting to query it
    const teamMembers = await prisma.teamMember.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        name: true,
        role: true,
        image: true,
      },
    });
    return teamMembers;
  } catch (error) {
    console.error('Error fetching team members:', error);
    // Return empty array if table doesn't exist yet
    return [];
  }
}

export default async function PeoplePage() {
  const teamMembers = await getTeamMembers();
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'rgb(var(--bg-color))' }}>
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-24 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
          {/* Left: Text Content */}
          <div>
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 md:mb-6 leading-tight dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]"
            >
              Meet the people behind Nodesail
            </h1>
            
            <p 
              className="text-base md:text-lg lg:text-xl leading-relaxed mb-6 md:mb-8 dark:text-[rgba(var(--cloud-white),0.85)] text-[rgba(var(--deep-sea),0.85)]"
            >
              We're on a mission to help build a better internet!
            </p>
            
            <button 
              className="px-6 md:px-8 py-2.5 md:py-3 text-sm md:text-base font-medium rounded-lg transition-all hover:brightness-110"
              style={{ 
                backgroundColor: 'rgb(var(--primary))',
                color: 'white'
              }}
            >
              Join our team
            </button>
          </div>

          {/* Right: Team Image - Hidden on mobile */}
          <div className="hidden lg:block relative w-56 mx-auto lg:w-80">
            <img 
              src="https://res.cloudinary.com/dyja9on0d/image/upload/v1771269882/13327419_21Z_2103.w023.n001.159B.p1.159_pj6mhs.svg"
              alt="Team collaboration"
              className="w-full h-auto rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* Team Grid */}
      <section className="container mx-auto px-4 py-8 md:py-12 pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 lg:gap-8">
            {teamMembers.map((member) => (
              <div key={member.id} className="group max-w-[180px] mx-auto">
                {/* Profile Image */}
                <div 
                  className="relative aspect-square overflow-hidden rounded-lg mb-2 md:mb-3"
                  style={{ backgroundColor: 'rgba(var(--primary), 0.08)' }}
                >
                  {member.image ? (
                    <img 
                      src={member.image} 
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg 
                        className="w-12 h-12 md:w-16 md:h-16 dark:text-[rgba(var(--cloud-white),0.3)] text-[rgba(var(--deep-sea),0.3)]" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Member Name */}
                <h3 
                  className="text-center text-xs md:text-sm lg:text-base font-semibold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]"
                >
                  {member.name}
                </h3>
                
                {/* Member Role */}
                <p 
                  className="text-center text-[10px] md:text-xs lg:text-sm mt-0.5 md:mt-1 dark:text-[rgba(var(--cloud-white),0.6)] text-[rgba(var(--deep-sea),0.6)]"
                >
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

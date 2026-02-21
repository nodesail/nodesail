import { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'Our Team | Nodesail',
  description: 'Meet the people behind Nodesail',
};

interface TeamMember {
  id: string;
  name: string;
  image: string;
}

const teamMembers: TeamMember[] = [
  { id: '1', name: 'Matthew', image: '/team/matthew.jpg' },
  { id: '2', name: 'Lee', image: '/team/lee.jpg' },
  { id: '3', name: 'Michelle', image: '/team/michelle.jpg' },
  { id: '4', name: 'Justin', image: '/team/justin.jpg' },
  { id: '5', name: 'Jerome', image: '/team/jerome.jpg' },
  { id: '6', name: 'Jez', image: '/team/jez.jpg' },
  { id: '7', name: 'Alex', image: '/team/alex.jpg' },
  { id: '8', name: 'David', image: '/team/david.jpg' },
  { id: '9', name: 'Chris', image: '/team/chris.jpg' },
  { id: '10', name: 'Sam', image: '/team/sam.jpg' },
  { id: '11', name: 'Taylor', image: '/team/taylor.jpg' },
  { id: '12', name: 'Jordan', image: '/team/jordan.jpg' },
];

export default function TeamPage() {
  return (
    <div className="min-h-screen relative">
      <div 
        className="absolute inset-0 w-full h-full"
        style={{ 
          backgroundColor: 'rgb(var(--bg-color))'
        }}
      />
      
      <div className="relative z-10">
        {/* Hero Section */}
        <section className="container mx-auto px-4 pt-16 pb-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            {/* Left: Text Content */}
            <div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight font-display dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                Meet the people behind <span className="bg-gradient-text">Nodesail</span>
              </h1>
              
              <p className="text-lg md:text-xl leading-relaxed dark:text-[rgba(var(--cloud-white),0.85)] text-[rgba(var(--deep-sea),0.85)] mb-8">
                We're on a mission to help build a better internet!
              </p>
              
              <button 
                className="btn btn-primary px-8 py-3 text-base font-medium rounded-lg"
                style={{ 
                  backgroundColor: 'rgb(var(--container-orange))',
                  color: 'white'
                }}
              >
                Join our team
              </button>
            </div>

            {/* Right: Team Image */}
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[rgba(var(--primary),0.1)] to-[rgba(var(--secondary),0.1)]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center dark:text-[rgba(var(--cloud-white),0.5)] text-[rgba(var(--deep-sea),0.5)]">
                  <svg className="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p className="text-sm">Team photo placeholder</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Grid */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="group"
                >
                  {/* Profile Image */}
                  <div className="relative aspect-square overflow-hidden rounded-lg mb-3 bg-[rgba(var(--primary),0.05)]">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg className="w-16 h-16 dark:text-[rgba(var(--cloud-white),0.3)] text-[rgba(var(--deep-sea),0.3)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  </div>

                  {/* Member Name */}
                  <h3 className="text-center text-sm md:text-base font-semibold dark:text-[rgb(var(--cloud-white))] text-[rgb(var(--deep-sea))]">
                    {member.name}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import React from 'react';
import LandingLayout from '@/components/layout/LandingLayout';
import SiteFooter from '@/components/layout/SiteFooter';
import GymAsuraHero from './_sections/GymAsuraHero';
import GymAsuraFeatures from './_sections/GymAsuraFeatures';
import GymAsuraCTA from './_sections/GymAsuraCTA';

export default function GymAsuraPage() {
    return (
        <div data-theme="plum" className="bg-black">
            <GymAsuraHero />
            <GymAsuraFeatures />
            <GymAsuraCTA />
            <SiteFooter />
        </div>
    );
}

GymAsuraPage.layout = (page) => <LandingLayout {...page.props}>{page}</LandingLayout>;

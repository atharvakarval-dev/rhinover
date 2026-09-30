import React, { ReactNode } from "react";
import { Text } from "@/components/common/text";
import Link from "next/link";
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { useAuthLayout } from "@/hooks/components/common/useAuthLayout";
import { Spinner } from "../ui/spinner";
import CrowdCanvas from "@/components/landing/CrowdCanvas";
import { Users, TrendingUp, BarChart3 } from "lucide-react";

interface IProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  footerText?: string;
  footerLink: string;
  footerLinkLabel: string;
}

export const authLayoutData = [
  {
    icon: Users,
    title: 'Manage',
    description: 'Keep your team on the same page. Delegate Task effectively.',
  },
  {
    icon: BarChart3,
    title: 'Grow',
    description: 'Manage clients efficiently. Provide Support with ease and precision.',
  },
  {
    icon: TrendingUp,
    title: 'Scale',
    description: 'Take your company to the next level. Grow your revenue constantly.',
  },
];

export const AuthLayout = ({ children, title, subtitle, footerText, footerLink, footerLinkLabel }: IProps) => {
    const { isLoading } = useAuthLayout();
    
    if(isLoading) return <Spinner variant="center" />;

    return (
        <div className="h-screen w-full bg-background">
            <div className="h-full grid grid-cols-3">
            <div className='flex flex-col bg-cream-warm relative overflow-hidden border-r border-charcoal-100'>
                <div className={'flex items-center justify-center p-8 gap-3 relative z-10'}>
                    <div className="flex aspect-square size-12 items-center justify-center text-primary-foreground">
                        <Image src={'/logo-4.png'} alt="Rhinover Logo" width={48} height={48} className="object-contain shrink-0" />
                    </div>
                    <div className="flex items-center">
                        <span className="text-2xl font-semibold tracking-tight text-spruce-900">Rhinover</span>
                    </div>
                </div>
                <div className='flex flex-1 flex-col justify-center gap-12 px-10 relative z-10 pb-20'>
                    {authLayoutData.map((e) => (
                        <div key={e.title} className="flex items-start gap-5">
                            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-verdant-300 text-spruce-900 shadow-sm flex-shrink-0 mt-1">
                                <e.icon className="w-6 h-6" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-lg font-semibold text-spruce-900 mb-1">
                                    {e.title}
                                </h3>
                                <p className="text-sm text-spruce-600 leading-relaxed">
                                    {e.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Spacer to push text up and give room for CrowdCanvas to shine at bottom */}
                <div className="w-full h-32 relative z-10" />
                
                {/* Background Crowd Canvas */}
                <div className="absolute inset-x-0 bottom-0 h-[65vh] z-0 pointer-events-none [mask-image:linear-gradient(to_bottom,transparent_0%,black_40%)]">
                    <CrowdCanvas src="https://cdn.21st.dev/assets/localized/abdb8990a7bef8c2f5af3e45f0a3c969c4b0603fba8be92e81347de4ea4e1ed7.png" />
                </div>
            </div>
            <div className="col-span-2 grid grid-cols-4">
                <div className='col-start-2 col-span-2 flex flex-col justify-center'>
                    <div>
                        <div className="flex flex-col mb-6 justify-center gap-3">
                            <Text variant="heading">{title}</Text>
                            <Text>{subtitle}</Text>
                        </div>
                        {children}
                        <div className="flex items-center justify-center mt-5 text-muted-foreground">
                            <Text>{footerText}</Text>
                            <Link href={footerLink} className="ml-1">
                                <Text color='primary'>
                                    {footerLinkLabel}
                                </Text>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
    )
}

export default AuthLayout;

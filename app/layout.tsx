import type {Metadata,Viewport} from 'next';
import { Funnel_Display, Funnel_Sans } from 'next/font/google';
import { profile } from '@/content/profile';
import { SmoothScroll } from '@/components/SmoothScroll';
import { DEFAULT_THEME, themeScript } from '@/lib/themes';
import './globals.css';
const display = Funnel_Display({ subsets: ['latin'], variable: '--display' });
const sans = Funnel_Sans({ subsets: ['latin'], variable: '--sans' });
const root='https://torrayz-editorial.vercel.app';
const title = `${profile.name} (${profile.nickname}) | ${profile.role}`;
export const metadata:Metadata={
 metadataBase:new URL(root),
 title:{default:title,template:'%s | Torrayz'},
 description:profile.headline,
 authors:[{name:profile.name,url:profile.github}],
 keywords:[profile.name,profile.nickname,'AI Application Engineer','LLM Integration','Full-Stack Engineer','Next.js','TypeScript','Python'],
 openGraph:{title,description:profile.headline,url:root,type:'website'},
 icons:{icon:'/favicon.svg'},
 robots:{index:true,follow:true}
};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#101830'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id" data-theme={DEFAULT_THEME} suppressHydrationWarning className={`${display.variable} ${sans.variable}`}><body><script dangerouslySetInnerHTML={{__html:themeScript}} /><SmoothScroll />{children}</body></html>}

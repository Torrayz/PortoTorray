import type {Metadata,Viewport} from 'next';
import { profile } from '@/content/profile';
import './globals.css';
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
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#0a0e18'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>}

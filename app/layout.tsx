import type {Metadata,Viewport} from 'next';
import localFont from 'next/font/local';
import { profile } from '@/content/profile';
import './globals.css';
const archivo = localFont({ src: '../public/fonts/archivo.woff2', weight: '100 900', declarations: [{ prop: 'font-stretch', value: '62% 125%' }], variable: '--archivo', fallback: ['Arial', 'sans-serif'] });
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
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#b9bcbc'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id" className={archivo.variable}><body>{children}</body></html>}

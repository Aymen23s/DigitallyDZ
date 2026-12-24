import '@fontsource-variable/outfit'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/noto-sans-arabic'
import './ui.css'
import type {Metadata} from 'next'
export const metadata:Metadata={title:'Digitally DZ — Abonnements numériques en Algérie',description:'Comparez les formules de streaming, de création et d’intelligence artificielle. Retrouvez vos abonnements en dinars algériens.',icons:{icon:'/mark.svg'},robots:{index:false,follow:false}}
export default function Root({children}:{children:React.ReactNode}){return <html lang="fr" suppressHydrationWarning><head><script src="/appearance.js" defer></script></head><body>{children}</body></html>}

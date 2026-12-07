import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon(props: ImgHTMLAttributes<Element>) {
    return <img {...props} src="/favicon.svg" alt="Logo ETAPE" />;
}

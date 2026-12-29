import "./style.css";
export const metadata = { title: "PaperTrail" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

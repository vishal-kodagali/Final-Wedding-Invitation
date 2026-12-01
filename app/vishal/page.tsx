import Invitation from "../Invitation";

export const metadata = {
  title: "Vishal & Sahana — Wedding Invitation",
  openGraph: {
    title: "Vishal & Sahana — Wedding Invitation",
    description: "A little surprise awaits you. Tap to unfold your invitation.",
    url: "https://final-wedding-invitation-three.vercel.app/vishal",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return <Invitation bride={false} />;
}

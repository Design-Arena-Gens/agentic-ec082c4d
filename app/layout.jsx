export const metadata = {
  title: "Cinematic Surveillance Scene",
  description:
    "Low-angle cinematic shot through a grainy surveillance lens, clinical chamber, scientists, CRT glow, and a girl with galaxies in her eyes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}


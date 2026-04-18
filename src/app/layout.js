import "./globals.css";

export const metadata = {
  title: "Fitness Tracker | 2nd Innings Challenge",
  description: "Stay consistent with your fitness goals through tracking, motivation, and adaptive suggestions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

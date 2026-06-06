// app/page.tsx - Demo Theme Page (to be replaced with actual game)
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Theme Toggle */}
      <ThemeToggle />
      
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6">
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Plinko Lab
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Provably-Fair Plinko Game with Deterministic Outcomes
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" className="shadow-md">
              Play Now
            </Button>
            <Button size="lg" variant="outline">
              Verify Round
            </Button>
          </div>
        </div>

        {/* Font Demo Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-20">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-sans">Sans Serif</CardTitle>
              <CardDescription>Montserrat - Clean & Modern</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-sans">
                The quick brown fox jumps over the lazy dog. 1234567890
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-serif">Serif</CardTitle>
              <CardDescription>Lora - Elegant & Readable</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-serif">
                The quick brown fox jumps over the lazy dog. 1234567890
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-mono">Monospace</CardTitle>
              <CardDescription>Space Mono - Technical & Precise</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-mono">
                The quick brown fox jumps over the lazy dog. 1234567890
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-20 text-center">
          <h2 className="text-3xl font-bold mb-8">Features</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "Provably Fair", desc: "Verify every round with SHA256" },
              { title: "12 Rows", desc: "Classic Plinko experience" },
              { title: "Deterministic", desc: "Same inputs = same outcomes" },
              { title: "Open Source", desc: "Fully transparent code" },
            ].map((feature, i) => (
              <Card key={i} className="shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* Status Badge */}
        <div className="mt-20 text-center pb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Theme System Ready • Dark/Light Mode • Fonts Loaded
          </div>
        </div>
      </div>
    </main>
  );
}
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  Key, 
  Dumbbell, 
  LifeBuoy, 
  Zap, 
  LockOpen, 
  Map, 
  MapPin, 
  Users, 
  Handshake,
  CheckCircle2
} from 'lucide-react';

interface LandingViewProps {
  onGetStarted: () => void;
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

export function LandingView({ onGetStarted }: LandingViewProps) {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-20 pb-32 px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10" />
        <div className="absolute top-[20%] right-[-10%] w-72 h-72 bg-mint/10 rounded-full blur-3xl -z-10" />
        
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="w-full max-w-3xl z-10">
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-2 mb-8">
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center font-black italic text-xl shadow-lg">A</div>
            <span className="font-black text-2xl tracking-tight text-primary">AasPaas</span>
          </motion.div>
          
          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 mb-6 leading-[1.1]">
            Drop a pin. <br className="hidden md:block"/>
            <span className="text-primary">Get help.</span> That's it.
          </motion.h1>
          
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect with neighbors nearby. Solve problems instantly.
          </motion.p>
          
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <Button size="lg" className="h-14 px-8 text-lg font-bold rounded-full shadow-xl shadow-primary/20 w-full sm:w-auto hover:scale-105 transition-transform" onClick={onGetStarted}>
              Open AasPaas Now
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold rounded-full w-full sm:w-auto bg-background/50 backdrop-blur-sm hover:bg-muted/50" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              See How It Works
            </Button>
          </motion.div>

          {/* Scrolling Indicator / Divider */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 1 }}
            className="mt-16 flex flex-col items-center justify-center text-slate-400 gap-3"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Live Map Preview</span>
            <div className="w-px h-12 bg-gradient-to-b from-slate-300 to-transparent" />
          </motion.div>
        </motion.div>

        {/* Hero Mockup */}
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
          className="mt-20 w-full max-w-md relative mx-auto"
        >
          {/* Phone Frame */}
          <div className="relative mx-auto border-[8px] border-slate-900 rounded-[3rem] h-[600px] w-full max-w-[300px] bg-slate-50 shadow-2xl overflow-hidden">
            {/* Dynamic CSS Mockup of Map View */}
            <div className="absolute inset-0 bg-[#e5e7eb] flex flex-col">
              {/* Fake Map Background (Grid pattern) */}
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
              
              {/* Fake Map Pins */}
              <motion.div 
                animate={{ y: [0, -5, 0] }} 
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }} 
                className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2"
              >
                <div className="w-8 h-8 rounded-full bg-red-500 shadow-lg border-2 border-white flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </motion.div>
              
              <div className="absolute top-[30%] left-[20%] w-6 h-6 rounded-full bg-primary shadow-lg border-2 border-white opacity-80" />
              <div className="absolute top-[60%] left-[70%] w-6 h-6 rounded-full bg-amber-500 shadow-lg border-2 border-white opacity-80" />

              {/* Fake Bottom Sheet */}
              <div className="absolute bottom-0 left-0 right-0 h-48 bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-5 flex flex-col gap-4">
                <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-2" />
                <div className="h-6 w-3/4 bg-slate-200 rounded-md" />
                <div className="h-4 w-1/2 bg-slate-100 rounded-md" />
                <div className="mt-auto h-12 w-full bg-primary rounded-xl flex items-center justify-center text-white font-bold text-sm">
                  I can help
                </div>
              </div>
            </div>
          </div>
          {/* Floating UI Elements */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="absolute top-20 -left-12 sm:-left-20 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 z-20"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Found help!</p>
              <p className="text-xs text-slate-500">2 mins ago</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. PROBLEM SECTION (Ultra-compact Banner) */}
      <section className="py-6 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-slate-500 text-sm font-bold uppercase tracking-widest">
           <span className="text-slate-400 hidden md:block">Perfect For</span>
           <div className="flex flex-wrap justify-center gap-6 md:gap-12">
             <span className="flex items-center gap-2"><Key className="w-4 h-4 text-amber-500" /> Lost Keys</span>
             <span className="flex items-center gap-2"><Dumbbell className="w-4 h-4 text-blue-500" /> Moving Help</span>
             <span className="flex items-center gap-2"><LifeBuoy className="w-4 h-4 text-rose-500" /> Quick Favors</span>
             <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> Instant Help</span>
           </div>
        </div>
      </section>

      {/* 3. SOLUTION SECTION (How It Works) */}
      <section id="how-it-works" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">How AasPaas Works</h2>
        </div>

        <div className="space-y-24 relative">
          {/* Vertical connecting line */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-slate-100 -translate-x-1/2 z-0" />

          {[
            {
              step: 1,
              title: "Drop Your Request",
              desc: "Tell us what you need help with. Add a photo. Share your location. No signup required.",
              icon: MapPin,
              mockup: (
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-5 w-full max-w-sm mx-auto">
                  <div className="h-4 w-1/3 bg-slate-200 rounded mb-6" />
                  <div className="space-y-4">
                    <div className="h-12 w-full bg-slate-50 border border-slate-100 rounded-lg flex items-center px-4">
                      <span className="text-slate-400 text-sm">Need jumper cables...</span>
                    </div>
                    <div className="h-24 w-full bg-slate-50 border border-slate-100 rounded-lg" />
                    <div className="h-12 w-full bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                      Post Request
                    </div>
                  </div>
                </div>
              )
            },
            {
              step: 2,
              title: "Get Instant Offers",
              desc: "Neighbors within walking distance see your request instantly on their local map feed.",
              icon: Users,
              mockup: (
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden w-full max-w-sm mx-auto relative h-64">
                  <div className="absolute inset-0 bg-[#e5e7eb] opacity-20" style={{ backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                  <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center animate-ping absolute inset-0" />
                    <div className="w-10 h-10 rounded-full bg-red-500 shadow-lg border-2 border-white flex items-center justify-center relative z-10" />
                  </div>
                  <div className="absolute top-4 right-4 bg-white px-3 py-1.5 rounded-full shadow-sm text-xs font-bold flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> 3 neighbors online
                  </div>
                </div>
              )
            },
            {
              step: 3,
              title: "Connect & Solve",
              desc: "Exchange contact info. Help happens in minutes, not days.",
              icon: Handshake,
              mockup: (
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-5 w-full max-w-sm mx-auto space-y-4">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex-shrink-0" />
                    <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none text-sm text-slate-700">
                      I'm 2 mins away, coming with the cables!
                    </div>
                  </div>
                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex-shrink-0" />
                    <div className="bg-primary p-3 rounded-2xl rounded-tr-none text-sm text-white">
                      Thank you so much! I'm by the red car.
                    </div>
                  </div>
                </div>
              )
            }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}
              className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 relative z-10 ${i % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}
            >
              <div className="flex-1 w-full">
                {item.mockup}
              </div>
              <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full border-4 border-slate-100 items-center justify-center font-black text-slate-300 z-20">
                {item.step}
              </div>
              <div className={`flex-1 text-center md:text-left ${i % 2 !== 0 ? 'md:text-right' : ''}`}>
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-6 ${i % 2 !== 0 ? 'md:ml-auto' : ''}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3">{item.title}</h3>
                <p className="text-slate-500 text-lg leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. KEY FEATURES */}
      <section className="py-24 bg-slate-900 text-white px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">Built for Speed & Simplicity</h2>
          </div>
          
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              { icon: Map, title: "REAL-TIME MAP", desc: "See exactly where help is needed on a live radar." },
              { icon: MapPin, title: "HYPER-LOCAL", desc: "5km radius ensures real neighbors and fast help." },
              { icon: Zap, title: "INSTANT ALERTS", desc: "Average response time is under 2 minutes." },
              { icon: LockOpen, title: "100% FREE", desc: "No payments. No complex profiles. Just community." },
            ].map((f, i) => (
              <motion.div key={i} variants={fadeUp} className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl">
                <f.icon className="h-8 w-8 text-mint mb-4" />
                <h4 className="font-bold text-lg mb-2">{f.title}</h4>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 5. DEMO VIDEO ANIMATION */}
      <section className="py-24 bg-primary/5 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-10 tracking-tight">See AasPaas in Action</h2>
          <div className="aspect-video bg-white rounded-3xl shadow-2xl overflow-hidden relative border-8 border-white max-w-2xl mx-auto flex items-center justify-center">
            <div className="absolute inset-0 bg-[#e5e7eb] opacity-30" style={{ backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
            
            {/* Animated Demo Sequence */}
            <motion.div className="relative w-full h-full flex items-center justify-center">
              
              {/* Step 1: User Pin Drops */}
              <motion.div 
                animate={{ 
                  y: [-100, 0, 0, 0, -100], 
                  opacity: [0, 1, 1, 0, 0] 
                }} 
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="absolute z-20 flex flex-col items-center"
              >
                <div className="bg-white px-4 py-2 rounded-xl shadow-lg font-bold text-sm text-slate-800 mb-2 whitespace-nowrap border border-slate-100">
                  "Need jumper cables"
                </div>
                <div className="w-12 h-12 rounded-full bg-red-500 shadow-xl border-4 border-white flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-white"></div>
                </div>
              </motion.div>

              {/* Step 2: Neighbor appears and moves towards user */}
              <motion.div
                animate={{
                  x: [150, 150, 20, 20, 150],
                  y: [100, 100, 20, 20, 100],
                  opacity: [0, 0, 1, 0, 0]
                }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="absolute z-10"
              >
                <div className="w-10 h-10 rounded-full bg-primary shadow-lg border-2 border-white flex items-center justify-center">
                  <span className="text-white text-xs font-bold">You</span>
                </div>
              </motion.div>

              {/* Step 3: Success Match UI */}
              <motion.div
                animate={{
                  scale: [0.8, 1, 1, 0.8],
                  opacity: [0, 0, 0, 1, 0]
                }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="absolute z-30"
              >
                <div className="bg-success text-success-foreground px-6 py-3 rounded-full shadow-xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> Help is on the way!
                </div>
              </motion.div>

            </motion.div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="py-32 px-6 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:40px_40px]"></div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">Ready to help or get helped?</h2>
          <p className="text-xl text-primary-foreground/80 mb-10 font-medium">AasPaas is live right now. No downloads needed.</p>
          <Button size="lg" className="h-16 px-10 text-xl font-black rounded-full bg-white text-primary hover:bg-slate-100 shadow-2xl hover:scale-105 transition-transform" onClick={onGetStarted}>
            Open AasPaas Now
          </Button>
          <p className="mt-6 text-sm font-medium text-primary-foreground/60">Works on any device, any browser.</p>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-800 text-white rounded-lg flex items-center justify-center font-black italic">A</div>
            <span className="font-bold text-white tracking-tight">AasPaas</span>
          </div>
          <div className="flex gap-6 text-sm font-medium">
            <a href="#" className="hover:text-white transition-colors">About</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <div className="text-sm">
            &copy; {new Date().getFullYear()} AasPaas. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

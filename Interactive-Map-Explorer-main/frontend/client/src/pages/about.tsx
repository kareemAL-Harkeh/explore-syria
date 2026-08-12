import { motion } from "framer-motion";
import { Compass, Users, Globe, ShieldCheck, Milestone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AboutUs() {
  // مصفوفة القيم الأساسية (Core Values)
  const coreValues = [
    {
      icon: <Globe className="h-6 w-6 text-primary" />,
      title: "Global Heritage",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
    },
    {
      icon: <Users className="h-6 w-6 text-primary" />,
      title: "Community Driven",
      description: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-primary" />,
      title: "Authentic Data",
      description: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur."
    }
  ];

  // إعدادات حركة كروت القيم (Stagger Children Animation)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 lg:py-20 relative overflow-hidden">
      {/* خلفية متدرجة ناعمة تتماشى مع ثيم الصفحة الرئيسية */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent -z-10" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 rounded-2xl blur-3xl -z-10" />

      <div className="container mx-auto px-4 max-w-5xl">
        
        {/* القسم الأول: الهيدر والترحيب مع أنميشن Fade In Up */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="w-fit mx-auto"
          >
            <Badge variant="secondary" className="mb-4">
              <Milestone className="h-3 w-3 mr-1" />
              Our Story
            </Badge>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4 leading-tight">
            About <span className="text-primary">Discover Syria</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor 
            incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
            exercitation ullamco laboris nisi.
          </p>
        </motion.div>

        {/* القسم الثاني: الرؤية والرسالة مع حركة دخول من الأطراف (Slide In) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {/* كرت الرسالة يدخل من اليسار */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Card className="bg-card/50 backdrop-blur-sm border border-card-border h-full hover:border-primary/30 transition-colors duration-3xl">
              <CardContent className="p-8 flex flex-col gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Compass className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-semibold text-foreground">Our Mission</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor 
                  incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud 
                  exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure 
                  dolor in reprehenderit in voluptate.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* كرت الرؤية يدخل من اليمين */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Card className="bg-card/50 backdrop-blur-sm border border-card-border h-full hover:border-primary/30 transition-colors duration-3xl">
              <CardContent className="p-8 flex flex-col gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-semibold text-foreground">Our Vision</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor 
                  incididunt ut labore et dolore magna aliqua. Excepteur sint occaecat cupidatat non 
                  proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut 
                  perspiciatis unde omnis iste natus error sit voluptatem.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* القسم الثالث: القيم الأساسية مع أنميشن تتابعي ناعم (Staggered Fade-in) */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h3 className="text-2xl font-serif font-semibold text-foreground">Our Core Values</h3>
          <p className="text-muted-foreground text-sm mt-1">The principles that guide our journey</p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-20"
        >
          {coreValues.map((value, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
              className="bg-card p-6 rounded-xl border border-card-border group shadow-sm transition-shadow hover:shadow-md cursor-default"
            >
              <div className="mb-4 p-3 w-fit rounded-lg bg-muted group-hover:bg-primary/10 group-hover:text-primary transition-colors duration-3xl">
                {value.icon}
              </div>
              <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                {value.title}
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {value.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* القسم الرابع: Call to Action (CTA) مع أنميشن زووم ناعم (Scale Up) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "backOut" }}
          className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 lg:p-12 text-center text-primary-foreground relative overflow-hidden shadow-xl"
        >
          {/* لمسة بريق خلفية بداخل الـ CTA */}
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointers-events-none" />
          
          <h3 className="text-2xl lg:text-3xl font-serif font-bold mb-4">
            Join Us in Revealing History
          </h3>
          <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto text-sm lg:text-base">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor 
            incididunt ut labore et dolore magna aliqua.
          </p>
          
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-fit mx-auto"
          >
            <Button size="lg" variant="secondary" className="font-semibold shadow-md">
              Get In Touch
            </Button>
          </motion.div>
        </motion.div>

      </div>
    </div>
  );
}
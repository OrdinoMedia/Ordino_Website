import { motion } from 'motion/react';
import { Button } from './ui/button';
import { useState } from 'react';
import welcomeImage from 'figma:asset/f96c81326b7f99ded8dd819c64801eb32dcafec1.png';

interface WelcomePageProps {
  onLogin: () => void;
  onSignup: () => void;
}

export function WelcomePage({ onLogin, onSignup }: WelcomePageProps) {
  const [clickedButton, setClickedButton] = useState<'login' | 'signup' | null>(null);

  const handleLogin = () => {
    setClickedButton('login');
    setTimeout(() => onLogin(), 150);
  };

  const handleSignup = () => {
    setClickedButton('signup');
    setTimeout(() => onSignup(), 150);
  };

  return (
    <motion.div
      className="min-h-screen w-full flex items-center justify-center bg-[#E9F0F1] p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Section - Branding and Description */}
        <motion.div
          className="flex flex-col items-center lg:items-start text-center lg:text-left"
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <h1 
            className="font-bold text-[#E9F0F1] text-[72px] lg:text-[96px] leading-none mb-4"
            style={{ 
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontVariationSettings: "'opsz' 14, 'wdth' 100",
              textShadow: 'rgba(0,0,0,0.33) 0px 3px 10px'
            }}
          >
            ORDINO
          </h1>
          <p 
            className="text-[#686867] text-[24px] mb-6"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            Financial Insights Made Easy
          </p>
          <h2 
            className="text-[#162a2c] text-[32px] mb-8"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              fontWeight: 700,
              letterSpacing: '0.02em'
            }}
          >
            Financial insights made easy
          </h2>
          <p 
            className="text-[#686867] text-[18px] mb-8 max-w-md"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em',
              lineHeight: '1.6'
            }}
          >
            Take control of your finances with our comprehensive receipt management and budgeting platform. Track expenses, manage budgets, and gain valuable insights into your spending habits.
          </p>
          
          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
            <Button
              onClick={handleLogin}
              className={`flex-1 h-12 rounded-md transition-colors border-2 ${
                clickedButton === 'login' ? 'bg-[#686867] text-[#E9F0F1] border-[#686867]' : 'bg-[#E9F0F1] text-[#686867] border-[#686867] hover:bg-[#686867] hover:text-[#E9F0F1]'
              }`}
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                fontWeight: 400,
                letterSpacing: '0.02em'
              }}
            >
              Login
            </Button>
            <Button
              onClick={handleSignup}
              className={`flex-1 h-12 rounded-md transition-colors border-2 ${
                clickedButton === 'signup' ? 'bg-[#686867] text-[#E9F0F1] border-[#686867]' : 'bg-[#E9F0F1] text-[#686867] border-[#686867] hover:bg-[#686867] hover:text-[#E9F0F1]'
              }`}
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                fontWeight: 400,
                letterSpacing: '0.02em'
              }}
            >
              Signup
            </Button>
          </div>
        </motion.div>

        {/* Right Section - Illustration */}
        <motion.div
          className="flex items-center justify-center"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <div className="w-full max-w-[500px]">
            <img 
              src={welcomeImage} 
              alt="Financial management illustration"
              className="w-full h-auto drop-shadow-2xl"
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
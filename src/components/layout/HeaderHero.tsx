import { motion } from 'framer-motion';
import React from 'react';
import { Button } from '../Button';

const LogoIcon = () => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <motion.path
      d="M6 4C6 2.89543 6.89543 2 8 2H20C21.1046 2 22 2.89543 22 4V28C22 29.1046 21.1046 30 20 30H8C6.89543 30 6 29.1046 6 28V4Z"
      fill="currentColor"
      fillOpacity="0.1"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 1, ease: "easeInOut" }}
    />
    <motion.path
      d="M14.5 8.5L24.5 8.5M14.5 12.5L24.5 12.5M14.5 16.5L24.5 16.5M8.5 20.5L24.5 20.5M8.5 24.5L24.5 24.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 1, delay: 0.5, ease: "easeInOut" }}
    />
    <motion.path
      d="M10 7.5C10.8284 7.5 11.5 6.82843 11.5 6C11.5 5.17157 10.8284 4.5 10 4.5C9.17157 4.5 8.5 5.17157 8.5 6C8.5 6.82843 9.17157 7.5 10 7.5Z"
      fill="currentColor"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3, delay: 1.2 }}
    />
    <motion.path
      d="M10 15.5C10.8284 15.5 11.5 14.8284 11.5 14C11.5 13.1716 10.8284 12.5 10 12.5C9.17157 12.5 8.5 13.1716 8.5 14C8.5 14.8284 9.17157 15.5 10 15.5Z"
      fill="currentColor"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3, delay: 1.4 }}
    />
  </svg>
);

const IllustrationSVG = () => (
  <svg
    width="400"
    height="300"
    viewBox="0 0 400 300"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-full h-auto"
  >
    <motion.path
      d="M50 250h300M70 200h260M90 150h220M110 100h180M130 50h140"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="8 8"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.1 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
    />
    <motion.rect
      x="150"
      y="75"
      width="100"
      height="150"
      rx="8"
      stroke="currentColor"
      strokeWidth="2"
      fill="currentColor"
      fillOpacity="0.05"
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.8, delay: 0.5 }}
    />
  </svg>
);

export const HeaderHero: React.FC = () => {
  return (
    <header 
      className="relative overflow-hidden bg-gradient-to-b from-white to-neutral-50/50"
      aria-labelledby="hero-heading"
    >
      <div className="container mx-auto px-4 py-12 sm:py-16 md:py-20">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Hero Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="text-primary-600">
                <LogoIcon />
              </div>
              <motion.h1
                className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold bg-gradient-to-r from-primary-600 to-accent2-500 bg-clip-text text-transparent"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                id="hero-heading"
              >
                Big O — Legal Judgment Summariser
              </motion.h1>
            </div>

            <motion.p
              className="text-lg sm:text-xl text-neutral-600 mb-8 max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Transform lengthy legal judgments into clear, concise summaries. Our AI-powered tool helps you extract key points, holdings, and rationale in seconds.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Button 
                variant="primary"
                size="lg"
                className="group"
                onClick={() => {/* TODO: Implement upload handler */}}
              >
                Upload Judgment
                <svg 
                  width="20" 
                  height="20" 
                  viewBox="0 0 20 20" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                  className="ml-2 transition-transform group-hover:translate-y-[-2px]"
                >
                  <path 
                    d="M10 3.333v13.334M5 8.333L10 3.333l5 5" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              </Button>
              <p className="text-sm text-neutral-500">
                Supports PDF files up to 10MB
              </p>
            </motion.div>
          </motion.div>

          {/* Illustration */}
          <motion.div
            className="hidden lg:block relative"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent z-10" />
            <div className="text-primary-600/10">
              <IllustrationSVG />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,theme(colors.primary.50/0.8),transparent_70%)]" />
    </header>
  );
};

HeaderHero.displayName = 'HeaderHero';
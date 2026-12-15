import { motion } from 'motion/react';

interface BlueOwlMascotProps {
  state?: 'neutral' | 'happy' | 'sad' | 'wink' | 'celebrate';
  size?: number;
  className?: string;
  animate?: boolean;
}

export default function BlueOwlMascot({
  state = 'neutral',
  size = 180,
  className = '',
  animate = true,
}: BlueOwlMascotProps) {
  // SVG size scaling ratio
  const viewBoxSize = 200;

  // Let's configure animation variants for Framer Motion
  const floatingAnimation = animate
    ? {
        y: [0, -6, 0],
        transition: {
          duration: 3.5,
          repeat: Infinity,
          ease: 'easeInOut',
        },
      }
    : {};

  // Wing positions based on state
  const leftWingY = state === 'happy' || state === 'celebrate' ? -15 : state === 'sad' ? 10 : 0;
  const rightWingY = state === 'happy' || state === 'celebrate' ? -15 : state === 'wink' ? -8 : state === 'sad' ? 10 : 0;

  const leftWingRotate = state === 'happy' || state === 'celebrate' ? -45 : state === 'sad' ? 15 : 0;
  const rightWingRotate = state === 'happy' || state === 'celebrate' ? 45 : state === 'wink' ? 25 : state === 'sad' ? -15 : 0;

  return (
    <motion.div
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
      animate={floatingAnimation}
    >
      <svg
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          {/* Main Body Blue Gradient */}
          <linearGradient id="owlBlueGrad" x1="100" y1="20" x2="100" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="60%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E40AF" />
          </linearGradient>

          {/* Belly Lighter Blue Gradient */}
          <linearGradient id="owlBellyGrad" x1="100" y1="100" x2="100" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>

          {/* Cheek Glow (Cute pink blush) */}
          <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F87171" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#F87171" stopOpacity="0" />
          </radialGradient>

          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#1E3A8A" floodOpacity="0.15" />
          </filter>
        </defs>

        {/* Shadow */}
        <ellipse cx="100" cy="182" rx="45" ry="8" fill="#1E3A8A" fillOpacity="0.2" />

        {/* Feet */}
        <g id="feet" filter="url(#shadow)">
          {/* Left Foot */}
          <path
            d="M75 174C75 180 63 182 63 176C63 170 75 168 75 174Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          <path
            d="M68 175C68 181 58 181 58 176C58 171 68 169 68 175Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          {/* Right Foot */}
          <path
            d="M125 174C125 180 137 182 137 176C137 170 125 168 125 174Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          <path
            d="M132 175C132 181 142 181 142 176C142 171 132 169 132 175Z"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.5"
          />
        </g>

        {/* Left Wing */}
        <motion.g
          id="left-wing"
          animate={{
            y: leftWingY,
            rotate: leftWingRotate,
            originX: '55px',
            originY: '110px',
          }}
          transition={{ type: 'spring', stiffness: 100, damping: 10 }}
        >
          <path
            d="M55 90C35 90 25 110 32 130C38 145 53 140 55 125C57 110 57 100 55 90Z"
            fill="#3B82F6"
            stroke="#1D4ED8"
            strokeWidth="2.5"
          />
          <path d="M48 100C38 105 35 115 40 125" stroke="#1E40AF" strokeWidth="1.5" strokeLinecap="round" />
        </motion.g>

        {/* Right Wing */}
        <motion.g
          id="right-wing"
          animate={{
            y: rightWingY,
            rotate: rightWingRotate,
            originX: '145px',
            originY: '110px',
          }}
          transition={{ type: 'spring', stiffness: 100, damping: 10 }}
        >
          <path
            d="M145 90C165 90 175 110 168 130C162 145 147 140 145 125C143 110 143 100 145 90Z"
            fill="#3B82F6"
            stroke="#1D4ED8"
            strokeWidth="2.5"
          />
          <path d="M152 100C162 105 165 115 160 125" stroke="#1E40AF" strokeWidth="1.5" strokeLinecap="round" />
        </motion.g>

        {/* Main Body */}
        <path
          id="body"
          d="M100 30C150 30 162 55 162 105C162 155 145 174 100 174C55 174 38 155 38 105C38 55 50 30 100 30Z"
          fill="url(#owlBlueGrad)"
          stroke="#1E40AF"
          strokeWidth="3.5"
          filter="url(#shadow)"
        />

        {/* Left and Right Ear Tufts (Pointy owl ears) */}
        <path d="M48 36C40 22 55 18 63 28" fill="url(#owlBlueGrad)" stroke="#1E40AF" strokeWidth="3" />
        <path d="M152 36C160 22 145 18 137 28" fill="url(#owlBlueGrad)" stroke="#1E40AF" strokeWidth="3" />

        {/* Light Belly Plate */}
        <path
          id="belly"
          d="M100 95C132 95 142 110 142 140C142 165 122 170 100 170C78 170 58 165 58 140C58 110 68 95 100 95Z"
          fill="url(#owlBellyGrad)"
          stroke="#93C5FD"
          strokeWidth="1.5"
        />

        {/* Chest Feathers (V-shapes) */}
        <g id="chest-feathers" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round">
          <path d="M92 115L100 122L108 115" />
          <path d="M82 130L90 137L98 130" />
          <path d="M102 130L110 137L118 130" />
          <path d="M92 145L100 152L108 145" />
        </g>

        {/* Cheek Blush */}
        <circle cx="62" cy="100" r="10" fill="url(#blushGrad)" />
        <circle cx="138" cy="100" r="10" fill="url(#blushGrad)" />

        {/* Eyes Section */}
        <g id="eyes">
          {/* Left Eye background white plate */}
          <circle cx="76" cy="78" r="24" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
          {/* Right Eye background white plate */}
          <circle cx="124" cy="78" r="24" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />

          {/* LEFT EYE PUPIL/SHAPE BASED ON STATE */}
          {state === 'happy' || state === 'celebrate' ? (
            // Smiling Arc eye
            <path
              d="M62 82C66 74 80 74 84 82"
              stroke="#1E40AF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : state === 'sad' ? (
            // Sad drooping eye
            <g>
              <ellipse cx="76" cy="82" rx="10" ry="14" fill="#1F2937" />
              <circle cx="72" cy="76" r="3" fill="#FFFFFF" />
              {/* Tear */}
              <path
                d="M58 92C58 97 54 99 51 97C48 95 51 90 54 88C56 87 58 89 58 92Z"
                fill="#38BDF8"
                stroke="#0284C7"
                strokeWidth="1"
              />
            </g>
          ) : (
            // Regular Eye or Wink Eye
            <g>
              <circle cx="76" cy="78" r="13" fill="#1F2937" />
              <circle cx="72" cy="74" r="4" fill="#FFFFFF" /> {/* High reflection */}
              <circle cx="80" cy="82" r="2" fill="#FFFFFF" /> {/* Low reflection */}
            </g>
          )}

          {/* RIGHT EYE PUPIL/SHAPE BASED ON STATE */}
          {state === 'happy' || state === 'celebrate' ? (
            // Smiling Arc eye
            <path
              d="M110 82C114 74 128 74 132 82"
              stroke="#1E40AF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : state === 'wink' ? (
            // Winking arc eye
            <path
              d="M112 78Q124 88 136 78"
              stroke="#1E40AF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : state === 'sad' ? (
            // Sad drooping eye
            <g>
              <ellipse cx="124" cy="82" rx="10" ry="14" fill="#1F2937" />
              <circle cx="120" cy="76" r="3" fill="#FFFFFF" />
              {/* Tear */}
              <path
                d="M142 92C142 97 146 99 149 97C152 95 149 90 146 88C144 87 142 89 142 92Z"
                fill="#38BDF8"
                stroke="#0284C7"
                strokeWidth="1"
              />
            </g>
          ) : (
            // Regular eye
            <g>
              <circle cx="124" cy="78" r="13" fill="#1F2937" />
              <circle cx="120" cy="74" r="4" fill="#FFFFFF" />
              <circle cx="128" cy="82" r="2" fill="#FFFFFF" />
            </g>
          )}
        </g>

        {/* Cute Beak (Orange Triangle) */}
        <motion.path
          id="beak"
          d="M92 84L108 84L100 100Z"
          fill="#F59E0B"
          stroke="#D97706"
          strokeWidth="2"
          strokeLinejoin="round"
          animate={state === 'celebrate' ? { scaleY: [1, 1.4, 1], y: [0, -2, 0] } : {}}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />

        {/* Sparkly Star/Highlight (for Celebrate mode) */}
        {state === 'celebrate' && (
          <g id="sparkles">
            <path d="M40 50L43 42L51 40L43 38L40 30L37 38L29 40L37 42L40 50Z" fill="#FBBF24" />
            <path d="M165 45L167 39L173 37L167 35L165 29L163 35L157 37L163 39L165 45Z" fill="#FBBF24" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}

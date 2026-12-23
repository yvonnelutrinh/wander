import { motion } from "motion/react";
import { useState } from "react";
import "./BreatheAnimation.scss";
import { getPalette } from "../../utils/palette";

export default function BreatheAnimation() {
  const { innerWidth } = window;

  const lineCount = 20;
  const width = 3000;
  const height = innerWidth > 1024 ? 1500 : 3500;
  const [colorPalette] = useState(getPalette);

  // generate wave pts w diagonal line motion
  const generateWavePoints = (index) => {
    const amplitude = 50; // max wave height
    const frequency = 0.01; // wave smoothness
    const baseY = (height / lineCount) * index;

    // create sine wave, vary with horizontal position
    return Array.from({ length: width }, (_, x) => {
      const y = baseY + Math.sin(x * frequency + index * 0.3) * amplitude;
      return `${x},${y}`;
    }).join(" ");
  };

  return (
    <>
      {colorPalette.length > 0 && (
        <motion.div
          className="wave"
          style={{ height: innerWidth > 1024 ? "100%" : "108%" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 5,
            ease: "easeInOut",
          }}
        >
          <svg
            className="wave__svg"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
          >
            {Array.from({ length: lineCount }, (_, index) => {
              // interpolate color based on line index
              const colorIndex = index % colorPalette.length;

              return (
                <motion.polyline
                  key={index}
                  className="wave__line"
                  points={generateWavePoints(index)}
                  animate={{
                    scaleY: [1, 1.5, 1],
                    translateY: [0, -50, 0],
                  }}
                  transition={{
                    duration: 6,
                    ease: "easeInOut",
                    delay: index * 0.1,
                    repeat: Infinity,
                  }}
                  stroke={colorPalette[colorIndex]}
                  fill="none"
                  strokeWidth="2"
                />
              );
            })}
          </svg>
        </motion.div>
      )}
    </>
  );
}

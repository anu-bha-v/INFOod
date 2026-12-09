import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { THEME } from '../theme/tokens';

interface PacketScanIconProps {
  size?: number;
  color?: string;
  accentColor?: string;
  innerColor?: string;
}

/**
 * Custom SVG universal food bowl/cloche + scan-corner icon (for packaged foods & home dishes).
 */
export function PacketScanIcon({
  size = 30,
  color = THEME.primary,
  accentColor,
  innerColor = THEME.white,
}: PacketScanIconProps) {
  const corner = accentColor ?? color;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Four scan corner marks */}
      <Path
        d="M6 16V9C6 7.3 7.3 6 9 6H16M48 6H55C56.7 6 58 7.3 58 9V16M58 48V55C58 56.7 56.7 58 55 58H48M16 58H9C7.3 58 6 56.7 6 55V48"
        stroke={corner}
        strokeWidth={3.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top cloche handle */}
      <Circle cx="32" cy="18" r="3.5" fill={color} />
      {/* Serving dome / dish cover */}
      <Path
        d="M15 36C15 26.6 22.6 20 32 20C41.4 20 49 26.6 49 36H15Z"
        fill={color}
      />
      {/* Warm food bowl / plate base */}
      <Path
        d="M12 39H52C50.5 46 44 50 32 50C20 50 13.5 46 12 39Z"
        fill={color}
      />
      {/* Steam highlight inside dome */}
      <Path
        d="M25 29C27 26.5 30 25.5 33 25.5"
        stroke={innerColor}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

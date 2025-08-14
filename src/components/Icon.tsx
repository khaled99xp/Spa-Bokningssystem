import React from 'react';

interface IconProps {
  name: string;
  size?: number;
  className?: string;
  color?: 'green' | 'red' | 'blue' | 'yellow' | 'white' | 'gray' | 'none';
}

const Icon: React.FC<IconProps> = React.memo(
  ({ name, size = 20, className = '', color = 'none' }) => {
    const publicBase = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
    const iconPath = `${publicBase}/icons/${name}.svg`;

    // Check if this is a footer icon
    const isFooterIcon = className.includes('footer-icon');

    // Precomputed CSS filter values to tint monochrome SVGs loaded as <img>
    const colorToFilter: Record<NonNullable<IconProps['color']>, string> = {
      none: 'none',
      white: 'brightness(0) invert(1)',
      gray: 'invert(39%) sepia(0%) saturate(0%) hue-rotate(190deg) brightness(95%) contrast(89%)',
      green:
        'invert(63%) sepia(33%) saturate(611%) hue-rotate(93deg) brightness(92%) contrast(91%)',
      red: 'invert(41%) sepia(82%) saturate(4772%) hue-rotate(346deg) brightness(95%) contrast(92%)',
      blue: 'invert(45%) sepia(66%) saturate(2378%) hue-rotate(193deg) brightness(96%) contrast(93%)',
      yellow:
        'invert(81%) sepia(73%) saturate(582%) hue-rotate(358deg) brightness(101%) contrast(94%)',
    };

    return (
      <img
        src={iconPath}
        alt={`${name} icon`}
        style={{
          width: size,
          height: size,
          filter: isFooterIcon ? 'brightness(0) invert(1)' : colorToFilter[color],
        }}
        className={className}
      />
    );
  }
);

export default Icon;

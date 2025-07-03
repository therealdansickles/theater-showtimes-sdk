import React from 'react';

const BadgeStrip = ({ badges = [], accentColor = '#ef4444' }) => {
  // Default fallback badges if none provided
  const defaultBadges = [
    { text: 'NOW PLAYING', style: 'primary' },
    { text: 'ONLY IN THEATERS', style: 'secondary' },
    { text: 'IMAX EXPERIENCE', style: 'accent' }
  ];

  const displayBadges = badges.length > 0 ? badges : defaultBadges;

  const getBadgeStyle = (badge, index) => {
    if (typeof badge === 'object' && badge.style) {
      switch (badge.style) {
        case 'primary':
          return `badge-primary`;
        case 'secondary':
          return `badge-secondary`;
        case 'accent':
          return `badge-accent`;
        default:
          return `badge-primary`;
      }
    }
    // Default cycling for simple string badges
    const styles = ['badge-primary', 'badge-secondary', 'badge-accent'];
    return styles[index % styles.length];
  };

  return (
    <div className="badge-container">
      {displayBadges.map((badge, index) => {
        const badgeText = typeof badge === 'string' ? badge : badge.text;
        const badgeClass = getBadgeStyle(badge, index);
        
        return (
          <div key={index} className={badgeClass}>
            {badgeText}
          </div>
        );
      })}
    </div>
  );
};

export default BadgeStrip;
import React from 'react';

export interface NoTranslateProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

/**
 * Prevents Chrome, Firefox, Edge, and Safari built-in translators
 * from altering IDR currency values, license plates, parody brands, or telemetry.
 */
export const NoTranslate: React.FC<NoTranslateProps> = ({
  children,
  className = '',
  ...rest
}) => {
  const mergedClassName = className ? `notranslate ${className}` : 'notranslate';

  return (
    <span translate="no" className={mergedClassName} {...rest}>
      {children}
    </span>
  );
};

export default NoTranslate;

import React from 'react';
import logoLight from '../assets/logo.png';
import logoDark from '../assets/logo-dark.png';

// El logo original tiene letras negras; en el tema oscuro se usa la variante con letras blancas.
export const Logo: React.FC<{ className: string }> = ({ className }) => (
  <>
    <img src={logoLight} alt="MDQ Radio Control" className={`logo-light ${className}`} />
    <img src={logoDark} alt="MDQ Radio Control" className={`logo-dark ${className}`} />
  </>
);

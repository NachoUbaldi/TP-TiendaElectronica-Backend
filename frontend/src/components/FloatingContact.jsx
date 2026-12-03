import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

export default function FloatingContact() {
  const location = useLocation();

  // No mostrar si ya estamos en la página de contacto
  if (location.pathname === '/contacto') {
    return null;
  }

  return (
    <Link
      to="/contacto"
      className="floating-contact-btn"
      title="Enviar una consulta"
      aria-label="Ir a contacto"
    >
      <div className="floating-contact-glow" />
      <MessageSquare size={22} className="floating-contact-icon" />
      <span className="floating-contact-text">Consultanos</span>
    </Link>
  );
}

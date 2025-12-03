import React from 'react';
import { Heart, Github, Linkedin, Mail } from 'lucide-react';
import './Footer.css';

interface FooterProps {
  showSocialLinks?: boolean;
  showCopyright?: boolean;
  companyName?: string;
  year?: number;
}

export function Footer({ 
  showSocialLinks = true,
  showCopyright = true,
  companyName = "Insight-RH",
  year = new Date().getFullYear()
}: FooterProps) {
  return (
    <footer className="modern-footer">
      <div className="modern-footer-container">
        <div className="modern-footer-grid">
          {/* Company Info */}
          <div className="modern-footer-section">
            <h3>{companyName}</h3>
            <p>
              Sistema completo de gestão de recursos humanos para empresas modernas.
              Gerencie colaboradores, recrutamento, avaliações e relatórios em uma única plataforma.
            </p>
            {showSocialLinks && (
              <div className="modern-footer-social">
                <a 
                  href="#" 
                  className="modern-footer-social-link"
                  aria-label="GitHub"
                >
                  <Github size={20} />
                </a>
                <a 
                  href="#" 
                  className="modern-footer-social-link"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={20} />
                </a>
                <a 
                  href="#" 
                  className="modern-footer-social-link"
                  aria-label="Email"
                >
                  <Mail size={20} />
                </a>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="modern-footer-section">
            <h4>Links Rápidos</h4>
            <ul className="modern-footer-links">
              <li><a href="/dashboard">Dashboard</a></li>
              <li><a href="/employees">Colaboradores</a></li>
              <li><a href="/recruitment">Recrutamento</a></li>
              <li><a href="/reports">Relatórios</a></li>
            </ul>
          </div>

          {/* Support */}
          <div className="modern-footer-section">
            <h4>Suporte</h4>
            <ul className="modern-footer-links">
              <li><a href="#">Central de Ajuda</a></li>
              <li><a href="#">Documentação</a></li>
              <li><a href="#">Contato</a></li>
              <li><a href="#">Status do Sistema</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        {showCopyright && (
          <div className="modern-footer-bottom">
            <p className="modern-footer-copyright">
              © {year} {companyName}. Todos os direitos reservados.
            </p>
            <p className="modern-footer-made-with">
              Feito com <Heart size={16} className="modern-footer-heart" /> para empresas
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}

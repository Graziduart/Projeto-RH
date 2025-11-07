import React from 'react';
import { Heart, Github, Linkedin, Mail } from 'lucide-react';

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
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-xl font-semibold mb-4">{companyName}</h3>
            <p className="text-gray-300 mb-4">
              Sistema completo de gestão de recursos humanos para empresas modernas.
              Gerencie colaboradores, recrutamento, avaliações e relatórios em uma única plataforma.
            </p>
            {showSocialLinks && (
              <div className="flex space-x-4">
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="GitHub"
                >
                  <Github size={20} />
                </a>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={20} />
                </a>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="Email"
                >
                  <Mail size={20} />
                </a>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-2">
              <li><a href="/dashboard" className="text-gray-300 hover:text-white transition-colors">Dashboard</a></li>
              <li><a href="/employees" className="text-gray-300 hover:text-white transition-colors">Colaboradores</a></li>
              <li><a href="/recruitment" className="text-gray-300 hover:text-white transition-colors">Recrutamento</a></li>
              <li><a href="/reports" className="text-gray-300 hover:text-white transition-colors">Relatórios</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Suporte</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Central de Ajuda</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Documentação</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Contato</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Status do Sistema</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        {showCopyright && (
          <div className="border-t border-gray-800 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {year} {companyName}. Todos os direitos reservados.
            </p>
            <p className="text-gray-400 text-sm flex items-center mt-2 md:mt-0">
              Feito com <Heart size={16} className="text-red-500 mx-1" /> para empresas
            </p>
          </div>
        )}
      </div>
    </footer>
  );
}

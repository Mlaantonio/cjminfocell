import HeroFundo from '@/components/HeroFundo';
import { EMAIL, TELEFONE_EXIBICAO, WHATSAPP } from '@/lib/contato';
import ContactRobotSection from "@/components/ContactRobotSection"; // ajuste o caminho conforme sua pasta

export default function Home() {
  return (
    <>
      {/* SEÇÃO HOME */}
      <section id="home" className="hero-section">
        <HeroFundo />
        <div className="hero-content">
          <h1>Excelência e Confiança em Assistência Técnica</h1>
          <p>A solução definitiva para o seu smartphone, tablet, notebook e outros equipamentos de informática.</p>
          <a href="#contato" className="btn-primary">Fale Conosco</a>
        </div>
      </section>

      {/* SEÇÃO SERVIÇOS */}
      <section id="servicos" className="services-section">
        <h2>Nossos Serviços</h2>
        <div className="cards-container">
          <div className="card">
            <h3>Manutenção de Smartphones</h3>
            <p>Reparos de telas, baterias e placas com peças de alta qualidade e garantia.</p>
          </div>
          <div className="card">
            <h3>Assistência Técnica</h3>
            <p>Diagnóstico e conserto de equipamentos de informática e dispositivos móveis.</p>
          </div>
          <div className="card">
            <h3>Acessórios Premium</h3>
            <p>Cabos, carregadores, capinhas e películas para proteger e otimizar seu aparelho.</p>
          </div>
        </div>
      </section>

      {/* SEÇÃO QUEM SOMOS */}
      <section id="quem-somos" className="about-section">
        <h2>Quem Somos</h2>
        <div className="about-content">
          <p>
            A <strong>CJM Infocell</strong> nasceu com o propósito de oferecer a melhor assistência técnica,
            com total transparência e eficiência. Nossa equipe é formada por profissionais apaixonados
            por tecnologia, prontos para resolver os problemas do seu dia a dia com agilidade e credibilidade.
          </p>
        </div>
      </section>


 {/* SEÇÃO CONTATO */}
  <ContactRobotSection
    WHATSAPP={WHATSAPP}
    TELEFONE_EXIBICAO={TELEFONE_EXIBICAO}
    EMAIL={EMAIL}
  />
    </>
  );
}

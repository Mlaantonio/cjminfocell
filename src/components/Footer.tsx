import ButtonWebmail from './ButtonWebmail';

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        &copy; {new Date().getFullYear()} CJM Infocell. Todos os direitos reservados. By{' '}
        <a href="https://github.com/mariocoldor" target="_blank" rel="noopener noreferrer" className="link-prata">
          Mario Coldor
        </a>
        .
      </p>
      <ButtonWebmail />
    </footer>
  );
}

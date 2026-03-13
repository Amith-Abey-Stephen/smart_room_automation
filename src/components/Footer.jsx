const Footer = () => {
  return (
    <footer className="w-full py-6 mt-auto text-center border-t border-black/5 dark:border-white/5 relative z-10 transition-colors duration-300">
      <p className="text-textMuted text-sm">
        Made with <span className="text-blue-500">💙</span> by <span className="font-semibold text-primary">Tony Wilson</span>
      </p>
      <p className="text-xs text-textMuted/70 mt-1">
        Powered by <span className="font-medium text-secondary">Inovus Labs IEDC</span>
      </p>
      <p className="text-xs text-textMuted/60 mt-3 flex items-center justify-center gap-1">
        For queries or concerns contact: 
        <a href="mailto:help@automations.com" className="text-primary hover:text-secondary underline transition-colors">
          help@automations.com
        </a>
      </p>
    </footer>
  );
};

export default Footer;

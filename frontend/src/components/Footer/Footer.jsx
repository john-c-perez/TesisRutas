import Logo from "../Logo/Logo";

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <Logo />
          <div className="text-center md:text-right mt-4 md:mt-0">
            <p className="text-sm text-primary-foreground/80">
              © {new Date().getFullYear()} TesisRutas.
            </p>
            <p className="text-sm text-primary-foreground/60">
              Universidad Central del Ecuador
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
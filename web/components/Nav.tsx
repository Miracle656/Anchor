import Link from "next/link";
import WalletButton from "./WalletButton";

export default function Nav() {
  return (
    <nav>
      <div className="wrap nav-row">
        <Link href="/" className="brand"><span className="mark" /> Anchor</Link>
        <div className="nav-links">
          <a href="/#layer">Protocol</a>
          <a href="/#flow">How it works</a>
          <a href="/#backend">For builders</a>
          <Link href="/app">App</Link>
        </div>
        <WalletButton />
      </div>
    </nav>
  );
}

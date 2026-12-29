import Link from "next/link";
import NavLink from "./nav-link";
import UserMenu from "./user-menu";

export default function Header() {
  return (
    <div className="masthead">
      <header className="site-header shell">
        <Link className="wordmark wordmark-space" href="/" aria-label="Tarot Space 塔羅牌日記首頁">
          Tarot Space
          <span className="brand-caption">TAROT JOURNAL</span>
        </Link>
        <nav aria-label="主要導覽">
          <Link href="/#approach">關於 Tarot Space</Link>
          <NavLink href="/blog">塔羅文章</NavLink>
          <NavLink href="/daily-card">每日一卡</NavLink>
          <Link className="nav-cta" href="/#notes">
            今日提問 <span aria-hidden="true">↗</span>
          </Link>
          <UserMenu />
        </nav>
      </header>
    </div>
  );
}

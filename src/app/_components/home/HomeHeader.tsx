import Brand from "../brand";
import SignOutButton from "../../dashboard/sign-out-button";
import HomeHeroActions from "../home-hero-actions";
import s from "./home.module.css";

export default function HomeHeader({ signedIn, admin }: { signedIn:boolean; admin:boolean }) {
  return <header className={s.header} data-tone="dark">
    <Brand context="" />
    <div className={s.actions}>
      {admin && <a href="/admin">Console</a>}
      {signedIn ? <>
        <a href="/dashboard">Le tue app</a>
        <SignOutButton className={s.logout} redirectTo="/" label="Logout" />
      </> : <HomeHeroActions isAuthenticated={false} />}
    </div>
  </header>;
}

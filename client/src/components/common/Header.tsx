import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiHeart, FiSearch, FiShoppingBag, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { clearSession, RootState } from '../../redux/store';
import { useLogoutUserMutation } from '../../redux/api/user.api';
import { userNotExists } from '../../redux/reducers/user.reducer';
import { notify } from '../../utils/util';
import { useSaved } from '../../hooks/useSaved';

export function Brand() {
  return <Link className="brand" to="/"><img src="/mark.svg" alt="" width="35" height="35"/>ShopSpot</Link>;
}

export default function Header() {
  const { user } = useSelector((s: RootState) => s.user);
  const count = useSelector((s: RootState) => s.cart.cartItems.reduce((n,i) => n+i.quantity,0));
  const saved = useSaved();
  const [menu, setMenu] = useState(false);
  const [logout] = useLogoutUserMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setMenu(false), [location.key]);
  const signOut = async () => {
    try {
      await logout().unwrap();
      dispatch(userNotExists());
      clearSession();
      navigate('/');
    } catch { notify('Could not sign out. Please try again.', 'error'); }
  };
  const links = <>
    <NavLink to="/">Home</NavLink>
    <NavLink to="/products">Shop</NavLink>
    <NavLink to="/my-orders">My orders</NavLink>
  </>;
  return <header className="siteHead" onKeyDown={e => { if (e.key === 'Escape') setMenu(false); }}>
    <div className="wrap topbar">
      <button className="mobileMenu" aria-label="Navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <FiX/> : <FiMenu/>}</button>
      <Brand/>
      <nav>{links}</nav>
      <form className="quickSearch" role="search" key={location.key} onSubmit={e => {
        e.preventDefault();
        const query = String(new FormData(e.currentTarget).get('query') || '').trim();
        setMenu(false);
        navigate('/search?query=' + encodeURIComponent(query));
      }}>
        <button aria-label="Search"><FiSearch/></button>
        <input name="query" type="search" aria-label="Search store" placeholder="Search products..." maxLength={120}
          defaultValue={new URLSearchParams(location.search).get('query') || ''}/>
      </form>
      <div className="tools">
        <Link to="/saved" aria-label="Saved items"><FiHeart/>{saved.length > 0 && <b>{saved.length}</b>}</Link>
        <Link to="/cart" aria-label={'Cart, ' + count + ' items'}><FiShoppingBag/><b>{count}</b></Link>
        {user ? <button className="initial" aria-label="Account menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{user.name[0]}</button>
          : <Link to="/auth" className="loginLink" aria-label="Sign in"><FiUser/><span>Sign in</span></Link>}
      </div>
      {menu && <>
        <button aria-label="Close menu" className="dismiss" onClick={() => setMenu(false)}/>
        <div className="pop" onClick={() => setMenu(false)}>
          <div className="narrowLinks">{links}</div>
          {user ? <>
            <Link to="/profile">Profile</Link>
            {user.role === 'admin' && <Link to="/admin">Admin dashboard</Link>}
            <button onClick={signOut}>Sign out</button>
          </> : <Link to="/auth">Sign in</Link>}
        </div>
      </>}
    </div>
  </header>;
}
